import assert from 'node:assert/strict'
import test from 'node:test'
import { IncidentSchema } from './incident'

const valid = {
  id: 'example-2026-incident',
  company: 'Example',
  title: 'An example incident',
  year: 2026,
  date: '2026-02-28',
  duration: '1 h',
  classes: ['cascade'],
  patterns: ['retry-amplification'],
  impact: 'Users received incorrect answers.',
  trigger: 'A bad index was deployed.',
  mechanism: 'Retrieval returned stale context.',
  lesson: 'Evaluate retrieval independently.',
  interview: 'Discuss retrieval freshness and rollback controls.',
  source: 'https://example.com/postmortem',
  sourceLabel: 'Example engineering',
  date_added: '2026-08-08',
  verified: false,
}

test('AI incidents use the same schema as the rest of the archive', () => {
  assert.equal(IncidentSchema.safeParse(valid).success, true)
})

test('links must be https, so a script can never become one', () => {
  for (const url of ['javascript:alert(1)', 'javascript://blog.cloudflare.com/%0Aalert(1)', 'http://example.com/a']) {
    const second_source = { url, label: 'Other', note: 'Measurements' }
    assert.equal(IncidentSchema.safeParse({ ...valid, source: url }).success, false)
    assert.equal(IncidentSchema.safeParse({ ...valid, archive_url: url }).success, false)
    assert.equal(IncidentSchema.safeParse({ ...valid, second_source }).success, false)
  }
})

test('incident dates reject impossible calendar dates', () => {
  const result = IncidentSchema.safeParse({ ...valid, date_added: '2026-02-30' })
  assert.equal(result.success, false)
})

test('incident taxonomy arrays reject duplicate values', () => {
  const result = IncidentSchema.safeParse({ ...valid, patterns: ['retry-amplification', 'retry-amplification'] })
  assert.equal(result.success, false)
})

const timelineOf = (...ats: string[]) => ({
  ...valid,
  timeline: ats.map(at => ({ at, event: 'Something happened.' })),
})

test('postmortem fields are accepted when present', () => {
  const result = IncidentSchema.safeParse({
    ...valid,
    cause: 'Bad index deployed',
    duration_minutes: 60,
    timeline: [{ at: '2026-02-28 09:00', event: 'Index deployed.', failure: true }],
    detection: 'An alert fired on answer quality.',
    contributing_factors: ['No staged rollout.'],
  })
  assert.equal(result.success, true)
})

test('timeline times are UTC minutes or whole days', () => {
  for (const at of ['2026-02-28 23:59', '2026-02-28']) {
    assert.equal(IncidentSchema.safeParse(timelineOf(at)).success, true, at)
  }
  for (const at of ['2026-02-30', '2026-02-30 10:00', '2026-02-28 25:00', '2026-02-28 22:52 UTC', '2026-02-28T22:52']) {
    assert.equal(IncidentSchema.safeParse(timelineOf(at)).success, false, at)
  }
})

test('an out-of-order timeline names both entries', () => {
  const result = IncidentSchema.safeParse(timelineOf('2026-02-28 09:00', '2026-02-28 11:00', '2026-02-28 10:00'))
  assert.equal(result.success, false)
  const [issue] = result.error!.issues
  assert.deepEqual(issue.path, ['timeline', 2])
  assert.match(issue.message, /"2026-02-28 10:00".*"2026-02-28 11:00"/)
})

test('a day-only entry fits anywhere within its day', () => {
  assert.equal(IncidentSchema.safeParse(timelineOf('2026-02-28 09:00', '2026-02-28', '2026-02-28 09:00')).success, true)
  assert.equal(IncidentSchema.safeParse(timelineOf('2026-02-28 09:00', '2026-02-27')).success, false)
  // A day-only entry must not hide a disorder between the timed entries around it.
  assert.equal(IncidentSchema.safeParse(timelineOf('2026-02-28 11:00', '2026-02-28', '2026-02-28 10:00')).success, false)
})

test('cause is one short line and duration_minutes is positive', () => {
  assert.equal(IncidentSchema.safeParse({ ...valid, cause: 'x'.repeat(90) }).success, true)
  for (const bad of [{ cause: 'x'.repeat(91) }, { cause: 'one\ntwo' }, { cause: '' }, { duration_minutes: 0 }]) {
    assert.equal(IncidentSchema.safeParse({ ...valid, ...bad }).success, false, JSON.stringify(bad))
  }
})
