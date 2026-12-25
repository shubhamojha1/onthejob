/**
 * What went wrong that could have been prevented. Failure classes say what kind of
 * outage it was. Incidents may only use these, so that the same mistake always has
 * the same name. Add one only when none of these is true of an incident, and list
 * it in prompts/extract-incident.md too.
 */
export const PATTERNS = {
  'missing-change-validation': 'Nothing checked the change against reality before it shipped.',
  'no-staged-rollout': 'A change reached everywhere that mattered before anyone could see it was bad.',
  'incomplete-rollout': 'A change reached only some of the places it had to, and the mix broke.',
  'rollback-blocked': 'Undoing the change was slow, impossible, or one-way.',
  'missing-safeguard': 'A limit, floor or off switch that would have contained the damage was missing, removed or wrong.',
  'unbounded-blast-radius': 'One fault was allowed to reach every customer at once.',
  'shared-failure-domain': 'Independent-looking systems sat on one thing that could fail.',
  'circular-dependency': 'Recovery required the very system that was down.',
  'hidden-dependency': 'A dependency or assumption nobody had noticed until it broke.',
  'tooling-shared-fate': 'The tools needed to diagnose, fix, deploy or communicate went down too.',
  'retry-amplification': 'Clients asking again turned a small fault into a load problem.',
  'recovery-stampede': 'Everything came back at once and overloaded the system again.',
  'resource-contention': 'One busy resource (a database, node, queue or lock) starved everything sharing it.',
  'wasteful-resource-use': 'Ordinary code used far more of a shared resource than it needed.',
  'capacity-too-slow-to-scale': 'More capacity was needed and could not arrive in time.',
  'unprepared-for-traffic-surge': 'A surge from outside, friendly or hostile, met no plan for it.',
  'pool-exhaustion': 'A bounded pool of connections ran out.',
  'health-check-misjudgment': 'The health signal was wrong, and the system believed it.',
  'misleading-metric': 'A number looked fine while the thing it stood for got worse.',
  'failover-harm': 'The failover mechanism caused or deepened the outage.',
  'quorum-loss': 'Too few members of a cluster could agree, so it stopped.',
  'state-divergence': 'Copies of the data disagreed, and the disagreement escaped.',
  'latent-bug-at-threshold': 'A bug already in place met the size or input that exposed it.',
  'unchecked-input': 'Content from an unreliable source was used as if it were correct.',
  'unsafe-fallback-action': 'When the system misread the situation, its default action did harm.',
  'dead-code-reactivated': 'Retired code or a reused flag came back to life in production.',
  'expiry-not-tracked': 'Something with an expiry date expired unnoticed.',
  'known-risk-not-actioned': 'The team had the warning, and the fix did not land in time.',
  'operator-error': 'A human action with no guardrail between it and production.',
  'untested-recovery-path': 'The way back had not been tried recently, and it did not work as expected.',
  'missing-observability': 'The data needed to see or diagnose the problem was not there.',
  'mitigation-made-it-worse': 'The action taken during the incident caused new damage.',
  'slow-manual-recovery': 'Coming back needed slow human work that no tool or runbook covered.',
  'slow-incident-communication': 'Users learned what was happening far later than they should have.',
} as const

export type PatternKey = keyof typeof PATTERNS

export const PATTERN_KEYS = Object.keys(PATTERNS) as PatternKey[]

/** Common names for the same thing, so a search for them still works. */
const ALSO_CALLED: Partial<Record<PatternKey, string>> = {
  'retry-amplification': 'retry storm',
  'shared-failure-domain': 'single point of failure',
}

/** What a search should match for a pattern. */
export function patternWords(key: PatternKey): string {
  return `${key} ${ALSO_CALLED[key] ?? ''}`
}

/** Names used before the list was fixed, so old /?pattern= links still work. */
const OLD_NAMES: Partial<Record<PatternKey, string[]>> = {
  'missing-change-validation': [
    'missing-config-validation',
    'missing-upgrade-validation',
    'no-full-validation-between-deploys',
    'no-realistic-load-testing',
    'silent-config-downgrade',
    'missing-behavior-evaluation',
    'workload-profile-blind-spot',
  ],
  'no-staged-rollout': [
    'missing-staged-rollout',
    'no-staged-config-rollout',
    'routing-change',
  ],
  'incomplete-rollout': [
    'partial-deploy',
    'config-management-partial-restart',
  ],
  'rollback-blocked': [
    'backwards-incompatible-migration',
    'slow-manual-rollback',
  ],
  'missing-safeguard': [
    'no-kill-switch',
    'removed-safeguard',
    'missing-removal-throttle',
    'no-minimum-capacity-guardrail',
    'throttle-misfire',
  ],
  'unbounded-blast-radius': [
    'global-blast-radius',
  ],
  'shared-failure-domain': [
    'shared-internal-dependency',
    'single-point-of-failure',
    'control-plane-as-spof',
    'authorization-service-shared-fate',
    'single-hot-table',
  ],
  'circular-dependency': [
    'circular-dns-dependency',
  ],
  'hidden-dependency': [
    'hidden-coupling-through-migration',
    'hidden-third-party-dependency',
    'hidden-topology-assumption',
    'implicit-guarantee-mismatch',
    'infrastructure-migration-surprise',
    'migration-breaks-dns',
    'wal-preallocation-surprise',
  ],
  'tooling-shared-fate': [
    'internal-tools-down',
    'monitoring-shared-fate',
    'status-page-dependency',
    'status-page-shared-fate',
    'deployment-pipeline-dependency',
    'no-break-glass-automation',
  ],
  'retry-amplification': [
    'retry-storm',
    'missing-retry-circuit-breaker',
    'feedback-loop',
    'uncached-nxdomain-amplification',
  ],
  'recovery-stampede': [
    'thundering-herd-on-recovery',
    'thundering-herd-on-restart',
    'reconnect-storm',
    'recovery-surge',
    'upstream-recovery',
    'queue-collapse',
  ],
  'resource-contention': [
    'contention',
    'shared-resource-contention',
    'shared-database-contention',
    'shared-queue-capacity',
    'master-database-hotspot',
    'node-level-noisy-neighbor',
    'control-plane-overload',
  ],
  'wasteful-resource-use': [
    'react-dependency-array-bug',
    'unnecessary-transaction-scope',
    'runaway-query',
    'read-replica-misrouting',
  ],
  'capacity-too-slow-to-scale': [
    'slow-autoscaling',
    'slow-node-provisioning',
    'scaling-misconfig',
  ],
  'unprepared-for-traffic-surge': [
    'known-traffic-event',
    'undetected-traffic-surge',
    'no-ddos-mitigation-vendor',
  ],
  'pool-exhaustion': [
    'connection-pool-overload',
    'connection-pool-starvation',
  ],
  'health-check-misjudgment': [
    'health-check-flapping',
    'health-check-false-positive',
    'health-check-misconfiguration',
    'aggressive-timeout',
    'routing-layer-over-trust',
  ],
  'misleading-metric': [
    'feedback-signal-misalignment',
  ],
  'failover-harm': [
    'automated-failover',
    'failover-bug',
  ],
  'quorum-loss': [
    'quorum-loss-from-overload',
  ],
  'state-divergence': [
    'async-replication',
    'cross-region',
    'follower-promotion-state-divergence',
    'user-visible-internal-counter',
  ],
  'latent-bug-at-threshold': [
    'latent-bug',
    'latent-bug-at-scale-threshold',
    'integer-overflow',
  ],
  'unchecked-input': [
    'unsanitized-api-output-to-zone-file',
    'data-void-grounding',
    'untrusted-content-grounding',
  ],
  'unsafe-fallback-action': [
    'misclassification-to-action',
    'rare-scenario-gap',
  ],
  'dead-code-reactivated': [
    'dead-code',
    'reused-flag',
  ],
  'expiry-not-tracked': [
    'cert-expiry-outage',
    'insufficient-expiry-alerting',
  ],
  'known-risk-not-actioned': [
    'known-fix-not-applied-in-time',
    'qualitative-warning-overridden',
  ],
  'operator-error': [
    'manual-step',
  ],
  'untested-recovery-path': [
    'untested-backups',
    'slow-restart',
  ],
  'missing-observability': [
    'slow-investigation-without-observability',
    'whack-a-mole-debugging',
    'wrong-hypothesis-first',
    'intermittent-hard-to-reproduce',
    'missing-production-quality-monitoring',
  ],
  'mitigation-made-it-worse': [
    'mitigation-creates-new-failure',
    'bad-patch-during-incident',
    'rollback-makes-it-worse',
  ],
  'slow-manual-recovery': [
    'recovery-blocked',
    'manual-state-repair',
    'manual-blocking-required',
    'multi-phase-remediation',
    'missing-operational-tooling',
  ],
}

/** The pattern a link means, or undefined when there is no such pattern. */
export function findPattern(name: string | null): PatternKey | undefined {
  return PATTERN_KEYS.find(key => key === name || (name !== null && OLD_NAMES[key]?.includes(name)))
}
