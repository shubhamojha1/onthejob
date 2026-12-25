import assert from 'node:assert/strict'
import test from 'node:test'
import type { InterviewIndexEntry } from '../../schema/incident'
import { loadIncidentCorpus } from '../../../scripts/lib/incidents'
import { buildInterviewGuide, findCase } from './guide'

const entries: InterviewIndexEntry[] = [
  {
    id: 'acme-2025-retry-storm',
    company: 'Acme',
    year: 2025,
    date: '2025-03-10',
    title: 'Retries overwhelmed the control plane',
    classes: ['cascade', 'dependency'],
    patterns: ['retry-amplification', 'shared-failure-domain'],
    lesson: 'GKE clients need bounded retries during control-plane recovery.',
    mechanism: 'Unbounded client retries saturated the shared control plane.',
    interview: 'Bound retries and isolate shared dependencies.',
  },
  {
    id: 'example-2024-overload',
    company: 'Example',
    year: 2024,
    date: '2024-06-01',
    title: 'A queue collapsed under load',
    classes: ['cascade'],
    patterns: ['missing-safeguard'],
    lesson: 'Queues need explicit admission control.',
    mechanism: 'Producers admitted work faster than consumers could drain it.',
    interview: 'Use backpressure before the queue becomes the outage.',
  },
]

test('a multi-class incident is browsable under every relevant topic', () => {
  const guide = buildInterviewGuide(entries)

  assert.deepEqual(guide.groups.map(group => group.key), ['cascade', 'dependency'])
  assert.deepEqual(
    guide.groups.find(group => group.key === 'cascade')?.items.map(item => item.id),
    ['acme-2025-retry-storm', 'example-2024-overload'],
  )
  assert.deepEqual(
    guide.groups.find(group => group.key === 'dependency')?.items.map(item => item.id),
    ['acme-2025-retry-storm'],
  )
  assert.equal(guide.incidentCount, 2)
})

test('within a year, the newest incident is listed first', () => {
  const older: InterviewIndexEntry = { ...entries[0]!, id: 'aardvark-2025-older', company: 'Aardvark', date: '2025-01-05' }
  const guide = buildInterviewGuide([older, entries[0]!])

  assert.deepEqual(
    guide.groups.find(group => group.key === 'cascade')?.items.map(item => item.id),
    ['acme-2025-retry-storm', 'aardvark-2025-older'],
  )
})

test('search filters talking points while preserving their relevant topics', () => {
  const guide = buildInterviewGuide(entries, 'Acme')

  assert.deepEqual(guide.groups.map(group => group.key), ['cascade', 'dependency'])
  assert.ok(guide.groups.every(group => group.items.length === 1))
  assert.equal(guide.incidentCount, 1)
})

test('searching for a topic returns everything filed under that topic', () => {
  const guide = buildInterviewGuide(entries, 'cascading failure')

  assert.deepEqual(guide.groups.map(group => group.key), ['cascade'])
  assert.equal(guide.groups[0]?.items.length, 2)
})

test('search finds technologies and lessons outside the displayed talking point', () => {
  const guide = buildInterviewGuide(entries, 'Kubernetes')

  assert.deepEqual(guide.groups.map(group => group.key), ['cascade', 'dependency'])
  assert.equal(guide.incidentCount, 1)
})

test('search treats natural spacing and kebab-case patterns as equivalent', () => {
  const guide = buildInterviewGuide(entries, 'retry storm')

  assert.equal(guide.incidentCount, 1)
  assert.deepEqual(guide.groups.map(group => group.key), ['cascade', 'dependency'])
})

test('an incident link opens that incident under its main class', () => {
  const corpus = loadIncidentCorpus()
  const { groups } = buildInterviewGuide(corpus)
  for (const incident of corpus) {
    const found = findCase(groups, incident.id)
    assert.equal(found?.group.key, incident.classes[0])
    assert.equal(found?.group.items[found.index].id, incident.id)
  }
})

test('an unknown or missing incident opens nothing', () => {
  const { groups } = buildInterviewGuide(entries)
  assert.equal(findCase(groups, 'no-such-incident'), null)
  assert.equal(findCase(groups, null), null)
})
