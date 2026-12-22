#!/usr/bin/env tsx
/**
 * Step 2 of manual extraction: checks the JSON against its source, then writes
 * the incident with its evidence and opens a draft PR. Writes nothing on failure.
 *
 *   npm run ingest-apply -- <json file>
 *   npm run ingest-apply -- <json file> --main saved.html    for a source that blocks downloads
 */
import { existsSync, readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import {
  PENDING_URL_FILE, checkExtraction, checkGhCli, createDraftPr, extractText, fetchPageText, markQueueDone, parseExtraction,
  archivedCopyOrBlank, writeIncidentFile,
} from './ingest-core.js'

const { values, positionals: [file] } = parseArgs({ allowPositionals: true, options: { main: { type: 'string' } } })
if (!file) {
  console.error('Usage: npm run ingest-apply -- <json file> [--main file]')
  process.exit(1)
}

try {
  const extracted = parseExtraction(readFileSync(file, 'utf-8'))
  // The answer is model output shaped by a web page, so it must not choose the page it is checked against.
  if (!existsSync(PENDING_URL_FILE)) throw new Error('Run `npm run ingest-prep -- <url>` first')
  const url = readFileSync(PENDING_URL_FILE, 'utf-8').trim()
  if (extracted.source !== url) throw new Error(`The answer names ${extracted.source}, but ingest-prep read ${url}`)
  const sourceText = values.main ? extractText(readFileSync(values.main, 'utf-8')) : await fetchPageText(url)
  const { incident, evidence, confidence, tweet } = checkExtraction(extracted, url, sourceText)
  console.log(`${incident.id}: evidence and format checks passed`)

  const path = writeIncidentFile(incident, evidence, await archivedCopyOrBlank(url))
  console.log(`Wrote ${path} and its evidence file`)
  markQueueDone(url)

  if (checkGhCli()) console.log(`Draft PR: ${createDraftPr(incident, evidence, confidence, url, undefined, tweet)}`)
  else console.log('The gh CLI is not installed. Commit both files and open a pull request by hand.')
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
}
