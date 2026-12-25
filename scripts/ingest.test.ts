import assert from 'node:assert/strict'
import test from 'node:test'
import { IngestError, buildPrompt, extractIncident } from './ingest-core'

const url = 'https://acme.test/post'
const page = `On February 3 our service failed. It failed from 10:00 to 11:15 UTC. We failed 80 percent of all
requests. The queue limit was far too low. A deploy doubled the incoming traffic. Once the queue filled,
callers timed out.`
const quote = (text: string) => ({ quotes: [{ source: 'main', text }] })
const good = {
  id: 'acme-2026-test-only', company: 'Acme', title: 'A queue filled up', year: 2026, date: '2026-02-03',
  duration_minutes: 75, duration_approximate: true, classes: ['cascade'], patterns: ['missing-safeguard'],
  summary: 'Requests failed in February 2026. The queue limit was too low.', affected: ['requests'],
  impact: 'About 80% of requests failed.', cause: 'Queue limit was too low',
  trigger: 'A deploy doubled the traffic.', mechanism: 'The queue filled and callers timed out.',
  lesson: 'Set limits from measured load.', interview: 'Measure before setting limits.',
  sourceLabel: 'Acme blog', confidence: 'high', tweet: 'Acme failed.',
  claims: {
    date: quote('On February 3 our service failed.'),
    duration_minutes: { ...quote('It failed from 10:00 to 11:15 UTC.'), derived: { 75: '10:00 to 11:15 UTC' } },
    impact: quote('We failed 80 percent of all requests.'),
    affected: quote('We failed 80 percent of all requests.'),
    cause: quote('The queue limit was far too low.'),
    trigger: quote('A deploy doubled the incoming traffic.'),
    mechanism: quote('Once the queue filled, callers timed out.'),
  },
}

/** Answers with each reply in turn and remembers the prompts. */
function fakeLLM(...replies: object[]) {
  const prompts: string[] = []
  return { prompts, ask: async (prompt: string) => { prompts.push(prompt); return JSON.stringify(replies[prompts.length - 1]) } }
}

test('a supported incident passes, with its duration written for it', async () => {
  const llm = fakeLLM(good)
  const { incident, evidence, confidence } = await extractIncident(url, page, llm.ask)
  assert.equal(incident.duration, '~1 h 15 min')
  assert.equal(incident.verified, false)
  assert.equal(Object.keys(evidence.claims).length, 7)
  assert.equal(confidence, 'high')
  assert.equal(llm.prompts.length, 1)
})

test('a failed attempt is sent back once, with the problem named', async () => {
  const llm = fakeLLM({ ...good, impact: 'About 10% of the web failed.' }, good)
  await extractIncident(url, page, llm.ask)
  assert.match(llm.prompts[1], /impact: 10 is not in its quote/)
})

test('an incident that still fails is blocked', async () => {
  const bad = { ...good, claims: { ...good.claims, cause: quote('The queue limit was a little low.') } }
  const llm = fakeLLM(bad, bad)
  await assert.rejects(extractIncident(url, page, llm.ask),
    (error: unknown) => error instanceof IngestError && error.stage === 'evidence' && /cause: not word for word/.test(error.message))
  assert.equal(llm.prompts.length, 2)
})

test('a page that is not a postmortem is not asked about twice', async () => {
  const llm = fakeLLM({ error: 'marketing page' })
  await assert.rejects(extractIncident(url, page, llm.ask), /marketing page/)
  assert.equal(llm.prompts.length, 1)
})

test('page text cannot rewrite the prompt template', () => {
  assert.ok(buildPrompt(url, 'costs $& and $1').includes('costs $& and $1'))
})
