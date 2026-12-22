#!/usr/bin/env tsx
/**
 * Confirms an incident's quotes against its live sources, then records the date.
 *
 *   npm run evidence -- <id>
 *   npm run evidence -- <id> --main saved.txt      for a source that blocks downloads
 *   npm run evidence -- <id> --second saved.html
 *
 * Uses the network, but no API tokens. Rules: specs/content-pipeline.md.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { extractText, fetchPageText } from './ingest-core.js'
import { checkEvidence, checkFormat, checkQuotes } from './lib/evidence.js'
import { evidencePath, loadIncidentCorpus, readEvidence } from './lib/incidents.js'

const { values, positionals: [id] } = parseArgs({
  allowPositionals: true,
  options: { main: { type: 'string' }, second: { type: 'string' } },
})

function stop(message: string): never {
  console.error(message)
  process.exit(1)
}

if (!id) stop('Usage: npm run evidence -- <incident id> [--main file] [--second file]')
const incident = loadIncidentCorpus().find(candidate => candidate.id === id) ?? stop(`No incident "${id}"`)
if (!existsSync(evidencePath(id))) stop(`No evidence file at ${evidencePath(id)}`)
const evidence = readEvidence(id)

const read = (url: string, file?: string) =>
  file ? Promise.resolve(extractText(readFileSync(file, 'utf-8'))) : fetchPageText(url)
const [main, second] = await Promise.all([
  read(incident.source, values.main),
  incident.second_source && read(incident.second_source.url, values.second),
])

const today = new Date().toISOString().slice(0, 10)
const checked = { main: today, ...(second && { second: today }) }
const problems = [
  ...checkQuotes(evidence, { main, second }),
  ...checkEvidence(incident, { ...evidence, checked }),
  ...checkFormat(incident),
]
if (problems.length > 0) stop(`${id}: ${problems.length} problem(s)\n  ${problems.join('\n  ')}`)

writeFileSync(evidencePath(id), JSON.stringify({ ...evidence, checked }, null, 2) + '\n')
const quotes = Object.values(evidence.claims).flatMap(claim => claim.quotes).length
console.log(`${id}: all ${quotes} quotes confirmed`)
