/**
 * Evidence and format checks, shared by `npm run validate`, `npm run evidence`
 * and ingest. Rules: specs/content-pipeline.md. Every function returns a list
 * of problems in plain words; an empty list means it passed.
 */
import { z } from 'zod'
import type { Incident } from '../../src/schema/incident.js'
import { dateVariants, normalize, skeleton } from '../grounding.js'

/**
 * Publishers accepted as a second source. Adding one needs the user's approval.
 * Where anyone can publish, name the author's own path and not the whole site.
 */
const SECOND_SOURCES = [
  'https://blog.cloudflare.com/',
  'https://signalvnoise.com/posts/', // Basecamp's own blog
  'https://web.archive.org/web/20191224171106/https://m.signalvnoise.com/', // the same blog, archived
  'https://blog.google/',
  'https://gist.github.com/cwebberOps/', // the Chef engineer who wrote Chef's 2014 postmortem
]

const BANNED_PHRASES = ['gut-punch', 'ironically', 'landmine']

const Claim = z.object({
  quotes: z.array(z.object({ source: z.enum(['main', 'second']), text: z.string().min(1) }).strict()).min(1),
  /** Numbers, times or names the quotes do not contain, each with how we got it. */
  derived: z.record(z.string().min(1)).optional(),
}).strict()

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)

export const EvidenceSchema = z.object({
  /** When each source's quotes were last confirmed word for word. */
  checked: z.object({ main: day, second: day.optional() }).strict(),
  /** Keys: a field name, or `timeline.0` and `contributing_factors.0`. */
  claims: z.record(Claim),
}).strict()

export type Evidence = z.infer<typeof EvidenceSchema>

// ── What an incident claims ───────────────────────────────────────────────────

/** Every value that needs a quote, by evidence key. */
export function claimsOf(incident: Incident): Map<string, string> {
  const claims = new Map<string, string>()
  for (const field of ['date', 'duration_minutes', 'impact', 'cause', 'trigger', 'mechanism', 'fix', 'detection'] as const) {
    if (incident[field] !== undefined) claims.set(field, String(incident[field]))
  }
  if (incident.affected) claims.set('affected', incident.affected.join('; '))
  incident.timeline?.forEach((entry, index) => claims.set(`timeline.${index}`, `${entry.at} ${entry.event}`))
  incident.contributing_factors?.forEach((factor, index) => claims.set(`contributing_factors.${index}`, factor))
  return claims
}

// ── Numbers and names ─────────────────────────────────────────────────────────

const WORDS = ['two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty']
const NUMBER_WORDS: Record<string, number> = {
  ...Object.fromEntries(WORDS.map((word, index) => [word, index + 2])),
  thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
}
const MULTIPLIERS: Record<string, number> = { thousand: 1e3, million: 1e6, billion: 1e9 }

/** Clock times and numbers, written one way: "09:05" is "9:05" and "80 thousand" is "80000". */
export function figures(text: string): Set<string> {
  const found = new Set<string>()
  const words = normalize(text)
    .replace(/(\d),(?=\d{3})/g, '$1')
    .replace(new RegExp(`\\b(${Object.keys(NUMBER_WORDS).join('|')})\\b`, 'g'), word => String(NUMBER_WORDS[word]))
    .replace(/\b0?(\d{1,2}:\d{2})/g, (_, time: string) => { found.add(time); return ' ' })
  // Digits inside a name, as in us-east-1 or EC2, are names and not figures.
  for (const [, digits, unit] of words.matchAll(/(?<![\w.]|[a-z]-)(\d+(?:\.\d+)?)(?:\s*(thousand|million|billion))?/g)) {
    found.add(String(Number(digits) * (unit ? MULTIPLIERS[unit] : 1)))
  }
  return found
}

/** Capitalised words that do not open a sentence, and anything like DNS or EC2. */
export function names(text: string): Set<string> {
  const found = new Set<string>()
  for (const sentence of text.split(/(?<=[.!?:;])\s+/)) {
    sentence.split(/[^\p{L}\p{N}]+/u).filter(Boolean).forEach((word, index) => {
      if (/^\p{Lu}.*[\p{Lu}\p{N}]/u.test(word) || (index > 0 && /^\p{Lu}\p{L}/u.test(word))) found.add(word)
    })
  }
  return found
}

/** Every word with a capital letter, wherever it stands. For lists, where any word may open an item. */
function capitalised(text: string): string[] {
  return text.split(/[^\p{L}\p{N}]+/u).filter(word => /\p{Lu}/u.test(word))
}

function sentences(text: string): number {
  return text.trim().split(/(?<=[.!?])\s+(?=[\p{Lu}\p{N}"'“])/u).length
}

// ── Offline: the incident against its quotes ──────────────────────────────────

export function checkEvidence(incident: Incident, evidence: Evidence): string[] {
  const problems: string[] = []
  const claims = claimsOf(incident)

  if (incident.second_source) {
    const { host, href } = new URL(incident.second_source.url) // href has any ".." resolved
    if (!SECOND_SOURCES.some(prefix => href.startsWith(prefix))) problems.push(`second_source: ${host} is not an approved publisher`)
    if (!evidence.checked.second) problems.push('second_source: its quotes have no checked date')
  }
  for (const key of Object.keys(evidence.claims)) {
    if (!claims.has(key)) problems.push(`${key}: has evidence but no value in the incident`)
  }

  for (const [key, value] of claims) {
    const claim = evidence.claims[key]
    if (!claim) { problems.push(`${key}: no quote`); continue }

    for (const quote of claim.quotes) {
      if (quote.source === 'second' && !incident.second_source) problems.push(`${key}: quotes a second source the incident does not list`)
      if (sentences(quote.text) > 2) problems.push(`${key}: a quote is longer than two sentences`)
      if (skeleton(quote.text).split(' ').length < 4) problems.push(`${key}: "${quote.text}" is too short to prove anything`)
    }

    const quoted = claim.quotes.map(quote => quote.text).join(' ')
    const derived = Object.keys(claim.derived ?? {})
    const [, date, rest] = value.match(/^(\d{4}-\d{2}-\d{2})\b(.*)$/s) ?? [undefined, undefined, value]
    // Timed entries rarely repeat the date in their own sentence, so only whole days need it quoted.
    if (date && !/^ \d{2}:\d{2}/.test(rest)) {
      const text = normalize(quoted)
      if (!derived.includes(date) && !dateVariants(date).some(variant => text.includes(variant))) {
        problems.push(`${key}: the date ${date} is not in its quote`)
      }
    }

    const knownFigures = new Set([...figures(quoted), ...derived.flatMap(item => [...figures(item)])])
    for (const figure of figures(rest)) {
      if (!knownFigures.has(figure)) problems.push(`${key}: ${figure} is not in its quote`)
    }
    const labels = [incident.company, incident.sourceLabel, incident.second_source?.label ?? '']
    const knownNames = new Set(skeleton([quoted, ...derived, ...labels].join(' ')).split(' '))
    const found = key === 'affected' ? capitalised(rest) : names(rest.replace(/^ \d{2}:\d{2} /, ''))
    for (const name of found) {
      if (!skeleton(name).split(' ').every(part => knownNames.has(part))) problems.push(`${key}: "${name}" is not in its quote`)
    }
  }
  return [...problems, ...checkSummary(incident, evidence)]
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December']

/** A summary only restates the page, so its numbers and names must already be proven by another field. */
function checkSummary(incident: Incident, evidence: Evidence): string[] {
  if (!incident.summary) return []
  const proven = [
    ...Object.values(evidence.claims).flatMap(claim =>
      [...claim.quotes.map(quote => quote.text), ...Object.keys(claim.derived ?? {})]),
    incident.company, incident.sourceLabel, incident.duration,
    `${MONTHS[Number(incident.date.slice(5, 7)) - 1]} ${incident.date.slice(0, 4)}`,
  ]
  const knownFigures = new Set(proven.flatMap(text => [...figures(text)]))
  const knownNames = new Set(skeleton(proven.join(' ')).split(' '))
  return [
    ...[...figures(incident.summary)].filter(figure => !knownFigures.has(figure)),
    ...[...names(incident.summary)].filter(name => !skeleton(name).split(' ').every(part => knownNames.has(part))),
  ].map(item => `summary: "${item}" is not in any quote on the page`)
}

// ── Online: the quotes against the sources ────────────────────────────────────

export function checkQuotes(evidence: Evidence, sources: { main: string; second?: string }): string[] {
  const texts = { main: skeleton(sources.main), second: skeleton(sources.second ?? '') }
  return Object.entries(evidence.claims).flatMap(([key, claim]) => claim.quotes
    .filter(quote => !texts[quote.source].includes(skeleton(quote.text)))
    .map(quote => `${key}: not word for word in the ${quote.source} source: "${quote.text}"`))
}

// ── Format ────────────────────────────────────────────────────────────────────

/** The one way a duration is written. Hours up to 100, then days. */
export function formatDuration(minutes: number): string {
  const wholeHours = Math.round(minutes / 60)
  const [days, hours, rest] = minutes >= 100 * 60
    ? [Math.floor(wholeHours / 24), wholeHours % 24, 0]
    : [0, Math.floor(minutes / 60), minutes % 60]
  return [days && `${days} days`, hours && `${hours} h`, rest && `${rest} min`].filter(Boolean).join(' ')
}

const LIMITS = {
  title: 60, impact: 200, trigger: 200, mechanism: 400, lesson: 250, interview: 200, detection: 250,
  summary: 350, fix: 300,
} as const
const FACTOR_LIMIT = 120

export function checkFormat(incident: Incident): string[] {
  const problems: string[] = []
  const texts = new Map<string, string>()

  for (const [field, limit] of Object.entries(LIMITS) as [keyof typeof LIMITS, number][]) {
    const value = incident[field]
    if (value === undefined) continue
    texts.set(field, value)
    if (value.length > limit) problems.push(`${field}: ${value.length} characters, limit ${limit}`)
  }
  if (sentences(incident.impact) > 2) problems.push('impact: more than two sentences')

  if (incident.affected === undefined) problems.push('affected: missing')
  if (incident.summary === undefined) problems.push('summary: missing')
  else if (![2, 3].includes(sentences(incident.summary))) problems.push('summary: needs two or three sentences')

  if (incident.cause === undefined) problems.push('cause: missing')
  else {
    texts.set('cause', incident.cause) // its length is in the schema
    if (incident.cause.endsWith('.')) problems.push('cause: remove the final full stop')
  }

  const minutes = incident.duration_minutes
  const wanted = minutes === undefined ? 'Not stated' : formatDuration(minutes)
  if (incident.duration !== wanted && !(minutes !== undefined && incident.duration === `~${wanted}`)) {
    problems.push(`duration: "${incident.duration}" should be "${wanted}"${minutes === undefined ? '' : ', with "~" if approximate'}`)
  }

  incident.timeline?.forEach((entry, index) => {
    texts.set(`timeline.${index}`, entry.event)
    if (sentences(entry.event) > 2) problems.push(`timeline.${index}: more than two sentences`)
  })
  incident.contributing_factors?.forEach((factor, index) => {
    const key = `contributing_factors.${index}`
    texts.set(key, factor)
    if (factor.length > FACTOR_LIMIT) problems.push(`${key}: ${factor.length} characters, limit ${FACTOR_LIMIT}`)
    if (sentences(factor) > 1) problems.push(`${key}: more than one sentence`)
  })

  for (const [key, text] of texts) {
    for (const phrase of BANNED_PHRASES) {
      if (text.toLowerCase().includes(phrase)) problems.push(`${key}: avoid "${phrase}"`)
    }
  }
  return problems
}
