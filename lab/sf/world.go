package main

import (
	"bytes"
	"embed"
	"encoding/json"
	"fmt"
	"os"
	"os/exec"
	"strings"
	"sync"
	"time"
)

//go:embed incident
var incident embed.FS

const (
	nodeImage  = "kindest/node:v1.24.17@sha256:bad10f9b98d54586cba05a7eaa1b61c6b90bfc4ee174fdc43a7b75ca75c95e51"
	oldProxy   = "registry.k8s.io/kube-proxy:v1.23.17"
	redisImage = "public.ecr.aws/docker/library/redis:7.2-alpine"
	kubeconfig = "/root/.kube/config"
)

var nodes = []string{clusterName + "-control-plane", clusterName + "-worker", clusterName + "-worker2"}

func text(name string) string {
	b, err := incident.ReadFile("incident/" + name)
	if err != nil {
		panic(err) // the file is built into the program
	}
	return strings.TrimSpace(string(b))
}

func kubectl(args ...string) (string, error) {
	return run("kubectl", append([]string{"--request-timeout=20s"}, args...)...)
}

func apply(manifest string) error {
	cmd := exec.Command("kubectl", "apply", "-f", "-")
	cmd.Stdin = strings.NewReader(manifest)
	if out, err := cmd.CombinedOutput(); err != nil {
		return fmt.Errorf("kubectl apply: %w\n%s", err, out)
	}
	return nil
}

func rollout(namespace string, timeout time.Duration, targets ...string) error {
	for _, target := range targets {
		if _, err := run("kubectl", "-n", namespace, "rollout", "status", target, "--timeout="+timeout.String()); err != nil {
			return err
		}
	}
	return nil
}

func onEachNode(f func(node string) error) error {
	errs := make([]error, len(nodes))
	var wg sync.WaitGroup
	for i, node := range nodes {
		wg.Add(1)
		go func() { defer wg.Done(); errs[i] = f(node) }()
	}
	wg.Wait()
	for i, err := range errs {
		if err != nil {
			return fmt.Errorf("%s: %w", nodes[i], err)
		}
	}
	return nil
}

func eventually(limit time.Duration, f func() error) error {
	var err error
	for deadline := time.Now().Add(limit); ; time.Sleep(time.Second) {
		if err = f(); err == nil || time.Now().After(deadline) {
			return err
		}
	}
}

func step(format string, args ...any) { fmt.Printf("  "+format+"\n", args...) }

// buildWorld creates a healthy cluster, then breaks it the way the real one broke.
func buildWorld() error {
	fmt.Println("Building the outage. The first time takes a few minutes, mostly downloading.")
	os.Setenv("KIND_EXPERIMENTAL_DOCKER_NETWORK", networkName)

	step("Loading images")
	for name, folder := range map[string]string{"sf-app:1": "/opt/app", "sf-jumpbox:1": "/opt/jumpbox"} {
		if err := importImage(name, folder); err != nil {
			return err
		}
	}
	step("Creating a three-node Kubernetes cluster")
	if err := os.WriteFile("/tmp/kind.yaml", []byte(text("kind.yaml")), 0o600); err != nil {
		return err
	}
	if _, err := run("kind", "create", "cluster", "--name", clusterName, "--image", nodeImage, "--config", "/tmp/kind.yaml", "--wait", "180s"); err != nil {
		return err
	}
	if _, err := docker("network", "connect", networkName, runnerName); err != nil {
		return err
	}
	config, err := exec.Command("kind", "get", "kubeconfig", "--internal", "--name", clusterName).Output()
	if err != nil {
		return fmt.Errorf("kind get kubeconfig: %w", err)
	}
	if err := os.WriteFile(kubeconfig, config, 0o600); err != nil {
		return err
	}
	if err := onEachNode(prepareNode); err != nil {
		return err
	}
	if err := startJumpbox(config); err != nil {
		return err
	}

	step("Starting the CI service")
	if err := apply(text("world.yaml")); err != nil {
		return err
	}
	if err := rollout("ci", 3*time.Minute, "statefulset/redis", "deploy/web", "deploy/dispatcher", "deploy/contexts", "deploy/runner", "deploy/stats-export"); err != nil {
		return err
	}
	if err := rollout("kube-system", 2*time.Minute, "ds/node-shell", "deploy/coredns"); err != nil {
		return err
	}
	// Finished jobs from before the outage. Losing them counts as damage.
	if _, err := redisCLI("EVAL", "for i = 1, 500 do redis.call('RPUSH', 'history', 'job-' .. i .. ' finished') end return 1", "0"); err != nil {
		return err
	}
	if err := eventually(time.Minute, customersWork); err != nil {
		return fmt.Errorf("the service did not work before it was broken: %w", err)
	}

	step("Breaking it the way it really broke")
	if _, err := kubectl("-n", "kube-system", "set", "image", "ds/kube-proxy", "kube-proxy="+oldProxy); err != nil {
		return err
	}
	if err := rollout("kube-system", 2*time.Minute, "ds/kube-proxy"); err != nil {
		return err
	}
	time.Sleep(3 * time.Second) // let the older kube-proxy finish its first update
	if err := customersWork(); err != nil {
		return fmt.Errorf("the service broke too early: %w", err)
	}
	if _, err := kubectl("-n", "ci", "delete", "svc/stats-export", "deploy/stats-export"); err != nil {
		return err
	}
	time.Sleep(3 * time.Second)
	if _, err := kubectl("-n", "ci", "rollout", "restart", "deploy/contexts", "deploy/runner"); err != nil {
		return err
	}
	if err := rollout("ci", 2*time.Minute, "deploy/contexts", "deploy/runner"); err != nil {
		return err
	}
	// The outage must be real before the clock starts: jobs fail, and keep failing.
	return eventually(time.Minute, func() error {
		for range 3 {
			if customersWork() == nil {
				return fmt.Errorf("the service still works, so the outage did not happen")
			}
		}
		return nil
	})
}

func importImage(name, folder string) error {
	cmd := exec.Command("sh", "-c", `tar -C "$1" -c . | docker import `+
		`--change 'ENV PATH=/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin' --change 'ENTRYPOINT ["/usr/local/bin/entry"]' - "$2"`, "sh", folder, name)
	if out, err := cmd.CombinedOutput(); err != nil {
		return fmt.Errorf("loading %s: %w\n%s", name, err, out)
	}
	return nil
}

func prepareNode(node string) error {
	if err := addHosts(node); err != nil {
		return err
	}
	load := exec.Command("sh", "-c", `docker save sf-app:1 | docker exec -i "$1" ctr -n k8s.io images import -`, "sh", node)
	if out, err := load.CombinedOutput(); err != nil {
		return fmt.Errorf("loading the service image: %w\n%s", err, out)
	}
	for _, image := range []string{oldProxy, redisImage} {
		if err := eventually(90*time.Second, func() error { _, err := docker("exec", node, "crictl", "pull", image); return err }); err != nil {
			return err
		}
	}
	return nil
}

// addHosts lets nodes find each other by name even if a player empties the
// firewall rules. Docker's own name lookup inside a container depends on them.
func addHosts(node string) error {
	var lines strings.Builder
	for _, n := range nodes {
		ip, err := docker("inspect", "--format", `{{(index .NetworkSettings.Networks "`+networkName+`").IPAddress}}`, n)
		if err != nil {
			return err
		}
		fmt.Fprintf(&lines, "%s %s\n", ip, n)
	}
	cmd := exec.Command("docker", "exec", "-i", node, "sh", "-c", "cat >> /etc/hosts")
	cmd.Stdin = strings.NewReader(lines.String())
	if out, err := cmd.CombinedOutput(); err != nil {
		return fmt.Errorf("%w: %s", err, out)
	}
	return nil
}

func startJumpbox(config []byte) error {
	if _, err := docker("run", "-d", "--name", jumpboxName, "--label", label, "--hostname", "jumpbox", "--init",
		"--network", networkName, "--user", "oncall", "--workdir", "/home/oncall", "-e", "HOME=/home/oncall", "sf-jumpbox:1", "sleep", "infinity"); err != nil {
		return err
	}
	cmd := exec.Command("docker", "exec", "-i", jumpboxName, "sh", "-c", "mkdir -p ~/.kube && umask 077 && cat > ~/.kube/config")
	cmd.Stdin = bytes.NewReader(config)
	if out, err := cmd.CombinedOutput(); err != nil {
		return fmt.Errorf("jumpbox: %w\n%s", err, out)
	}
	return nil
}

func redisCLI(args ...string) (string, error) {
	return kubectl(append([]string{"-n", "ci", "exec", "redis-0", "--", "redis-cli", "--raw"}, args...)...)
}

type stats struct{ Accepted, Finished, Queued, Starting int }

func readStats() (stats, error) {
	var s stats
	out, err := redisCLI("EVAL", "return cjson.encode({Accepted=tonumber(redis.call('GET','jobs:accepted') or 0), Finished=tonumber(redis.call('GET','jobs:finished') or 0), Queued=redis.call('LLEN','queue'), Starting=redis.call('LLEN','processing')})", "0")
	if err == nil {
		err = json.Unmarshal([]byte(out), &s)
	}
	return s, err
}

func rebootNode(node string) error {
	if _, err := docker("restart", "-t", "10", node); err != nil {
		return err
	}
	return addHosts(node)
}
