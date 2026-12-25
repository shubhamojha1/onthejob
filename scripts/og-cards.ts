/**
 * Build step: 1200×630 link preview images, drawn like the page headers.
 * public/og-image.png for the homepage, public/cards/ for every other page.
 * If the design changes, raise CARD_VERSION in src/lib/site.ts.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { Resvg } from '@resvg/resvg-js'
import satori from 'satori'
import { FAILURE_CLASSES, FAILURE_CLASS_KEYS } from '../content/taxonomy.js'
import { DRAWINGS, TOWER_PITCH, towers } from '../src/lib/cells.js'
import { sortRows } from '../src/lib/table.js'
import type { LearningIndex } from '../src/lib/learning.js'
import type { IncidentRow } from '../src/lib/table.js'

const WIDTH = 1200
const HEIGHT = 630
const MARGIN = 56
const ART_TOP = 48
const ART_HEIGHT = 240

const css = readFileSync('src/styles/global.css', 'utf-8')
/** The band's colours, which are the same in both themes. */
function colour(name: string): string {
  const value = css.match(new RegExp(`--${name}:(#[0-9a-f]{6})`))?.[1]
  if (!value) throw new Error(`global.css has no --${name}`)
  return value
}
const BAND = colour('band')
const INK = colour('band-ink')
const EMPTY = colour('cell-empty')
const TONES: Record<string, string> = {
  '@': colour('cell-solid'), '#': colour('cell-dense'), ':': colour('cell-light'), '?': colour('cell-light'),
}

const font = (path: string) => readFileSync(`node_modules/@fontsource/${path}.woff`)
const fonts = [
  { name: 'Public Sans', weight: 400 as const, data: font('public-sans/files/public-sans-latin-400-normal') },
  { name: 'Public Sans', weight: 600 as const, data: font('public-sans/files/public-sans-latin-600-normal') },
  { name: 'IBM Plex Mono', weight: 400 as const, data: font('ibm-plex-mono/files/ibm-plex-mono-latin-400-normal') },
]

/** Same picture as src/components/BlockField.tsx draws at rest. */
function art(text: string): string {
  const lines = text.split('\n')
  const pitchX = (WIDTH - MARGIN * 2) / lines[0].length
  const pitchY = ART_HEIGHT / lines.length
  const shapes: string[] = []
  lines.forEach((line, row) => [...line].forEach((tone, column) => {
    const x = MARGIN + column * pitchX
    const y = ART_TOP + row * pitchY
    if (tone !== '.') {
      const paint = tone === '?' ? `fill="none" stroke="${TONES[tone]}"` : `fill="${TONES[tone]}"`
      shapes.push(`<rect x="${x}" y="${y}" width="${pitchX - 1.3}" height="${pitchY - 1.3}" ${paint}/>`)
    } else if (row % 2 === 0 && column % TOWER_PITCH === 1) {
      shapes.push(`<rect x="${x + pitchX / 2 - 1}" y="${y + pitchY / 2 - 1}" width="2" height="2" fill="${EMPTY}"/>`)
    }
  }))
  return shapes.join('')
}

const logo = `data:image/svg+xml;base64,${readFileSync('public/favicon.svg').toString('base64')}`

function box(style: object, children: unknown) {
  return { type: 'div', props: { style: { display: 'flex', ...style }, children } }
}

async function card(path: string, drawing: string, title: string, note: string, data: string) {
  const layout = box({
    width: WIDTH, height: HEIGHT, flexDirection: 'column', color: INK, fontFamily: 'Public Sans',
    padding: `${ART_TOP + ART_HEIGHT + 26}px ${MARGIN}px 40px`,
  }, [
    box({ fontSize: title.length > 34 ? 64 : 84, lineHeight: 1.05, letterSpacing: -2 }, title),
    box({ marginTop: 18, fontSize: 26, lineHeight: 1.35 }, note),
    box({ marginTop: 'auto', alignItems: 'center', justifyContent: 'space-between', fontSize: 26 }, [
      box({ alignItems: 'center', fontWeight: 600 }, [
        { type: 'img', props: { src: logo, width: 32, height: 32, style: { marginRight: 14 } } },
        'systemsfailed.dev',
      ]),
      box({ fontFamily: 'IBM Plex Mono', fontSize: 24 }, data),
    ]),
  ])
  const text = await satori(layout as Parameters<typeof satori>[0], { width: WIDTH, height: HEIGHT, fonts })
  const svg = text.replace(/^<svg[^>]*>/, open => `${open}<rect width="${WIDTH}" height="${HEIGHT}" fill="${BAND}"/>${art(drawing)}`)
  writeFileSync(path, new Resvg(svg, { font: { loadSystemFonts: false } }).render().asPng())
}

const rows = sortRows(JSON.parse(readFileSync('src/generated/incidents-table.json', 'utf-8')) as IncidentRow[], 'date', 'asc')
const chart = towers(rows, Math.max(...rows.map(row => row.duration_minutes ?? 0)))
const total = `${rows.length} incidents, ${rows[0].year} to ${rows[rows.length - 1].year}`

mkdirSync('public/cards', { recursive: true })

await card('public/og-image.png', chart, 'Every tower is an outage.',
  'Learn system design from real engineering failures.', total)
await card('public/cards/interview.png', chart, 'Interview prep',
  'Practice cases and talking points, taken from public postmortems.', total)

const { topics, cases } = JSON.parse(readFileSync('src/generated/learning-index.json', 'utf-8')) as LearningIndex
const drawingFor = (incident: string) => DRAWINGS[rows.find(row => row.id === incident)!.classes[0]]()
for (const topic of topics) {
  await card(`public/cards/learn-${topic.key}.png`, drawingFor(topic.incidents[0]), topic.question, topic.label,
    `${topic.incidents.length} incidents compared`)
}
for (const entry of cases) {
  await card(`public/cards/case-${entry.key}.png`, drawingFor(entry.incident), entry.question,
    'Decide what to do, then see what really happened.', 'Practice case')
}
for (const key of FAILURE_CLASS_KEYS) {
  const { label, desc } = FAILURE_CLASSES[key]
  const count = rows.filter(row => row.classes.includes(key)).length
  await card(`public/cards/class-${key}.png`, DRAWINGS[key](), label, desc, `${count} ${count === 1 ? 'incident' : 'incidents'}`)
}
for (const row of rows) {
  const key = row.classes[0]
  await card(`public/cards/${row.id}.png`, DRAWINGS[key](), row.title, FAILURE_CLASSES[key].label,
    [row.company, row.date, ...(row.duration_minutes ? [row.duration] : [])].join(', '))
}

writeFileSync('public/apple-touch-icon.png',
  new Resvg(readFileSync('public/favicon.svg', 'utf-8'), { fitTo: { mode: 'width', value: 180 } }).render().asPng())

console.log(`✓ ${rows.length + FAILURE_CLASS_KEYS.length + topics.length + cases.length + 2} link preview images`)
