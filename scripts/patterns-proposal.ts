/**
 * Regenerates content/patterns-proposal.md from the mapping below.
 * Read-only with respect to content/incidents/ — this proposes a vocabulary,
 * it does not apply one. Run: npx tsx scripts/patterns-proposal.ts
 */
import { writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { relatedIncidents } from '../src/lib/related.js'
import { loadIncidentCorpus } from './lib/incidents.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const incidents = loadIncidentCorpus()

const GROUPS: Record<string, { desc: string; tags: string[] }> = {
  'missing-change-validation': {
    desc: 'Nothing checked the change against reality before it shipped.',
    tags: ['missing-config-validation', 'missing-upgrade-validation',
      'no-full-validation-between-deploys', 'no-realistic-load-testing',
      'silent-config-downgrade', 'missing-behavior-evaluation', 'workload-profile-blind-spot'],
  },
  'no-staged-rollout': {
    desc: 'A change reached everywhere that mattered before anyone could see it was bad.',
    tags: ['no-staged-rollout', 'missing-staged-rollout', 'no-staged-config-rollout',
      'routing-change'],
  },
  'incomplete-rollout': {
    desc: 'A change reached only some of the places it had to, and the mix broke.',
    tags: ['partial-deploy', 'config-management-partial-restart'],
  },
  'rollback-blocked': {
    desc: 'Undoing the change was slow, impossible, or one-way.',
    tags: ['backwards-incompatible-migration', 'slow-manual-rollback'],
  },
  'missing-safeguard': {
    desc: 'A limit, floor or off switch that would have contained the damage was missing, removed or wrong.',
    tags: ['no-kill-switch', 'removed-safeguard', 'missing-removal-throttle',
      'no-minimum-capacity-guardrail', 'throttle-misfire'],
  },
  'unbounded-blast-radius': {
    desc: 'One fault was allowed to reach every customer at once.',
    tags: ['global-blast-radius'],
  },
  'shared-failure-domain': {
    desc: 'Independent-looking systems sat on one thing that could fail.',
    tags: ['shared-failure-domain', 'shared-internal-dependency', 'single-point-of-failure',
      'control-plane-as-spof', 'authorization-service-shared-fate', 'single-hot-table'],
  },
  'circular-dependency': {
    desc: 'Recovery required the very system that was down.',
    tags: ['circular-dependency', 'circular-dns-dependency'],
  },
  'hidden-dependency': {
    desc: 'A dependency or assumption nobody had noticed until it broke.',
    tags: ['hidden-coupling-through-migration', 'hidden-third-party-dependency',
      'hidden-topology-assumption', 'implicit-guarantee-mismatch',
      'infrastructure-migration-surprise', 'migration-breaks-dns',
      'wal-preallocation-surprise'],
  },
  'tooling-shared-fate': {
    desc: 'The tools needed to diagnose, fix, deploy or communicate went down too.',
    tags: ['internal-tools-down', 'monitoring-shared-fate', 'status-page-dependency',
      'status-page-shared-fate', 'deployment-pipeline-dependency',
      'no-break-glass-automation'],
  },
  'retry-amplification': {
    desc: 'Clients asking again turned a small fault into a load problem.',
    tags: ['retry-storm', 'retry-amplification', 'missing-retry-circuit-breaker', 'feedback-loop',
      'uncached-nxdomain-amplification'],
  },
  'recovery-stampede': {
    desc: 'Everything came back at once and overloaded the system again.',
    tags: ['thundering-herd-on-recovery', 'thundering-herd-on-restart', 'reconnect-storm',
      'recovery-surge', 'upstream-recovery', 'queue-collapse'],
  },
  'resource-contention': {
    desc: 'One busy resource (a database, node, queue or lock) starved everything sharing it.',
    tags: ['contention', 'shared-resource-contention', 'shared-database-contention',
      'shared-queue-capacity', 'master-database-hotspot', 'node-level-noisy-neighbor',
      'control-plane-overload'],
  },
  'wasteful-resource-use': {
    desc: 'Ordinary code used far more of a shared resource than it needed.',
    tags: ['react-dependency-array-bug', 'unnecessary-transaction-scope', 'runaway-query',
      'read-replica-misrouting'],
  },
  'capacity-too-slow-to-scale': {
    desc: 'More capacity was needed and could not arrive in time.',
    tags: ['slow-autoscaling', 'slow-node-provisioning', 'scaling-misconfig'],
  },
  'unprepared-for-traffic-surge': {
    desc: 'A surge from outside, friendly or hostile, met no plan for it.',
    tags: ['known-traffic-event', 'undetected-traffic-surge', 'no-ddos-mitigation-vendor'],
  },
  'pool-exhaustion': {
    desc: 'A bounded pool of connections ran out.',
    tags: ['connection-pool-overload', 'connection-pool-starvation'],
  },
  'health-check-misjudgment': {
    desc: 'The health signal was wrong, and the system believed it.',
    tags: ['health-check-flapping', 'health-check-false-positive', 'health-check-misconfiguration',
      'aggressive-timeout', 'routing-layer-over-trust'],
  },
  'misleading-metric': {
    desc: 'A number looked fine while the thing it stood for got worse.',
    tags: ['feedback-signal-misalignment'],
  },
  'failover-harm': {
    desc: 'The failover mechanism caused or deepened the outage.',
    tags: ['automated-failover', 'failover-bug'],
  },
  'quorum-loss': {
    desc: 'Too few members of a cluster could agree, so it stopped.',
    tags: ['quorum-loss', 'quorum-loss-from-overload'],
  },
  'state-divergence': {
    desc: 'Copies of the data disagreed, and the disagreement escaped.',
    tags: ['async-replication', 'cross-region', 'follower-promotion-state-divergence',
      'user-visible-internal-counter'],
  },
  'latent-bug-at-threshold': {
    desc: 'A bug already in place met the size or input that exposed it.',
    tags: ['latent-bug', 'latent-bug-at-scale-threshold', 'integer-overflow'],
  },
  'unchecked-input': {
    desc: 'Content from an unreliable source was used as if it were correct.',
    tags: ['unsanitized-api-output-to-zone-file', 'data-void-grounding',
      'untrusted-content-grounding'],
  },
  'unsafe-fallback-action': {
    desc: 'When the system misread the situation, its default action did harm.',
    tags: ['unsafe-fallback-action', 'misclassification-to-action', 'rare-scenario-gap'],
  },
  'dead-code-reactivated': {
    desc: 'Retired code or a reused flag came back to life in production.',
    tags: ['dead-code', 'reused-flag'],
  },
  'expiry-not-tracked': {
    desc: 'Something with an expiry date expired unnoticed.',
    tags: ['cert-expiry-outage', 'insufficient-expiry-alerting'],
  },
  'known-risk-not-actioned': {
    desc: 'The team had the warning, and the fix did not land in time.',
    tags: ['known-fix-not-applied-in-time', 'qualitative-warning-overridden'],
  },
  'operator-error': {
    desc: 'A human action with no guardrail between it and production.',
    tags: ['operator-error', 'manual-step'],
  },
  'untested-recovery-path': {
    desc: 'The way back had not been tried recently, and it did not work as expected.',
    tags: ['untested-backups', 'slow-restart'],
  },
  'missing-observability': {
    desc: 'The data needed to see or diagnose the problem was not there.',
    tags: ['slow-investigation-without-observability', 'whack-a-mole-debugging',
      'wrong-hypothesis-first', 'intermittent-hard-to-reproduce',
      'missing-production-quality-monitoring'],
  },
  'mitigation-made-it-worse': {
    desc: 'The action taken during the incident caused new damage.',
    tags: ['mitigation-creates-new-failure', 'bad-patch-during-incident',
      'rollback-makes-it-worse'],
  },
  'slow-manual-recovery': {
    desc: 'Coming back needed slow human work that no tool or runbook covered.',
    tags: ['recovery-blocked', 'manual-state-repair', 'manual-blocking-required',
      'multi-phase-remediation', 'missing-operational-tooling'],
  },
  'slow-incident-communication': {
    desc: 'Users learned what was happening far later than they should have.',
    tags: ['slow-incident-communication'],
  },
}

// Tags that are not a preventable cause of their own.
const DROP: Record<string, string> = {
  'cascade': 'restates the cascade failure class',
  'compounding-failures': 'restates the cascade failure class',
  'downstream-service-cascade': 'restates the cascade failure class',
  'cascading-latency-to-adjacent-services': 'restates the cascade failure class',
  'thundering-herd': 'restates the thundering-herd failure class',
  'resource-exhaustion-backpressure': 'restates the resource-exhaustion failure class',
  'bgp-withdrawal': 'restates the dns-bgp failure class',
  'partial-service-degradation': 'describes impact',
  'regional-blast-radius': 'describes impact',
  'single-site-blast-radius': 'describes impact',
  'async-event-backlog': 'describes impact',
  'request-queueing-cascade': 'describes impact',
  'load-shedding-as-mitigation': 'describes what helped',
  'cellular-blast-radius-containment': 'describes what helped',
  'customer-triggered': 'describes the trigger',
  'provider-automation': 'describes the trigger',
  'sticky-routing': 'too specific to one system',
  'dead-tuple-index-bloat': 'too specific to one system',
}

// Where one old tag meant different things in different incidents.
const EXCEPTIONS: Record<string, Record<string, string | null>> = {
  'aws-2024-kinesis-cell-management-shard-storm': { 'workload-profile-blind-spot': 'latent-bug-at-threshold' },
  // A load-balancing change exposed an existing bug; nothing says it skipped a staged rollout.
  'anthropic-2025-context-window-routing': { 'routing-change': null },
}

// Patterns an incident already shows in its contributing factors but was never tagged with.
const ADDITIONS: { id: string; pattern: string; because: string }[] = [
  { id: 'discord-redis-failover', pattern: 'known-risk-not-actioned',
    because: 'The failover bug was already known and was due to be fixed in the next few weeks.' },
  { id: 'roblox-2021-consul', pattern: 'tooling-shared-fate',
    because: 'Monitoring depended on Consul, so key data was missing during diagnosis.' },
  { id: 'slack-2021-herd', pattern: 'tooling-shared-fate',
    because: 'Dashboards and alerting depended on the same Transit Gateways that were overloaded.' },
  { id: 'slack-2021-herd', pattern: 'misleading-metric',
    because: 'Waiting threads lowered CPU use, so autoscaling first removed web servers.' },
  { id: 'circleci-2015-database-overload-build-queue-collapse', pattern: 'slow-incident-communication',
    because: 'Customers got no updates for three hours overnight.' },
  { id: 'aws-s3-2017-typo', pattern: 'missing-safeguard',
    because: 'The tool allowed too much capacity to be removed too quickly.' },
  { id: 'anthropic-2025-context-window-routing', pattern: 'missing-change-validation',
    because: "The company's own tests did not show the problem users were reporting." },
]

// ── Invert and verify ────────────────────────────────────────────────────
const toNew = new Map<string, string>()
for (const [target, { tags }] of Object.entries(GROUPS)) {
  for (const t of tags) {
    if (toNew.has(t)) throw new Error(`${t} assigned twice: ${toNew.get(t)} and ${target}`)
    toNew.set(t, target)
  }
}

const oldTags = new Set(incidents.flatMap(i => i.patterns))
const unassigned = [...oldTags].filter(t => !toNew.has(t) && !(t in DROP))
const phantom = [...toNew.keys(), ...Object.keys(DROP)].filter(t => !oldTags.has(t))

function mapped(incident: (typeof incidents)[number]): string[] {
  const exceptions = EXCEPTIONS[incident.id] ?? {}
  const renamed = incident.patterns.map(p => p in exceptions ? exceptions[p] : toNew.get(p))
  const added = ADDITIONS.filter(a => a.id === incident.id).map(a => a.pattern)
  return [...new Set([...renamed, ...added].filter((p): p is string => Boolean(p)))]
}
for (const { id, pattern, because } of ADDITIONS) {
  const incident = incidents.find(i => i.id === id)
  if (!incident || !(pattern in GROUPS)) throw new Error(`bad addition: ${id}, ${pattern}`)
  if (!incident.contributing_factors?.includes(because)) throw new Error(`${id}: not one of its contributing factors: ${because}`)
}

const newPatterns = new Map<string, string[]>()
const orphanIncidents: string[] = []
for (const i of incidents) {
  const patterns = mapped(i)
  if (patterns.length === 0) orphanIncidents.push(i.id)
  for (const p of patterns) newPatterns.set(p, [...(newPatterns.get(p) ?? []), i.id])
}

console.log(`old tags:        ${oldTags.size}`)
console.log(`new vocabulary:  ${Object.keys(GROUPS).length}`)
console.log(`dropped:         ${Object.keys(DROP).length}`)
console.log(`unassigned:      ${unassigned.length}${unassigned.length ? ' → ' + unassigned.join(', ') : ''}`)
console.log(`phantom (not in corpus): ${phantom.length}${phantom.length ? ' → ' + phantom.join(', ') : ''}`)
console.log(`incidents left with 0 patterns: ${orphanIncidents.length}${orphanIncidents.length ? ' → ' + orphanIncidents.join(', ') : ''}`)

const sizes = [...newPatterns].sort((a, b) => b[1].length - a[1].length)
const singles = sizes.filter(([, ids]) => ids.length === 1)

/** Incidents whose three related incidents include at least one with a pattern in common. */
function sharingAPattern(corpus: typeof incidents): number {
  return corpus.filter(i => relatedIncidents(i, corpus).some(o => o.patterns.some(p => i.patterns.includes(p)))).length
}
const relatedBefore = sharingAPattern(incidents)
const relatedAfter = sharingAPattern(incidents.map(i => ({ ...i, patterns: mapped(i) })))
console.log(`new tags with 1 incident: ${singles.length} → ${singles.map(s => s[0]).join(', ')}`)
console.log(`patterns per incident: min ${Math.min(...incidents.map(i => mapped(i).length))} max ${Math.max(...incidents.map(i => mapped(i).length))}`)

// ── Emit the proposal ────────────────────────────────────────────────────
const rows = [...oldTags].sort().map(t => {
  const target = toNew.get(t)
  return `| \`${t}\` | ${target ? `\`${target}\`` : '— *dropped*'} | ${target ? '' : DROP[t]} |`
})

const vocab = sizes.map(([tag, ids]) =>
  `### \`${tag}\` — ${ids.length} incident${ids.length === 1 ? '' : 's'}\n\n${GROUPS[tag].desc}\n\nAbsorbs: ${GROUPS[tag].tags.map(t => `\`${t}\``).join(', ')}\n`,
).join('\n')

writeFileSync(join(ROOT, 'content', 'patterns-proposal.md'), `# Pattern vocabulary consolidation — proposal

**Status: not applied.** No incident pattern values have been changed. This
document exists so the vocabulary can be argued with before ${incidents.length} files are rewritten.

## Why

The \`patterns:\` field grew one incident at a time with no registry. The result is
${oldTags.size} distinct tags across ${incidents.length} incidents, ${[...oldTags].filter(t => incidents.filter(i => i.patterns.includes(t)).length === 1).length} of them used exactly once.
That is descriptive prose, not a taxonomy — it cannot back a \`/pattern/:tag\` route,
because ${[...oldTags].filter(t => incidents.filter(i => i.patterns.includes(t)).length === 1).length} of the pages would show a single incident.

Failure classes stay as they are. Classes answer *what kind of outage was this*;
patterns should answer *what specifically went wrong that you could have prevented*.
Tags that merely restate a class are dropped rather than renamed.

## Proposed vocabulary — ${Object.keys(GROUPS).length} patterns

${vocab}
## Dropped tags

${Object.entries(DROP).map(([t, why]) => `- \`${t}\` — ${why}`).join('\n')}

## Added tags

Each quotes a contributing factor the incident already records.

${ADDITIONS.map(a => `- \`${a.id}\` gets \`${a.pattern}\`: "${a.because}"`).join('\n')}

## Exceptions

One old tag, used for two different things:

${Object.entries(EXCEPTIONS).flatMap(([id, tags]) => Object.entries(tags).map(([from, to]) => `- \`${id}\`: \`${from}\` ${to ? `becomes \`${to}\`` : 'is dropped'}`)).join('\n')}

## Each incident

| Incident | Now | Proposed |
| --- | --- | --- |
${incidents.map(i => `| \`${i.id}\` | ${i.patterns.join(', ')} | ${mapped(i).join(', ')} |`).join('\n')}

## Full mapping (${oldTags.size} tags)

| Current tag | Proposed | Note |
| --- | --- | --- |
${rows.join('\n')}

## Verification

- Every current tag is accounted for: ${unassigned.length === 0 ? 'yes' : 'NO — ' + unassigned.join(', ')}
- Incidents with a pattern in common with one of their three related incidents: ${relatedBefore} now, ${relatedAfter} after
- Incidents left with zero patterns: ${orphanIncidents.length}
- Patterns per incident after mapping: min ${Math.min(...incidents.map(i => mapped(i).length))}, max ${Math.max(...incidents.map(i => mapped(i).length))}
- Proposed tags backing only one incident: ${singles.length}${singles.length ? ' (' + singles.map(s => `\`${s[0]}\``).join(', ') + ')' : ''}

## Judgment calls worth challenging

- \`missing-safeguard\` is broad: it covers missing limits, removed protections and
  the lack of an off switch.
- \`incomplete-rollout\` puts Knight Capital's missed server beside a feature flag
  that was partly released. Both broke because of the mix, but at different scales.
- \`unprepared-for-traffic-surge\` mixes a sale with deliberate attacks. Splitting
  them would leave two small tags.
- ${singles.length} proposed tags still back a single incident. They are honest
  categories that the archive has not yet filled; folding them further would make
  the vocabulary vaguer, not better.
`)
console.log(`related incidents sharing a pattern: ${relatedBefore} → ${relatedAfter} of ${incidents.length}`)
console.log('\n→ content/patterns-proposal.md')
