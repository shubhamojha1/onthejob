import assert from 'node:assert/strict'
import test from 'node:test'
import { filterRows, sortRows, type IncidentRow } from './table'

function row(id: string, extra: Partial<IncidentRow> = {}): IncidentRow {
  return {
    id,
    title: id,
    company: 'Example',
    date: '2024-01-01',
    year: 2024,
    duration: 'hours',
    classes: ['cascade'],
    patterns: ['retry-amplification'],
    trigger: 'Something broke.',
    ...extra,
  }
}

const ids = (rows: IncidentRow[]) => rows.map(r => r.id)

test('missing durations sort last in both directions', () => {
  const rows = [row('vague'), row('long', { duration_minutes: 600 }), row('short', { duration_minutes: 5 })]
  assert.deepEqual(ids(sortRows(rows, 'duration', 'asc')), ['short', 'long', 'vague'])
  assert.deepEqual(ids(sortRows(rows, 'duration', 'desc')), ['long', 'short', 'vague'])
})

test('sorting does not change its input', () => {
  const rows = [row('b'), row('a')]
  assert.deepEqual(ids(sortRows(rows, 'title', 'asc')), ['a', 'b'])
  assert.deepEqual(ids(rows), ['b', 'a'])
})

test('dates and companies sort in both directions', () => {
  const rows = [
    row('mid', { date: '2020-05-01', company: 'slack' }),
    row('new', { date: '2024-05-01', company: 'AWS' }),
    row('old', { date: '2015-05-01', company: 'Zoom' }),
  ]
  assert.deepEqual(ids(sortRows(rows, 'date', 'desc')), ['new', 'mid', 'old'])
  assert.deepEqual(ids(sortRows(rows, 'date', 'asc')), ['old', 'mid', 'new'])
  // Case must not split the list: "slack" belongs between AWS and Zoom.
  assert.deepEqual(ids(sortRows(rows, 'company', 'asc')), ['new', 'mid', 'old'])
})

test('class sorts by the label of the first listed class', () => {
  const rows = [
    row('split', { classes: ['split-brain', 'bad-deploy'] }),
    row('dns', { classes: ['dns-bgp'] }),
  ]
  assert.deepEqual(ids(sortRows(rows, 'class', 'asc')), ['dns', 'split'])
})

test('ties show the newest incident first in both directions', () => {
  const rows = [row('old', { date: '2020-01-01' }), row('new', { date: '2024-01-01' })]
  assert.deepEqual(ids(sortRows(rows, 'company', 'asc')), ['new', 'old'])
  assert.deepEqual(ids(sortRows(rows, 'company', 'desc')), ['new', 'old'])
})

test('filters narrow together, and no filters return everything', () => {
  const rows = [
    row('slack-cascade', { company: 'Slack' }),
    row('slack-dns', { company: 'Slack', classes: ['dns-bgp'] }),
    row('aws-cascade', { company: 'AWS', year: 2021, patterns: ['shared-failure-domain'] }),
  ]
  assert.deepEqual(ids(filterRows(rows, { company: 'Slack', class: 'cascade' })), ['slack-cascade'])
  assert.deepEqual(ids(filterRows(rows, { year: 2021 })), ['aws-cascade'])
  assert.deepEqual(ids(filterRows(rows, { pattern: 'shared-failure-domain' })), ['aws-cascade'])
  assert.deepEqual(ids(filterRows(rows, { company: 'Slack', year: 2021 })), [])
  assert.deepEqual(filterRows(rows, {}), rows)
})
