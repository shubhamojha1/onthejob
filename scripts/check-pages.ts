/** Checks the built HTML against specs/search-visibility.md. Run after a build. */
import { existsSync, readFileSync } from 'node:fs'
import { SITE_URL } from '../src/lib/site.js'

const sitemap = readFileSync('dist/sitemap.xml', 'utf-8')
const entries = [...sitemap.matchAll(/<url><loc>([^<]+)<\/loc><lastmod>(\d{4}-\d\d-\d\d)<\/lastmod><\/url>/g)].map(match => match[1])
const problems: string[] = []
const titles = new Map<string, string>()

if (entries.length !== sitemap.split('<url>').length - 1) problems.push('sitemap.xml: an entry has no date')

for (const url of entries) {
  const path = url.slice(SITE_URL.length)
  const file = path === '/' ? 'dist/index.html' : `dist${path}.html`
  if (!existsSync(file)) { problems.push(`${path}: in the sitemap but not built`); continue }
  const html = readFileSync(file, 'utf-8')

  const title = html.match(/<title[^>]*>([^<]+)<\/title>/)?.[1]
  if (!title) problems.push(`${path}: no title`)
  else if (titles.has(title)) problems.push(`${path}: same title as ${titles.get(title)}`)
  else titles.set(title, path)

  if (!/<meta[^>]*name="description"[^>]*content="[^"]+"/.test(html)) problems.push(`${path}: no description`)
  if (html.split('<h1').length !== 2) problems.push(`${path}: needs exactly one h1`)
  if (/<meta[^>]*noindex/.test(html)) problems.push(`${path}: hidden from search`)

  const canonicals = [...html.matchAll(/<link[^>]*rel="canonical"[^>]*>/g)].map(match => match[0].match(/href="([^"]*)"/)?.[1])
  if (canonicals.length !== 1 || canonicals[0] !== url) problems.push(`${path}: canonical is ${canonicals.join(', ') || 'missing'}`)

  const data = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>(.*?)<\/script>/gs)]
  if (data.length !== 1) problems.push(`${path}: needs exactly one block of structured data`)
  for (const [, text] of data) {
    try { JSON.parse(text) } catch { problems.push(`${path}: structured data does not parse`) }
  }
}

const rows = JSON.parse(readFileSync('src/generated/incidents-table.json', 'utf-8')) as { id: string }[]
const llms = readFileSync('dist/llms.txt', 'utf-8')
for (const { id } of rows) {
  if (!entries.includes(`${SITE_URL}/incident/${id}`)) problems.push(`${id}: not in the sitemap`)
  if (!llms.includes(`${SITE_URL}/incident/${id})`)) problems.push(`${id}: not in llms.txt`)
}

if (problems.length > 0) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log(`${entries.length} pages ready for search engines`)
