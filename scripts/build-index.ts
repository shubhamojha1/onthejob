/**
 * Prebuild step: content/incidents/*.md → src/generated/ + public/data/
 * Run via `npm run prebuild` (also wired to predev and prebuild lifecycle hooks).
 * Fails the build on any schema validation error.
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import MiniSearch from 'minisearch'
import { CASES } from '../content/cases.js'
import { FAILURE_CLASSES, FAILURE_CLASS_KEYS } from '../content/taxonomy.js'
import { TOPICS } from '../content/topics.js'
import { learningIndex, learningProblems } from '../src/lib/learning.js'
import { SITE_URL as SITE } from '../src/lib/site.js'
import { SEARCH_OPTIONS } from '../src/lib/search-config.js'
import { caseUrl, classUrl, incidentUrl, searchLine, topicUrl } from '../src/lib/seo.js'
import { buildRssFeed } from '../src/lib/rss.js'
import { readEvidence, readIncidentCorpus } from './lib/incidents.js'
import type { Incident, InterviewIndexEntry } from '../src/schema/incident.js'
import type { IncidentRow } from '../src/lib/table.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const INCIDENTS_DIR = join(ROOT, 'content', 'incidents')
const GENERATED_DIR = join(ROOT, 'src', 'generated')
const PUBLIC_DATA_DIR = join(ROOT, 'public', 'data')

mkdirSync(GENERATED_DIR, { recursive: true })
mkdirSync(PUBLIC_DATA_DIR, { recursive: true })

const { incidents, errors } = readIncidentCorpus(INCIDENTS_DIR)

if (errors.length > 0) {
  console.error('\nSchema validation failed:\n')
  errors.forEach(e => console.error(e))
  process.exit(1)
}

const problems = learningProblems(TOPICS, CASES, incidents.map(incident => incident.id))
if (problems.length > 0) {
  console.error(`\nTopics and cases:\n${problems.join('\n')}`)
  process.exit(1)
}

// Sort newest first, then alphabetically by company
incidents.sort((a, b) => b.year - a.year || a.company.localeCompare(b.company))

const checkedIncidents = incidents.map(incident => ({ ...incident, checked: readEvidence(incident.id).checked.main }))

// Full data, plus the day the evidence was checked — used by SSG loaders at build time, never shipped to browser
writeFileSync(
  join(GENERATED_DIR, 'incidents-all.json'),
  JSON.stringify(checkedIncidents, null, 2),
)

// Table — home, class pages and getStaticPaths. Routes load it on every page, so keep detail text out.
const tableRows: IncidentRow[] = incidents.map(incident => ({
  id: incident.id,
  title: incident.title,
  company: incident.company,
  date: incident.date,
  year: incident.year,
  duration: incident.duration,
  duration_minutes: incident.duration_minutes,
  classes: incident.classes,
  patterns: incident.patterns,
  cause: incident.cause,
  trigger: incident.trigger,
}))
writeFileSync(
  join(GENERATED_DIR, 'incidents-table.json'),
  JSON.stringify(tableRows, null, 2),
)

// Interview guide — only the fields needed by /interview.
const interviewEntries: InterviewIndexEntry[] = incidents.map(incident => ({
  id: incident.id,
  company: incident.company,
  year: incident.year,
  date: incident.date,
  title: incident.title,
  classes: incident.classes,
  patterns: incident.patterns,
  lesson: incident.lesson,
  mechanism: incident.mechanism,
  interview: incident.interview,
}))
writeFileSync(
  join(GENERATED_DIR, 'interview-index.json'),
  JSON.stringify(interviewEntries, null, 2),
)

// Topics and practice cases, without the answers — for lists, links and getStaticPaths.
writeFileSync(
  join(GENERATED_DIR, 'learning-index.json'),
  JSON.stringify(learningIndex(TOPICS, CASES), null, 2),
)

// Public copy — served statically, usable for future client-side fetching
writeFileSync(
  join(PUBLIC_DATA_DIR, 'incidents-index.json'),
  JSON.stringify(incidents, null, 2),
)

// Pre-built MiniSearch index for instant client-side search
const ms = new MiniSearch<Incident>(SEARCH_OPTIONS)

ms.addAll(incidents)

writeFileSync(
  join(PUBLIC_DATA_DIR, 'search-index.json'),
  JSON.stringify(ms.toJSON()),
)

// Sitemap. Each date is the last time the page's evidence was checked
// or its text changed, never the build date.
const newest = (list: { checked: string }[]) => list.map(i => i.checked).sort().at(-1)!
const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  [
    [`${SITE}/`, newest(checkedIncidents)],
    [`${SITE}/interview`, newest(checkedIncidents)],
    ...TOPICS.map(topic => [topicUrl(topic.key), topic.updated]),
    ...CASES.map(entry => [caseUrl(entry.key), entry.updated]),
    ...FAILURE_CLASS_KEYS.map(key => [classUrl(key), newest(checkedIncidents.filter(i => i.classes.includes(key)))]),
    ...checkedIncidents.map(i => [incidentUrl(i.id), i.checked]),
  ]
    .map(([url, date]) => `  <url><loc>${url}</loc><lastmod>${date}</lastmod></url>`)
    .join('\n') +
  '\n</urlset>\n'
writeFileSync(join(ROOT, 'public', 'sitemap.xml'), sitemap)

// A plain list for AI tools that look for one: https://llmstxt.org
writeFileSync(join(ROOT, 'public', 'llms.txt'), `# Systems Failed

> An archive of ${incidents.length} real engineering incidents. Each page gives the cause, timeline and lessons, checked against the source it links to, usually the company's own postmortem.

## Learn
${TOPICS.map(topic => `- [${topic.label}](${topicUrl(topic.key)}): ${topic.question} ${topic.desc}`).join('\n')}

## Practice cases
${CASES.map(entry => `- [${entry.question}](${caseUrl(entry.key)}): ${entry.scene}`).join('\n')}

## Failure classes
${FAILURE_CLASS_KEYS.map(key => `- [${FAILURE_CLASSES[key].label}](${classUrl(key)}): ${FAILURE_CLASSES[key].desc}`).join('\n')}

## Incidents
${incidents.map(i => `- [${searchLine(i)}: ${i.title}](${incidentUrl(i.id)}): ${i.impact}`).join('\n')}
`)

// RSS — newest additions to the archive, not newest incidents in the world.
writeFileSync(join(ROOT, 'public', 'feed.xml'), buildRssFeed(incidents, SITE))

console.log(`\n✓ Built index: ${incidents.length} incidents`)
console.log(`  → src/generated/incidents-all.json`)
console.log(`  → src/generated/incidents-table.json`)
console.log(`  → src/generated/interview-index.json`)
console.log(`  → src/generated/learning-index.json`)
console.log(`  → public/data/incidents-index.json`)
console.log(`  → public/data/search-index.json`)
console.log(`  → public/sitemap.xml`)
console.log(`  → public/llms.txt`)
console.log(`  → public/feed.xml`)
