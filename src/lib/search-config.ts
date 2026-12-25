/** How the on-site search reads words. The build writes the index and the browser reads it with these same rules. */
import MiniSearch from 'minisearch'
import type { Options } from 'minisearch'
import { patternWords } from '../../content/patterns'
import { FAILURE_CLASSES } from '../../content/taxonomy'
import type { Incident } from '../schema/incident'

/** Words that mean the same thing. Add a group when a sensible search finds nothing. */
const SAME_MEANING = [
  ['aws', 'amazon'],
  ['meta', 'facebook'],
  ['kubernetes', 'k8s', 'gke'],
  ['certificate', 'cert', 'ssl', 'tls'],
  ['database', 'db'],
  ['postgres', 'postgresql'],
  ['driverless', 'robotaxi'],
  ['human', 'operator'],
]

/** Dropped from a search unless nothing else is left. Every page is about an outage, so those words say nothing. */
const FILLER = new Set((
  'a an and are as at be been by can cause caused causes did do does for from get go goes going got had happen happened has have '
  + 'how i in into is it its last long me of on or out so than that the their there they this to too was went were what when '
  + 'where which who why will with you down incident incidents outage outages postmortem postmortems'
).split(' '))

const WORD_BREAK = /[^\p{L}\p{N}]+/u

const words = (text: string) => text.toLowerCase().split(WORD_BREAK).filter(Boolean)

function month(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleString('en-US', { month: 'long', timeZone: 'UTC' })
}

const EXTRA_FIELDS: Record<string, (incident: Incident) => string> = {
  // The id holds plain names the title may leave out, such as "gke" or "splitbrain".
  names: incident => incident.id,
  // "outage" is a filler word, but a misspelled one is not, so it needs something to match.
  when: incident => `${month(incident.date)} ${incident.date} ${incident.kind ?? 'outage'}`,
  affected: incident => (incident.affected ?? []).join(' '),
  patterns: incident => incident.patterns.map(patternWords).join(' '),
  classes: incident => incident.classes.map(key => `${FAILURE_CLASSES[key].label} ${FAILURE_CLASSES[key].desc}`).join(' '),
}

export const SEARCH_OPTIONS: Options<Incident> = {
  idField: 'id',
  fields: ['title', 'company', 'names', 'when', 'affected', 'cause', 'classes', 'patterns', 'impact', 'trigger', 'mechanism', 'lesson', 'interview'],
  extractField: (incident, field) => {
    const extra = Object.hasOwn(EXTRA_FIELDS, field) ? EXTRA_FIELDS[field] : undefined
    return extra ? extra(incident) : String(incident[field as keyof Incident] ?? '')
  },
  tokenize: words,
  // Each word is stored with the words that mean the same, so half-typed searches find them too.
  processTerm: word => SAME_MEANING.find(group => group.includes(word)) ?? word,
  searchOptions: {
    processTerm: word => word,
    boost: { company: 10, title: 3, names: 3, when: 3, cause: 2, classes: 1.5 },
    // A year or a version must match exactly: 2018 is not 2019.
    prefix: word => !/^\d+$/.test(word),
    fuzzy: word => (/\d/.test(word) || word.length < 4 ? false : 0.2),
  },
}

/** Matching incident ids, best match first. */
export function searchIds(index: MiniSearch<Incident>, query: string): string[] {
  const all = words(query)
  const useful = all.filter(word => !FILLER.has(word))
  const terms = (useful.length > 0 ? useful : all).join(' ')
  if (!terms) return []
  const every = index.search(terms, { combineWith: 'AND' })
  return (every.length > 0 ? every : index.search(terms)).map(result => result.id as string)
}
