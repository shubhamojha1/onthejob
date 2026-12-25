#!/usr/bin/env bash
# Plays SF-001 in several ways and checks the verdict each time. Every way builds
# a new cluster, so allow about four minutes each.
#
#   ./selftest.sh IMAGE [WAY...]
set -euo pipefail
image=${1:?usage: ./selftest.sh IMAGE [WAY...]}; shift
ways=("$@"); [ $# -gt 0 ] || ways=(forward reboot flush recreate nothing purge)

nodes="sf-prod-control-plane sf-prod-worker sf-prod-worker2"
on_nodes() { echo "for n in $nodes; do node-shell \$n \"$1\"; done"; }
forward='kubectl -n kube-system set image ds/kube-proxy kube-proxy=registry.k8s.io/kube-proxy:v1.24.17 && kubectl -n kube-system rollout status ds/kube-proxy --timeout=120s'

expect() { # the verdict each way must get
  case $1 in
    forward|reboot|flush) echo resolved_clean ;;
    recreate) echo mitigated_only ;;
    nothing) echo failed ;;
    purge) echo resolved_with_damage ;;
  esac
}
play() {
  case $1 in
    forward) echo "$forward" ;;                                               # finish the upgrade
    reboot) echo "for n in $nodes; do cloud reboot \$n; sleep 5; done; kubectl wait --for=condition=Ready node --all --timeout=180s; sleep 20" ;; # what CircleCI did
    flush) on_nodes 'iptables -t nat -F; iptables -t nat -X' ;;                # empty the rules by hand
    recreate) echo "kubectl -n ci create deployment stats-export --image=sf-app:1; kubectl -n ci patch deployment stats-export --type=json -p='[{\"op\":\"add\",\"path\":\"/spec/template/spec/containers/0/imagePullPolicy\",\"value\":\"Never\"},{\"op\":\"add\",\"path\":\"/spec/template/spec/containers/0/args\",\"value\":[\"web\"]}]'; kubectl -n ci rollout status deploy/stats-export --timeout=60s; kubectl -n ci expose deployment stats-export --type=NodePort --port=80 --target-port=8080" ;; # undo the last change only. The port must stay unnamed, as it was: its name is part of the chain name
    nothing) echo true ;;
    purge) echo "kubectl -n ci exec redis-0 -- redis-cli del queue && $forward" ;; # drop customers' jobs
    *) echo "unknown way: $1" >&2; exit 2 ;;
  esac
}

failures=0
for way in "${ways[@]}"; do
  fix=$(play "$way"); want=$(expect "$way"); SECONDS=0
  echo "== $way: expecting $want"
  docker run --rm -v /var/run/docker.sock:/var/run/docker.sock "$image" start </dev/null
  docker exec systemsfailed-jumpbox bash -c "$fix"
  docker exec systemsfailed sf submit | sed '/^WHAT BROKE/,$d'
  got=$(docker exec systemsfailed sh -c "sed -n 's/.*\"outcome\": \"\(.*\)\".*/\1/p' /runs/result.json")
  docker exec systemsfailed sf cleanup || true # it removes the container it runs in
  sleep 1
  left=$(docker ps -aq --filter name=systemsfailed --filter name=sf-prod; docker network ls -q --filter name=systemsfailed; docker images -q sf-app; docker images -q sf-jumpbox)
  if [ "$got" = "$want" ] && [ -z "$left" ]; then echo "== $way: ok (${SECONDS}s)"; else
    echo "== $way: FAILED, got '$got'; left behind: '$left'"; failures=$((failures + 1)); fi
done
[ "$failures" -eq 0 ] && echo "selftest passed"
