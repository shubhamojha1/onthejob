import assert from 'node:assert/strict'
import test from 'node:test'
import type { Incident } from '../src/schema/incident'
import { checkEvidence, checkFormat, checkQuotes, figures, formatDuration, names } from './lib/evidence'
import type { Evidence } from './lib/evidence'

const incident = {
  id: 'acme-2026-x', company: 'Acme', title: 'A queue filled up', year: 2026, date: '2026-02-03',
  duration: '1 h 15 min', duration_minutes: 75, classes: ['cascade'], patterns: ['missing-safeguard'],
  summary: 'Acme failed about 80% of requests in February 2026. A deploy had doubled the traffic.',
  affected: ['Checkout'], fix: 'Acme undid the deploy.',
  impact: 'About 80% of requests failed.', cause: 'Queue limit was too low',
  trigger: 'A deploy doubled the traffic.', mechanism: 'The queue filled and callers timed out.',
  lesson: 'Set limits from measured load.', interview: 'Measure before setting limits.',
  source: 'https://acme.test/post', sourceLabel: 'Acme blog', date_added: '2026-02-04', verified: false,
} as unknown as Incident

const quote = (text: string) => ({ quotes: [{ source: 'main' as const, text }] })
const evidence: Evidence = {
  checked: { main: '2026-02-05' },
  claims: {
    date: quote('On February 3 our service failed.'),
    duration_minutes: { ...quote('It failed from 10:00 to 11:15 UTC.'), derived: { 75: '10:00 to 11:15 UTC' } },
    impact: quote('We failed 80 percent of all requests.'),
    cause: quote('The queue limit was far too low.'),
    affected: quote('Customers could not use Checkout at all.'),
    fix: quote('We rolled back the deploy and traffic recovered.'),
    trigger: quote('A deploy doubled the incoming traffic.'),
    mechanism: quote('Once the queue filled, callers timed out.'),
  },
}
const withClaim = (key: string, claim: Evidence['claims'][string]): Evidence =>
  ({ ...evidence, claims: { ...evidence.claims, [key]: claim } })

test('a fully quoted incident passes', () => {
  assert.deepEqual(checkEvidence(incident, evidence), [])
  assert.deepEqual(checkFormat(incident), [])
})

test('figures and names missing from the quote are reported', () => {
  const problems = checkEvidence({ ...incident, impact: 'About 10% of the web failed, including Shopify and EC2.' }, evidence)
  assert.deepEqual(problems, [
    'impact: 10 is not in its quote', 'impact: "Shopify" is not in its quote', 'impact: "EC2" is not in its quote'])
})

test('a value without a quote, and a quote without a value, are both reported', () => {
  const { cause: _, ...rest } = evidence.claims
  assert.deepEqual(checkEvidence(incident, { ...evidence, claims: rest }), ['cause: no quote'])
  assert.deepEqual(checkEvidence(incident, withClaim('detection', quote('An alert fired at once.'))),
    ['detection: has evidence but no value in the incident'])
})

test('converted times need an explanation, and whole days need their date quoted', () => {
  const timed = { ...incident, timeline: [{ at: '2026-02-03 18:00', event: 'It failed.' }] }
  const text = 'At 10:00 AM PST everything stopped.'
  assert.deepEqual(checkEvidence(timed, withClaim('timeline.0', quote(text))), ['timeline.0: 18:00 is not in its quote'])
  assert.deepEqual(checkEvidence(timed, withClaim('timeline.0', { ...quote(text), derived: { '18:00': '10:00 PST + 8 h' } })), [])
  const wholeDay = { ...incident, timeline: [{ at: '2026-02-01', event: 'The deploy began.' }] }
  assert.deepEqual(checkEvidence(wholeDay, withClaim('timeline.0', quote('The deploy began that week.'))),
    ['timeline.0: the date 2026-02-01 is not in its quote'])
})

test('a second source must be listed and from an approved publisher', () => {
  const second = withClaim('cause', { quotes: [{ source: 'second', text: 'The queue limit was far too low.' }] })
  assert.match(checkEvidence(incident, second).join(), /does not list/)
  const listed = (url: string) => ({ ...incident, second_source: { url, label: 'Other', note: 'Measurements' } })
  const checked = { ...second, checked: { main: '2026-02-05', second: '2026-02-05' } }
  assert.match(checkEvidence(listed('https://news.test/a'), checked).join(), /news\.test is not an approved publisher/)
  for (const url of ['https://gist.github.com/someone/1', 'https://gist.github.com/cwebberOps/../someone/1', 'https://blog.cloudflare.com.evil.test/a']) {
    assert.match(checkEvidence(listed(url), checked).join(), /not an approved publisher/)
  }
  assert.deepEqual(checkEvidence(listed('https://blog.cloudflare.com/a'), checked), [])
})

test('quotes must be word for word, ignoring only punctuation and layout', () => {
  const page = Object.values(evidence.claims).map(claim => claim.quotes[0].text).join('\n')
  assert.deepEqual(checkQuotes(evidence, { main: page }), [])
  assert.equal(checkQuotes(evidence, { main: page.replace('far too low', 'too low') }).length, 1)
})

test('figures and names are read the same way however they are written', () => {
  assert.deepEqual([...figures('At 09:05, 1,200 servers and 80 thousand builds in us-east-1')], ['9:05', '1200', '80000'])
  assert.deepEqual([...figures('Fifty million players, nineteen sites')], ['50000000', '19'])
  assert.deepEqual([...names('The WAF broke. Engineers told Discord.')], ['WAF', 'Discord'])
})

test('durations have one form', () => {
  assert.deepEqual([27, 60, 168, 1451, 4380, 20160].map(formatDuration),
    ['27 min', '1 h', '2 h 48 min', '24 h 11 min', '73 h', '14 days'])
  assert.deepEqual(checkFormat({ ...incident, duration: '~1 h 15 min' }), [])
  assert.match(checkFormat({ ...incident, duration: '75 minutes' })[0], /should be "1 h 15 min"/)
  assert.match(checkFormat({ ...incident, duration: 'hours', duration_minutes: undefined })[0], /should be "Not stated"/)
})

test('length, sentence and phrase rules name the field', () => {
  const problems = checkFormat({
    ...incident, title: 'x'.repeat(61), impact: 'One. Two. Three.', cause: 'Queue was full.',
    lesson: 'Ironically, it was a safeguard.', contributing_factors: ['One thing. Another thing.'],
  })
  assert.deepEqual(problems.map(problem => problem.split(':')[0]), ['title', 'impact', 'cause', 'contributing_factors.0', 'lesson'])
})

test('a summary may only use numbers and names the page already proves', () => {
  assert.deepEqual(
    checkEvidence({ ...incident, summary: 'Acme failed 90% of requests in March 2026. Shopify was down too.' }, evidence),
    ['summary: "90" is not in any quote on the page', 'summary: "March" is not in any quote on the page'])
  assert.deepEqual(checkFormat({ ...incident, summary: 'One sentence.' }), ['summary: needs two or three sentences'])
})

test('every affected product needs its name in the quote, including the first', () => {
  assert.deepEqual(checkEvidence({ ...incident, affected: ['Payments', 'Checkout'] }, evidence),
    ['affected: "Payments" is not in its quote'])
})
