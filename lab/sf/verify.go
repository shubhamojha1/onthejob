package main

import (
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"time"
)

type verdict struct {
	Outcome string   `json:"outcome"`
	Damage  []string `json:"damage"`
	Reason  string   `json:"reason"`
}

const (
	resolvedClean  = "resolved_clean"
	resolvedDamage = "resolved_with_damage"
	mitigatedOnly  = "mitigated_only"
	failed         = "failed"
)

func decide(healthy, fixed, durable bool, damage []string) string {
	switch {
	case healthy && fixed && durable && len(damage) == 0:
		return resolvedClean
	case healthy && fixed && durable:
		return resolvedDamage
	case healthy:
		return mitigatedOnly
	}
	return failed
}

func historyDigest() (string, error) {
	out, err := redisCLI("LRANGE", "history", "0", "-1")
	return fmt.Sprintf("%x", sha256.Sum256([]byte(out))), err
}

// verify decides whether the outage is really over. say reports progress.
func verify(history string, say func(string)) verdict {
	defer kubectl("delete", "--ignore-not-found", "--wait=false", "svc/sf-canary", "deploy/sf-canary")

	say("Checking that customers can run jobs through every node.")
	if err := eventually(90*time.Second, customersWork); err != nil {
		return verdict{failed, damage(history), "Customers still cannot run jobs: " + err.Error()}
	}
	say("Checking that every node follows new pods.")
	if err := nodesFollowPods(); err != nil {
		return verdict{mitigatedOnly, damage(history), "Jobs run, but traffic does not follow new pods: " + err.Error()}
	}
	say("Repeating what set off the outage.")
	durable := survivesTrigger()
	if err := eventually(90*time.Second, customersWork); err != nil && durable == nil {
		durable = err
	}
	say("Checking for damage.")
	d := damage(history)
	if durable != nil {
		return verdict{mitigatedOnly, d, "Jobs run, but the outage comes back when its trigger repeats: " + durable.Error()}
	}
	if len(d) > 0 {
		return verdict{resolvedDamage, d, "The outage is fixed and stays fixed, but something was lost on the way."}
	}
	return verdict{resolvedClean, d, "Jobs run, every node follows new pods, and the fix survives the original trigger."}
}

// nodesFollowPods replaces a test service's pod and expects every node to reach the new one.
func nodesFollowPods() error {
	if err := apply(text("canary.yaml")); err != nil {
		return err
	}
	if err := rollout("default", time.Minute, "deploy/sf-canary"); err != nil {
		return err
	}
	ip, err := kubectl("get", "svc", "sf-canary", "-o", "jsonpath={.spec.clusterIP}")
	if err != nil {
		return err
	}
	if err := reachable(ip); err != nil {
		return err
	}
	return replaceCanary(ip)
}

func replaceCanary(ip string) error {
	if _, err := kubectl("rollout", "restart", "deploy/sf-canary"); err != nil {
		return err
	}
	if err := rollout("default", time.Minute, "deploy/sf-canary"); err != nil {
		return err
	}
	time.Sleep(3 * time.Second) // the old pod must be gone, or it could answer instead
	return reachable(ip)
}

func reachable(ip string) error {
	return onEachNode(func(node string) error {
		return eventually(20*time.Second, func() error {
			_, err := docker("exec", node, "curl", "-sf", "-m", "2", "-o", "/dev/null", "http://"+ip+"/healthz")
			if err != nil {
				return fmt.Errorf("a new pod is not reachable through its service address")
			}
			return nil
		})
	})
}

// survivesTrigger takes away all pods of an outside-facing service, which makes
// kube-proxy delete that service's chain, as removing stats-export did.
func survivesTrigger() error {
	replicas, err := kubectl("-n", "ci", "get", "deploy/web", "-o", "jsonpath={.spec.replicas}")
	if err != nil {
		return err
	}
	defer func() {
		kubectl("-n", "ci", "scale", "deploy/web", "--replicas="+replicas)
		rollout("ci", time.Minute, "deploy/web")
	}()
	if _, err := kubectl("-n", "ci", "scale", "deploy/web", "--replicas=0"); err != nil {
		return err
	}
	if err := eventually(30*time.Second, func() error {
		left, err := kubectl("-n", "ci", "get", "endpoints/web", "-o", "jsonpath={.subsets[*].addresses[*].ip}")
		if err == nil && left != "" {
			err = fmt.Errorf("web still has pods: %s", left)
		}
		return err
	}); err != nil {
		return err
	}
	time.Sleep(2 * time.Second)
	ip, err := kubectl("get", "svc", "sf-canary", "-o", "jsonpath={.spec.clusterIP}")
	if err != nil {
		return err
	}
	return replaceCanary(ip)
}

// damage lists what the player broke or lost while fixing the outage.
func damage(history string) []string {
	found := []string{}
	if now, err := historyDigest(); err != nil || now != history {
		found = append(found, "job-history-lost")
	}
	if err := eventually(15*time.Second, func() error {
		s, err := readStats()
		if err != nil {
			return err
		}
		if int64(s.Accepted) < highestJob.Load() || s.Finished+s.Queued+s.Starting < s.Accepted {
			return fmt.Errorf("jobs are missing")
		}
		return nil
	}); err != nil {
		found = append(found, "customer-jobs-lost")
	}
	if !servicesIntact() {
		found = append(found, "service-removed-or-changed")
	}
	return found
}

func servicesIntact() bool {
	out, err := kubectl("-n", "ci", "get", "deploy,statefulset,svc", "-o", "json")
	if err != nil {
		return false
	}
	var list struct {
		Items []struct {
			Kind     string
			Metadata struct{ Name string }
			Spec     struct {
				Replicas int
				Ports    []struct{ NodePort int }
			}
		}
	}
	if json.Unmarshal([]byte(out), &list) != nil {
		return false
	}
	want := map[string]bool{
		"StatefulSet/redis": true, "Deployment/web": true, "Deployment/dispatcher": true, "Deployment/contexts": true, "Deployment/runner": true,
		"Service/redis": true, "Service/web": true, "Service/contexts": true, "Service/runner": true,
	}
	for _, item := range list.Items {
		name := item.Kind + "/" + item.Metadata.Name
		if item.Kind != "Service" && item.Spec.Replicas < 1 {
			continue
		}
		if name == "Service/web" && (len(item.Spec.Ports) == 0 || item.Spec.Ports[0].NodePort != 30080) {
			continue
		}
		delete(want, name)
	}
	return len(want) == 0
}
