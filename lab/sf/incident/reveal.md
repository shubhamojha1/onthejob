WHAT BROKE

kube-proxy writes the firewall rules that send each service address to live pods.
Version 1.24 writes a new kind of chain, KUBE-EXT-..., for services that can be
reached from outside. When kube-proxy went back to 1.23, those chains stayed.
Version 1.23 does not know them, so it leaves them alone.

Removing stats-export made 1.23 delete that service's main chain. The leftover
KUBE-EXT chain still pointed at it, so the kernel refused. The rules are applied
all or nothing, so from then on every update failed on every node. When contexts
and runner got new pods, the rules kept sending traffic to pods that were gone.

WHAT FIXES IT

- Finish the upgrade: move kube-proxy to 1.24, which cleans up its own chains.
- Or reboot every node, so each starts with an empty set of rules.
- Or remove every KUBE-EXT chain by hand, on every node.

Restarting kube-proxy does not help, because the rules live in the kernel.
Restarting CoreDNS makes it worse: its address goes stale too, and all name
lookups fail.

THE REAL OUTAGE: CircleCI, March 14, 2023

  Mar 13        Components updated, some metrics went missing, change reverted.
  17:40 UTC     Upgrade resumed.
  18:00         Communication errors on one service, then across many.
  20:00-21:00   They suspected DNS and restarted it. DNS then failed completely.
  by 23:00      Restarting one node had helped, so they had restarted every node.
  01:15         All jobs were running correctly again.

Their report: https://status.circleci.com/incidents/dcqb3fykhgvg

WHAT IS OURS

CircleCI does not name its Kubernetes versions or say which chain caused the
failure. We chose 1.23 and 1.24 because rolling back between them produces the
same kube-proxy errors they published. The CI service, the removed stats-export
service and the timing are our own.
