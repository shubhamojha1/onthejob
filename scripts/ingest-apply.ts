#!/usr/bin/env tsx
/**
 * Step 2 of manual extraction: checks the JSON against its source, then writes
 * the incident with its evidence and opens a draft PR. Writes nothing on failure.
 *
 *   npm run ingest-apply -- <json file>
 *   npm run ingest-apply -- <json file> --main saved.html    for a source that blocks downloads
 */
import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import {
  checkExtraction, checkGhCli, createDraftPr, extractText, fetchPageText, markQueueDone, parseExtraction,
  saveToArchive, writeIncidentFile,
} from './ingest-core.js'

const { values, positionals: [file] } = parseArgs({ allowPositionals: true, options: { main: { type: 'string' } } })
if (!file) {
  console.error('Usage: npm run ingest-apply -- <json file> [--main file]')
  process.exit(1)
}

try {
  const extracted = parseExtraction(readFileSync(file, 'utf-8'))
  const url = String(extracted.source ?? '')
  const sourceText = values.main ? extractText(readFileSync(values.main, 'utf-8')) : await fetchPageText(url)
  const { incident, evidence, confidence, tweet } = checkExtraction(extracted, url, sourceText)
  console.log(`${incident.id}: evidence and format checks passed`)

  const path = writeIncidentFile(incident, evidence, await saveToArchive(url))
  console.log(`Wrote ${path} and its evidence file`)
  markQueueDone(url)

  if (checkGhCli()) console.log(`Draft PR: ${createDraftPr(incident, evidence, confidence, url, undefined, tweet)}`)
  else console.log('The gh CLI is not installed. Commit both files and open a pull request by hand.')
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
}
