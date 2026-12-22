#!/usr/bin/env tsx
/**
 * Step 1 of manual extraction: fills the extraction prompt from a postmortem.
 *
 *   npm run ingest-prep -- <url>
 *   npm run ingest-prep -- <url> --main saved.html    for a source that blocks downloads
 *
 * Next: have Claude Code answer content/queue/.pending-extract.md, save the JSON,
 * and run `npm run ingest-apply`.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { ROOT, buildPrompt, extractText, fetchPageText, loadExistingSourceUrls } from './ingest-core.js'

const { values, positionals: [url] } = parseArgs({ allowPositionals: true, options: { main: { type: 'string' } } })
if (!url) {
  console.error('Usage: npm run ingest-prep -- <url> [--main file]')
  process.exit(1)
}
if (loadExistingSourceUrls().has(url)) {
  console.error('Already in content/incidents/, skipping.')
  process.exit(0)
}

const pageText = values.main ? extractText(readFileSync(values.main, 'utf-8')) : await fetchPageText(url)
writeFileSync(resolve(ROOT, 'content/queue/.pending-extract.md'), buildPrompt(url, pageText))
console.log(`${pageText.length} characters read. Prompt saved to content/queue/.pending-extract.md`)
console.log('Next: save the JSON answer, then run: npm run ingest-apply -- <json file>')
