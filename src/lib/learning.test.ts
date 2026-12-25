import assert from 'node:assert/strict'
import test from 'node:test'
import { CASES } from '../../content/cases'
import { TOPICS } from '../../content/topics'
import { readIncidentCorpus } from '../../scripts/lib/incidents'
import { learningIndex, learningProblems, lessonsFrom, nextCase } from './learning'

const ids = readIncidentCorpus('content/incidents').incidents.map(incident => incident.id)
const index = learningIndex(TOPICS, CASES)

test('the published topics and cases point at real incidents and at each other', () => {
  assert.deepEqual(learningProblems(TOPICS, CASES, ids), [])
})

test('broken links are named', () => {
  const [entry] = CASES
  const problems = learningProblems(TOPICS, [entry, { ...entry, incident: 'gone' }, { ...entry, key: 'b', topic: 'gone' }], ids)
  assert.deepEqual(problems, [
    `content/cases.ts: "${entry.key}" is used twice`,
    `${entry.key}: no incident "gone"`,
    `${entry.key}: its topic "${entry.topic}" does not compare its incident`,
    'b: no topic "gone"',
  ])
})

test('a step needs an answer we would defend', () => {
  const [entry] = CASES
  const steps = entry.steps.map(step => ({ ...step, choices: step.choices.map(choice => ({ ...choice, strong: undefined })) }))
  assert.equal(learningProblems(TOPICS, [{ ...entry, steps }], ids).length, steps.length)
})

test('the index gives away no answers', () => {
  const text = JSON.stringify(index)
  for (const { steps } of CASES) for (const step of steps) assert.ok(!text.includes(step.happened))
})

test('an incident leads to its topics and its case', () => {
  const { topics, practice } = lessonsFrom(index, 'slack-2021-herd')
  assert.deepEqual(topics.map(topic => topic.key), ['health-checks-and-failover'])
  assert.equal(practice?.key, 'quiet-servers')
  assert.deepEqual(lessonsFrom(index, 'meta-2021-bgp'), { topics: [], practice: undefined })
})

test('the next case goes round, and a single case has none', () => {
  assert.equal(nextCase(index, CASES[CASES.length - 1].key)?.key, CASES[0].key)
  assert.equal(nextCase({ ...index, cases: index.cases.slice(0, 1) }, CASES[0].key), undefined)
})
