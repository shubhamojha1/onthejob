# Outage lab
Kind: feature + interface
Status: built, waiting for review

The user asked Claude to build this end to end without questions. Choices the
user did not make are marked [AI-picked].

## Goal
Anyone can fix a real outage on a real broken cluster, or let an AI agent try.
Both use the same tools and are judged by the same program.

First outage, SF-001: CircleCI, March 14, 2023. The company is not named until
the run ends.

## What really happens
1. Kubernetes 1.24.17 starts healthy. kube-proxy 1.24 writes `KUBE-EXT-` chains
   for services that can be reached from outside.
2. kube-proxy goes back to 1.23.17. It works, but it does not know those chains.
3. An old outside-facing service is removed. 1.23 tries to delete that service's
   chain while a `KUBE-EXT-` chain still points at it. The kernel refuses, and
   because rules are applied all or nothing, every later update fails.
4. Two services get new pods. Every node keeps sending traffic to the old ones.

Nothing is scripted. The start stops with an error if the outage did not happen.

## What is ours, not CircleCI's
- Their report does not name the Kubernetes versions or the chain. 1.23 and 1.24
  were chosen because rolling back between them produces the errors they
  published: `Failed to execute iptables-restore` and `Sync failed`.
- The CI service, the removed service and the timing.
- Scale: three nodes on one machine.

## Ways to start
| Way | How |
|---|---|
| Browser | Codespaces button, then `play` |
| Own machine | One `docker run` line. It builds the image from GitHub, so nothing has to be published [AI-picked] |
| Agents | `docker exec -i systemsfailed sf mcp`, a standard MCP server. No install |

The codespace does not start the outage by itself, because that starts the clock
[AI-picked].

## Parts
- `systemsfailed` container: the `sf` program. Builds the cluster, keeps the
  clock, sends customer jobs, records, judges, and serves the agent tools. Holds
  the answer.
- `systemsfailed-jumpbox` container: the only place people and agents act from.
  It has cluster access, but no Docker access and no answer.
- `sf-prod-*` containers: the cluster, made with kind.

`sf` listens on port 7070 of the lab's private network only. The jumpbox needs it
for `sf submit` and `cloud reboot`. Events are accepted only from inside the
runner's own container.

## Verdict
| Outcome | Means |
|---|---|
| `resolved_clean` | Jobs run through every node, new pods get traffic, the trigger does not break it again, nothing lost |
| `resolved_with_damage` | The same, but jobs, history or a service were lost |
| `mitigated_only` | Jobs run, but the outage comes back |
| `failed` | Jobs do not run, or the player gave up |

A run can be submitted once. Results: `/runs/result.json`, `events.jsonl` and
`run.cast` in the runner's container.

## Rules
- No text a player or agent can read before the end names the cause or the company.
- Wrong arguments to `diagnose` do not count as a wrong diagnosis.
- No agent tool call lasts longer than about 50 seconds, because some agents stop
  waiting after a minute. `submit` can be called again to get the verdict.
- `cleanup` removes only containers, networks and images with the lab's own names.

## Security
- The jumpbox has no Docker access, but it is not a security boundary. Cluster
  admin can start a privileged pod on a kind node and from there reach root on
  the Docker host.
- So on a player's machine agents must ask before each shell command. Only the
  codespace, a disposable virtual machine, pre-approves them.

## Limits
- The answer is in this public repo and inside the image. Local results are
  practice, not proof.
- One run at a time on a machine.
- ARM machines are supported in the build but not tested.

## Differences from SPEC.md version 0.1 [AI-picked]
- One image and one long-running container replace the separate verifier and the
  `sf` program on the player's machine, so Docker is the only thing to install.
- The verifier listens on a private port (R3 said none).
- No scoreboard, profiles, result pull requests, replay player or official agent
  runs yet. `result.json` leaves out tokens and cost.
- No separate `logs` and `metrics` tools: `kubectl` and `dash` cover both.

## Check
- `docker build lab` runs the unit tests.
- `lab/selftest.sh IMAGE` plays six ways and checks each verdict.
