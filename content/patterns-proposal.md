# Pattern vocabulary consolidation — proposal

**Status: not applied.** No incident pattern values have been changed. This
document exists so the vocabulary can be argued with before 41 files are rewritten.

## Why

The `patterns:` field grew one incident at a time with no registry. The result is
137 distinct tags across 41 incidents, 128 of them used exactly once.
That is descriptive prose, not a taxonomy — it cannot back a `/pattern/:tag` route,
because 128 of the pages would show a single incident.

Failure classes stay as they are. Classes answer *what kind of outage was this*;
patterns should answer *what specifically went wrong that you could have prevented*.
Tags that merely restate a class are dropped rather than renamed.

## Proposed vocabulary — 34 patterns

### `missing-change-validation` — 8 incidents

Nothing checked the change against reality before it shipped.

Absorbs: `missing-config-validation`, `missing-upgrade-validation`, `no-full-validation-between-deploys`, `no-realistic-load-testing`, `silent-config-downgrade`, `missing-behavior-evaluation`, `workload-profile-blind-spot`

### `tooling-shared-fate` — 8 incidents

The tools needed to diagnose, fix, deploy or communicate went down too.

Absorbs: `internal-tools-down`, `monitoring-shared-fate`, `status-page-dependency`, `status-page-shared-fate`, `deployment-pipeline-dependency`, `no-break-glass-automation`

### `resource-contention` — 7 incidents

One busy resource (a database, node, queue or lock) starved everything sharing it.

Absorbs: `contention`, `shared-resource-contention`, `shared-database-contention`, `shared-queue-capacity`, `master-database-hotspot`, `node-level-noisy-neighbor`, `control-plane-overload`

### `shared-failure-domain` — 6 incidents

Independent-looking systems sat on one thing that could fail.

Absorbs: `shared-failure-domain`, `shared-internal-dependency`, `single-point-of-failure`, `control-plane-as-spof`, `authorization-service-shared-fate`, `single-hot-table`

### `hidden-dependency` — 6 incidents

A dependency or assumption nobody had noticed until it broke.

Absorbs: `hidden-coupling-through-migration`, `hidden-third-party-dependency`, `hidden-topology-assumption`, `implicit-guarantee-mismatch`, `infrastructure-migration-surprise`, `migration-breaks-dns`, `wal-preallocation-surprise`

### `missing-safeguard` — 5 incidents

A limit, floor or off switch that would have contained the damage was missing, removed or wrong.

Absorbs: `no-kill-switch`, `removed-safeguard`, `missing-removal-throttle`, `no-minimum-capacity-guardrail`, `throttle-misfire`

### `retry-amplification` — 5 incidents

Clients asking again turned a small fault into a load problem.

Absorbs: `retry-storm`, `retry-amplification`, `missing-retry-circuit-breaker`, `feedback-loop`, `uncached-nxdomain-amplification`

### `capacity-too-slow-to-scale` — 4 incidents

More capacity was needed and could not arrive in time.

Absorbs: `slow-autoscaling`, `slow-node-provisioning`, `scaling-misconfig`

### `latent-bug-at-threshold` — 4 incidents

A bug already in place met the size or input that exposed it.

Absorbs: `latent-bug`, `latent-bug-at-scale-threshold`, `integer-overflow`

### `health-check-misjudgment` — 4 incidents

The health signal was wrong, and the system believed it.

Absorbs: `health-check-flapping`, `health-check-false-positive`, `health-check-misconfiguration`, `aggressive-timeout`, `routing-layer-over-trust`

### `slow-manual-recovery` — 4 incidents

Coming back needed slow human work that no tool or runbook covered.

Absorbs: `recovery-blocked`, `manual-state-repair`, `manual-blocking-required`, `multi-phase-remediation`, `missing-operational-tooling`

### `recovery-stampede` — 4 incidents

Everything came back at once and overloaded the system again.

Absorbs: `thundering-herd-on-recovery`, `thundering-herd-on-restart`, `reconnect-storm`, `recovery-surge`, `upstream-recovery`, `queue-collapse`

### `no-staged-rollout` — 4 incidents

A change reached everywhere that mattered before anyone could see it was bad.

Absorbs: `no-staged-rollout`, `missing-staged-rollout`, `no-staged-config-rollout`, `routing-change`

### `wasteful-resource-use` — 4 incidents

Ordinary code used far more of a shared resource than it needed.

Absorbs: `react-dependency-array-bug`, `unnecessary-transaction-scope`, `runaway-query`, `read-replica-misrouting`

### `unprepared-for-traffic-surge` — 3 incidents

A surge from outside, friendly or hostile, met no plan for it.

Absorbs: `known-traffic-event`, `undetected-traffic-surge`, `no-ddos-mitigation-vendor`

### `missing-observability` — 3 incidents

The data needed to see or diagnose the problem was not there.

Absorbs: `slow-investigation-without-observability`, `whack-a-mole-debugging`, `wrong-hypothesis-first`, `intermittent-hard-to-reproduce`, `missing-production-quality-monitoring`

### `known-risk-not-actioned` — 3 incidents

The team had the warning, and the fix did not land in time.

Absorbs: `known-fix-not-applied-in-time`, `qualitative-warning-overridden`

### `mitigation-made-it-worse` — 3 incidents

The action taken during the incident caused new damage.

Absorbs: `mitigation-creates-new-failure`, `bad-patch-during-incident`, `rollback-makes-it-worse`

### `unbounded-blast-radius` — 3 incidents

One fault was allowed to reach every customer at once.

Absorbs: `global-blast-radius`

### `incomplete-rollout` — 3 incidents

A change reached only some of the places it had to, and the mix broke.

Absorbs: `partial-deploy`, `config-management-partial-restart`

### `operator-error` — 2 incidents

A human action with no guardrail between it and production.

Absorbs: `operator-error`, `manual-step`

### `untested-recovery-path` — 2 incidents

The way back had not been tried recently, and it did not work as expected.

Absorbs: `untested-backups`, `slow-restart`

### `slow-incident-communication` — 2 incidents

Users learned what was happening far later than they should have.

Absorbs: `slow-incident-communication`

### `rollback-blocked` — 2 incidents

Undoing the change was slow, impossible, or one-way.

Absorbs: `backwards-incompatible-migration`, `slow-manual-rollback`

### `quorum-loss` — 2 incidents

Too few members of a cluster could agree, so it stopped.

Absorbs: `quorum-loss`, `quorum-loss-from-overload`

### `failover-harm` — 2 incidents

The failover mechanism caused or deepened the outage.

Absorbs: `automated-failover`, `failover-bug`

### `circular-dependency` — 2 incidents

Recovery required the very system that was down.

Absorbs: `circular-dependency`, `circular-dns-dependency`

### `unchecked-input` — 2 incidents

Content from an unreliable source was used as if it were correct.

Absorbs: `unsanitized-api-output-to-zone-file`, `data-void-grounding`, `untrusted-content-grounding`

### `state-divergence` — 2 incidents

Copies of the data disagreed, and the disagreement escaped.

Absorbs: `async-replication`, `cross-region`, `follower-promotion-state-divergence`, `user-visible-internal-counter`

### `pool-exhaustion` — 2 incidents

A bounded pool of connections ran out.

Absorbs: `connection-pool-overload`, `connection-pool-starvation`

### `misleading-metric` — 2 incidents

A number looked fine while the thing it stood for got worse.

Absorbs: `feedback-signal-misalignment`

### `unsafe-fallback-action` — 1 incident

When the system misread the situation, its default action did harm.

Absorbs: `unsafe-fallback-action`, `misclassification-to-action`, `rare-scenario-gap`

### `expiry-not-tracked` — 1 incident

Something with an expiry date expired unnoticed.

Absorbs: `cert-expiry-outage`, `insufficient-expiry-alerting`

### `dead-code-reactivated` — 1 incident

Retired code or a reused flag came back to life in production.

Absorbs: `dead-code`, `reused-flag`

## Dropped tags

- `cascade` — restates the cascade failure class
- `compounding-failures` — restates the cascade failure class
- `downstream-service-cascade` — restates the cascade failure class
- `cascading-latency-to-adjacent-services` — restates the cascade failure class
- `thundering-herd` — restates the thundering-herd failure class
- `resource-exhaustion-backpressure` — restates the resource-exhaustion failure class
- `bgp-withdrawal` — restates the dns-bgp failure class
- `partial-service-degradation` — describes impact
- `regional-blast-radius` — describes impact
- `single-site-blast-radius` — describes impact
- `async-event-backlog` — describes impact
- `request-queueing-cascade` — describes impact
- `load-shedding-as-mitigation` — describes what helped
- `cellular-blast-radius-containment` — describes what helped
- `customer-triggered` — describes the trigger
- `provider-automation` — describes the trigger
- `sticky-routing` — too specific to one system
- `dead-tuple-index-bloat` — too specific to one system

## Added tags

Each quotes a contributing factor the incident already records.

- `discord-redis-failover` gets `known-risk-not-actioned`: "The failover bug was already known and was due to be fixed in the next few weeks."
- `roblox-2021-consul` gets `tooling-shared-fate`: "Monitoring depended on Consul, so key data was missing during diagnosis."
- `slack-2021-herd` gets `tooling-shared-fate`: "Dashboards and alerting depended on the same Transit Gateways that were overloaded."
- `slack-2021-herd` gets `misleading-metric`: "Waiting threads lowered CPU use, so autoscaling first removed web servers."
- `circleci-2015-database-overload-build-queue-collapse` gets `slow-incident-communication`: "Customers got no updates for three hours overnight."
- `aws-s3-2017-typo` gets `missing-safeguard`: "The tool allowed too much capacity to be removed too quickly."
- `anthropic-2025-context-window-routing` gets `missing-change-validation`: "The company's own tests did not show the problem users were reporting."

## Exceptions

One old tag, used for two different things:

- `aws-2024-kinesis-cell-management-shard-storm`: `workload-profile-blind-spot` becomes `latent-bug-at-threshold`
- `anthropic-2025-context-window-routing`: `routing-change` is dropped

## Each incident

| Incident | Now | Proposed |
| --- | --- | --- |
| `allegro-2018-scaling` | scaling-misconfig, known-traffic-event | capacity-too-slow-to-scale, unprepared-for-traffic-surge |
| `anthropic-2025-context-window-routing` | routing-change, sticky-routing, missing-production-quality-monitoring | missing-observability, missing-change-validation |
| `aws-2018-seoul-dns-resolver` | missing-config-validation, no-minimum-capacity-guardrail, missing-removal-throttle, regional-blast-radius | missing-change-validation, missing-safeguard |
| `aws-2021-autoscale` | feedback-loop, retry-storm, monitoring-shared-fate | retry-amplification, tooling-shared-fate |
| `aws-2023-lambda-frontend-scaling` | latent-bug-at-scale-threshold, cellular-blast-radius-containment, downstream-service-cascade, async-event-backlog | latent-bug-at-threshold |
| `aws-2024-kinesis-cell-management-shard-storm` | health-check-false-positive, workload-profile-blind-spot, control-plane-overload, shared-internal-dependency, load-shedding-as-mitigation | health-check-misjudgment, latent-bug-at-threshold, resource-contention, shared-failure-domain |
| `aws-s3-2017-typo` | operator-error, slow-restart, status-page-dependency | operator-error, untested-recovery-path, tooling-shared-fate, missing-safeguard |
| `basecamp-2014-ddos-extortion` | no-ddos-mitigation-vendor, slow-incident-communication, status-page-shared-fate | unprepared-for-traffic-surge, slow-incident-communication, tooling-shared-fate |
| `basecamp-2018-events-table-integer-overflow` | integer-overflow, known-fix-not-applied-in-time, single-hot-table | latent-bug-at-threshold, known-risk-not-actioned, shared-failure-domain |
| `chef-2014-healthcheck` | health-check-flapping, aggressive-timeout | health-check-misjudgment |
| `circleci-2015-database-overload-build-queue-collapse` | shared-database-contention, missing-operational-tooling, throttle-misfire, manual-state-repair | resource-contention, slow-manual-recovery, missing-safeguard, slow-incident-communication |
| `circleci-github-recovery` | recovery-surge, queue-collapse, upstream-recovery | recovery-stampede |
| `circleci-2021-backwards-incompatible-schema-change` | backwards-incompatible-migration, rollback-makes-it-worse, thundering-herd-on-recovery, slow-node-provisioning | rollback-blocked, mitigation-made-it-worse, recovery-stampede, capacity-too-slow-to-scale |
| `cloudflare-2019-regex` | no-staged-rollout, removed-safeguard, global-blast-radius | no-staged-rollout, missing-safeguard, unbounded-blast-radius |
| `cloudflare-2022-backbone` | routing-change | no-staged-rollout |
| `cloudflare-2025-tenant-api-thundering-herd` | react-dependency-array-bug, authorization-service-shared-fate, thundering-herd-on-restart, bad-patch-during-incident, missing-staged-rollout | wasteful-resource-use, shared-failure-domain, recovery-stampede, mitigation-made-it-worse, no-staged-rollout |
| `cruise-2023-post-collision-pullover` | misclassification-to-action, unsafe-fallback-action, rare-scenario-gap | unsafe-fallback-action |
| `datadog-2020-service-discovery-thundering-herd` | uncached-nxdomain-amplification, control-plane-as-spof, hidden-coupling-through-migration, no-break-glass-automation, quorum-loss-from-overload | retry-amplification, shared-failure-domain, hidden-dependency, tooling-shared-fate, quorum-loss |
| `discord-redis-failover` | provider-automation, failover-bug, cascade | failover-harm, known-risk-not-actioned |
| `fastly-2021-config` | latent-bug, customer-triggered, global-blast-radius | latent-bug-at-threshold, unbounded-blast-radius |
| `github-2014-dns-puppet-cascade` | config-management-partial-restart, circular-dns-dependency, unsanitized-api-output-to-zone-file, resource-exhaustion-backpressure, no-full-validation-between-deploys | incomplete-rollout, circular-dependency, unchecked-input, missing-change-validation |
| `github-2018-splitbrain` | automated-failover, cross-region, async-replication | failover-harm, state-divergence |
| `github-2020-proxysql-file-descriptor-exhaustion` | silent-config-downgrade, connection-pool-overload, master-database-hotspot, read-replica-misrouting, no-realistic-load-testing | missing-change-validation, pool-exhaustion, resource-contention, wasteful-resource-use |
| `github-2024-database-config-outage` | health-check-misconfiguration, no-staged-config-rollout, slow-manual-rollback, routing-layer-over-trust | health-check-misjudgment, no-staged-rollout, rollback-blocked |
| `github-2024-dns-database-migration` | migration-breaks-dns, mitigation-creates-new-failure, single-site-blast-radius, multi-phase-remediation, partial-service-degradation | hidden-dependency, mitigation-made-it-worse, slow-manual-recovery |
| `github-2025-copilot-rate-limiter` | partial-deploy, missing-config-validation, global-blast-radius | incomplete-rollout, missing-change-validation, unbounded-blast-radius |
| `github-2026-abusive-traffic-504` | undetected-traffic-surge, shared-resource-contention, request-queueing-cascade, manual-blocking-required | unprepared-for-traffic-surge, resource-contention, slow-manual-recovery |
| `github-2026-actions-runner-cert-expiry` | cert-expiry-outage, reconnect-storm, cascading-latency-to-adjacent-services, insufficient-expiry-alerting, missing-retry-circuit-breaker | expiry-not-tracked, recovery-stampede, retry-amplification |
| `github-2026-sidecar-autoscaling-cascade` | slow-autoscaling, retry-amplification | capacity-too-slow-to-scale, retry-amplification |
| `gitlab-2017-rmrf` | operator-error, untested-backups, manual-step | operator-error, untested-recovery-path |
| `google-2024-ai-overviews-data-voids` | data-void-grounding, untrusted-content-grounding, workload-profile-blind-spot | unchecked-input, missing-change-validation |
| `incident-io-2021-postgres-sequence-skip` | follower-promotion-state-divergence, wal-preallocation-surprise, user-visible-internal-counter, missing-upgrade-validation, implicit-guarantee-mismatch | state-divergence, hidden-dependency, missing-change-validation |
| `incident-io-2023-connection-pool-exhaustion` | connection-pool-starvation, unnecessary-transaction-scope, slow-investigation-without-observability, whack-a-mole-debugging, intermittent-hard-to-reproduce | pool-exhaustion, wasteful-resource-use, missing-observability |
| `incident-io-2023-gke-dataplane-tcp-storms` | thundering-herd, runaway-query, infrastructure-migration-surprise, wrong-hypothesis-first, node-level-noisy-neighbor | wasteful-resource-use, hidden-dependency, missing-observability, resource-contention |
| `incident-io-2025-aws-outage-cascade` | hidden-third-party-dependency, shared-queue-capacity, deployment-pipeline-dependency, dead-tuple-index-bloat, compounding-failures | hidden-dependency, resource-contention, tooling-shared-fate |
| `knight-2012-powerpeg` | partial-deploy, reused-flag, dead-code, no-kill-switch | incomplete-rollout, dead-code-reactivated, missing-safeguard |
| `meta-2021-bgp` | bgp-withdrawal, circular-dependency, internal-tools-down | circular-dependency, tooling-shared-fate |
| `openai-2025-gpt4o-sycophancy` | feedback-signal-misalignment, missing-behavior-evaluation, qualitative-warning-overridden | misleading-metric, missing-change-validation, known-risk-not-actioned |
| `pagerduty-2013-dual-region-peering-outage` | shared-failure-domain, quorum-loss, hidden-topology-assumption | shared-failure-domain, quorum-loss, hidden-dependency |
| `roblox-2021-consul` | single-point-of-failure, contention, recovery-blocked | shared-failure-domain, resource-contention, slow-manual-recovery, tooling-shared-fate |
| `slack-2021-herd` | retry-amplification, health-check-flapping, slow-autoscaling | retry-amplification, health-check-misjudgment, capacity-too-slow-to-scale, tooling-shared-fate, misleading-metric |

## Full mapping (137 tags)

| Current tag | Proposed | Note |
| --- | --- | --- |
| `aggressive-timeout` | `health-check-misjudgment` |  |
| `async-event-backlog` | — *dropped* | describes impact |
| `async-replication` | `state-divergence` |  |
| `authorization-service-shared-fate` | `shared-failure-domain` |  |
| `automated-failover` | `failover-harm` |  |
| `backwards-incompatible-migration` | `rollback-blocked` |  |
| `bad-patch-during-incident` | `mitigation-made-it-worse` |  |
| `bgp-withdrawal` | — *dropped* | restates the dns-bgp failure class |
| `cascade` | — *dropped* | restates the cascade failure class |
| `cascading-latency-to-adjacent-services` | — *dropped* | restates the cascade failure class |
| `cellular-blast-radius-containment` | — *dropped* | describes what helped |
| `cert-expiry-outage` | `expiry-not-tracked` |  |
| `circular-dependency` | `circular-dependency` |  |
| `circular-dns-dependency` | `circular-dependency` |  |
| `compounding-failures` | — *dropped* | restates the cascade failure class |
| `config-management-partial-restart` | `incomplete-rollout` |  |
| `connection-pool-overload` | `pool-exhaustion` |  |
| `connection-pool-starvation` | `pool-exhaustion` |  |
| `contention` | `resource-contention` |  |
| `control-plane-as-spof` | `shared-failure-domain` |  |
| `control-plane-overload` | `resource-contention` |  |
| `cross-region` | `state-divergence` |  |
| `customer-triggered` | — *dropped* | describes the trigger |
| `data-void-grounding` | `unchecked-input` |  |
| `dead-code` | `dead-code-reactivated` |  |
| `dead-tuple-index-bloat` | — *dropped* | too specific to one system |
| `deployment-pipeline-dependency` | `tooling-shared-fate` |  |
| `downstream-service-cascade` | — *dropped* | restates the cascade failure class |
| `failover-bug` | `failover-harm` |  |
| `feedback-loop` | `retry-amplification` |  |
| `feedback-signal-misalignment` | `misleading-metric` |  |
| `follower-promotion-state-divergence` | `state-divergence` |  |
| `global-blast-radius` | `unbounded-blast-radius` |  |
| `health-check-false-positive` | `health-check-misjudgment` |  |
| `health-check-flapping` | `health-check-misjudgment` |  |
| `health-check-misconfiguration` | `health-check-misjudgment` |  |
| `hidden-coupling-through-migration` | `hidden-dependency` |  |
| `hidden-third-party-dependency` | `hidden-dependency` |  |
| `hidden-topology-assumption` | `hidden-dependency` |  |
| `implicit-guarantee-mismatch` | `hidden-dependency` |  |
| `infrastructure-migration-surprise` | `hidden-dependency` |  |
| `insufficient-expiry-alerting` | `expiry-not-tracked` |  |
| `integer-overflow` | `latent-bug-at-threshold` |  |
| `intermittent-hard-to-reproduce` | `missing-observability` |  |
| `internal-tools-down` | `tooling-shared-fate` |  |
| `known-fix-not-applied-in-time` | `known-risk-not-actioned` |  |
| `known-traffic-event` | `unprepared-for-traffic-surge` |  |
| `latent-bug` | `latent-bug-at-threshold` |  |
| `latent-bug-at-scale-threshold` | `latent-bug-at-threshold` |  |
| `load-shedding-as-mitigation` | — *dropped* | describes what helped |
| `manual-blocking-required` | `slow-manual-recovery` |  |
| `manual-state-repair` | `slow-manual-recovery` |  |
| `manual-step` | `operator-error` |  |
| `master-database-hotspot` | `resource-contention` |  |
| `migration-breaks-dns` | `hidden-dependency` |  |
| `misclassification-to-action` | `unsafe-fallback-action` |  |
| `missing-behavior-evaluation` | `missing-change-validation` |  |
| `missing-config-validation` | `missing-change-validation` |  |
| `missing-operational-tooling` | `slow-manual-recovery` |  |
| `missing-production-quality-monitoring` | `missing-observability` |  |
| `missing-removal-throttle` | `missing-safeguard` |  |
| `missing-retry-circuit-breaker` | `retry-amplification` |  |
| `missing-staged-rollout` | `no-staged-rollout` |  |
| `missing-upgrade-validation` | `missing-change-validation` |  |
| `mitigation-creates-new-failure` | `mitigation-made-it-worse` |  |
| `monitoring-shared-fate` | `tooling-shared-fate` |  |
| `multi-phase-remediation` | `slow-manual-recovery` |  |
| `no-break-glass-automation` | `tooling-shared-fate` |  |
| `no-ddos-mitigation-vendor` | `unprepared-for-traffic-surge` |  |
| `no-full-validation-between-deploys` | `missing-change-validation` |  |
| `no-kill-switch` | `missing-safeguard` |  |
| `no-minimum-capacity-guardrail` | `missing-safeguard` |  |
| `no-realistic-load-testing` | `missing-change-validation` |  |
| `no-staged-config-rollout` | `no-staged-rollout` |  |
| `no-staged-rollout` | `no-staged-rollout` |  |
| `node-level-noisy-neighbor` | `resource-contention` |  |
| `operator-error` | `operator-error` |  |
| `partial-deploy` | `incomplete-rollout` |  |
| `partial-service-degradation` | — *dropped* | describes impact |
| `provider-automation` | — *dropped* | describes the trigger |
| `qualitative-warning-overridden` | `known-risk-not-actioned` |  |
| `queue-collapse` | `recovery-stampede` |  |
| `quorum-loss` | `quorum-loss` |  |
| `quorum-loss-from-overload` | `quorum-loss` |  |
| `rare-scenario-gap` | `unsafe-fallback-action` |  |
| `react-dependency-array-bug` | `wasteful-resource-use` |  |
| `read-replica-misrouting` | `wasteful-resource-use` |  |
| `reconnect-storm` | `recovery-stampede` |  |
| `recovery-blocked` | `slow-manual-recovery` |  |
| `recovery-surge` | `recovery-stampede` |  |
| `regional-blast-radius` | — *dropped* | describes impact |
| `removed-safeguard` | `missing-safeguard` |  |
| `request-queueing-cascade` | — *dropped* | describes impact |
| `resource-exhaustion-backpressure` | — *dropped* | restates the resource-exhaustion failure class |
| `retry-amplification` | `retry-amplification` |  |
| `retry-storm` | `retry-amplification` |  |
| `reused-flag` | `dead-code-reactivated` |  |
| `rollback-makes-it-worse` | `mitigation-made-it-worse` |  |
| `routing-change` | `no-staged-rollout` |  |
| `routing-layer-over-trust` | `health-check-misjudgment` |  |
| `runaway-query` | `wasteful-resource-use` |  |
| `scaling-misconfig` | `capacity-too-slow-to-scale` |  |
| `shared-database-contention` | `resource-contention` |  |
| `shared-failure-domain` | `shared-failure-domain` |  |
| `shared-internal-dependency` | `shared-failure-domain` |  |
| `shared-queue-capacity` | `resource-contention` |  |
| `shared-resource-contention` | `resource-contention` |  |
| `silent-config-downgrade` | `missing-change-validation` |  |
| `single-hot-table` | `shared-failure-domain` |  |
| `single-point-of-failure` | `shared-failure-domain` |  |
| `single-site-blast-radius` | — *dropped* | describes impact |
| `slow-autoscaling` | `capacity-too-slow-to-scale` |  |
| `slow-incident-communication` | `slow-incident-communication` |  |
| `slow-investigation-without-observability` | `missing-observability` |  |
| `slow-manual-rollback` | `rollback-blocked` |  |
| `slow-node-provisioning` | `capacity-too-slow-to-scale` |  |
| `slow-restart` | `untested-recovery-path` |  |
| `status-page-dependency` | `tooling-shared-fate` |  |
| `status-page-shared-fate` | `tooling-shared-fate` |  |
| `sticky-routing` | — *dropped* | too specific to one system |
| `throttle-misfire` | `missing-safeguard` |  |
| `thundering-herd` | — *dropped* | restates the thundering-herd failure class |
| `thundering-herd-on-recovery` | `recovery-stampede` |  |
| `thundering-herd-on-restart` | `recovery-stampede` |  |
| `uncached-nxdomain-amplification` | `retry-amplification` |  |
| `undetected-traffic-surge` | `unprepared-for-traffic-surge` |  |
| `unnecessary-transaction-scope` | `wasteful-resource-use` |  |
| `unsafe-fallback-action` | `unsafe-fallback-action` |  |
| `unsanitized-api-output-to-zone-file` | `unchecked-input` |  |
| `untested-backups` | `untested-recovery-path` |  |
| `untrusted-content-grounding` | `unchecked-input` |  |
| `upstream-recovery` | `recovery-stampede` |  |
| `user-visible-internal-counter` | `state-divergence` |  |
| `wal-preallocation-surprise` | `hidden-dependency` |  |
| `whack-a-mole-debugging` | `missing-observability` |  |
| `workload-profile-blind-spot` | `missing-change-validation` |  |
| `wrong-hypothesis-first` | `missing-observability` |  |

## Verification

- Every current tag is accounted for: yes
- Incidents with a pattern in common with one of their three related incidents: 14 now, 40 after
- Incidents left with zero patterns: 0
- Patterns per incident after mapping: min 1, max 5
- Proposed tags backing only one incident: 3 (`unsafe-fallback-action`, `expiry-not-tracked`, `dead-code-reactivated`)

## Judgment calls worth challenging

- `missing-safeguard` is broad: it covers missing limits, removed protections and
  the lack of an off switch.
- `incomplete-rollout` puts Knight Capital's missed server beside a feature flag
  that was partly released. Both broke because of the mix, but at different scales.
- `unprepared-for-traffic-surge` mixes a sale with deliberate attacks. Splitting
  them would leave two small tags.
- 3 proposed tags still back a single incident. They are honest
  categories that the archive has not yet filled; folding them further would make
  the vocabulary vaguer, not better.
