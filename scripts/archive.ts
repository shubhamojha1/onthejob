/**
 * Fills each empty archive_url with the copy the Internet Archive already holds.
 * Fails if any source is left without one, and says how to make a copy by hand.
 *
 * Run manually: npm run archive
 * Runs on merge to main (see .github/workflows/archive.yml).
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import matter from 'gray-matter'
import { DEFAULT_INCIDENTS_DIR } from './lib/incidents.js'
import { findArchivedCopy } from './lib/wayback.js'

const empty = readdirSync(DEFAULT_INCIDENTS_DIR)
  .filter(file => file.endsWith('.md'))
  .map(file => ({ file, data: matter(readFileSync(join(DEFAULT_INCIDENTS_DIR, file), 'utf-8')).data }))
  // A source that is itself an archived copy needs no second one.
  .filter(({ data }) => !data.archive_url && !data.source.startsWith('https://web.archive.org/'))
const left: string[] = []

for (const { file, data } of empty) {
  try {
    const copy = await findArchivedCopy(data.source)
    if (copy) {
      const path = join(DEFAULT_INCIDENTS_DIR, file)
      const before = readFileSync(path, 'utf-8')
      // One line only, so the rest of the file keeps its formatting.
      const after = before.replace(/^archive_url:.*$/m, () => `archive_url: ${JSON.stringify(copy)}`)
      if (after === before) throw new Error('the file has no archive_url line to fill')
      writeFileSync(path, after)
      console.log(`${file}: ${copy}`)
    } else {
      left.push(`${file}: no copy yet. Make one at https://web.archive.org/save/${data.source}`)
    }
  } catch (error) {
    left.push(`${file}: ${error instanceof Error ? error.message : error}`)
  }
  await new Promise(resolve => setTimeout(resolve, 1_000)) // be polite to archive.org
}

console.log(`${empty.length - left.length} filled, ${left.length} left without a copy`)
if (left.length > 0) {
  console.error(left.join('\n'))
  process.exit(1)
}
