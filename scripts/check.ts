/** The repo's single check: `npm run check`. Needs no network. */
import { spawn } from 'node:child_process'
import { existsSync, readFileSync, rmSync } from 'node:fs'

function run(script: string): Promise<boolean> {
  return new Promise(resolve => {
    const started = Date.now()
    // shell: npm is a .cmd file on Windows. Script names are fixed below.
    const child = spawn(`npm run ${script}`, { shell: true })
    let output = ''
    child.stdout.on('data', chunk => { output += chunk })
    child.stderr.on('data', chunk => { output += chunk })
    child.on('error', error => { output += String(error) })
    child.on('close', code => {
      const seconds = ((Date.now() - started) / 1000).toFixed(1)
      console.log(`${code === 0 ? 'ok  ' : 'FAIL'} ${script} (${seconds}s)`)
      if (code !== 0) console.error(output)
      resolve(code === 0)
    })
  })
}

function fail(): never {
  console.error('check failed')
  process.exit(1)
}

// prebuild writes src/generated/ and public/, which test and validate never read.
const sources = await Promise.all(['test', 'validate', 'prebuild'].map(run))
if (sources.includes(false)) fail()

// These two read what prebuild wrote. --ignore-scripts skips a second prebuild.
// Remove the old pages first so a stale one cannot pass.
rmSync('dist/index.html', { force: true })
rmSync('dist/404.html', { force: true })
const outputs = await Promise.all(['typecheck', 'build --ignore-scripts'].map(run))
if (outputs.includes(false)) fail()
for (const page of ['dist/index.html', 'dist/404.html']) {
  if (existsSync(page)) continue
  console.error(`build produced no ${page}`)
  fail()
}

const home = readFileSync('dist/index.html', 'utf-8')
const rows = JSON.parse(readFileSync('src/generated/incidents-table.json', 'utf-8')) as { id: string }[]
const missing = rows.filter(row => !home.includes(`href="/incident/${row.id}"`))
if (missing.length > 0) {
  console.error(`missing from the prerendered homepage: ${missing.map(row => row.id).join(', ')}`)
  fail()
}

if (!await run('check-pages')) fail()

const css = readFileSync('src/styles/global.css', 'utf-8')
const banned = css.match(/gradient|box-shadow|text-shadow|drop-shadow|border-radius:(?!0[;}])[^;}]*/g)
if (banned) {
  console.error(`global.css breaks the visual rules in specs/incident-archive.md: ${banned.join(', ')}`)
  fail()
}

console.log('check passed')
