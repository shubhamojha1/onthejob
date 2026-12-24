/**
 * Graphics made of small blocks, written as text so they are easy to test.
 * "@" solid, "#" dense, ":" light, "?" unknown, "." empty.
 */
import type { FailureClassKey } from '../../content/taxonomy'
import type { IncidentRow } from './table'

export const DRAWING_COLUMNS = 163
export const DRAWING_ROWS = 24

/** A tower is three blocks wide with a one-block gap. */
export const TOWER_PITCH = 4
const TOWER_WIDTH = 3

/** Anything this short, or shorter, gets the lowest level. */
const SHORTEST_MINUTES = 10

/** Log scale, because outages run from minutes to weeks. Null when the source gives no duration. */
export function durationLevel(minutes: number | undefined, longest: number, levels: number): number | null {
  if (minutes === undefined) return null
  const position = Math.log(minutes / SHORTEST_MINUTES) / Math.log(longest / SHORTEST_MINUTES)
  return Math.min(levels, Math.max(1, 1 + Math.round(position * (levels - 1))))
}

type Grid = string[][]

function emptyGrid(columns = DRAWING_COLUMNS, rows = DRAWING_ROWS): Grid {
  return Array.from({ length: rows }, () => Array<string>(columns).fill('.'))
}

function toText(grid: Grid): string {
  return grid.map(row => row.join('')).join('\n')
}

/** Solid edge at (x, y), fading over `depth` blocks upwards (-1) or downwards (1). */
function shade(grid: Grid, x: number, y: number, step: 1 | -1, depth: number) {
  for (let i = 0; i < depth; i++) {
    const row = grid[y + i * step]
    if (!row) return
    const cell = i < 2 ? '@' : i < 6 ? '#' : ':'
    if (cell === '@' || row[x] === '.') row[x] = cell
  }
}

/** One tower per incident, in the order given. An unknown duration is a single "?" row. */
export function towers(rows: Pick<IncidentRow, 'duration_minutes'>[], longest: number, levels = DRAWING_ROWS): string {
  const grid = emptyGrid(rows.length * TOWER_PITCH - 1, levels)
  rows.forEach((row, index) => {
    const level = durationLevel(row.duration_minutes, longest, levels)
    for (let x = index * TOWER_PITCH; x < index * TOWER_PITCH + TOWER_WIDTH; x++) {
      if (level === null) grid[levels - 1][x] = '?'
      else shade(grid, x, levels - level, 1, level)
    }
  })
  return toText(grid)
}

/** Repeatable unevenness, so every visit draws the same picture. */
function wobble(x: number, seed: number): number {
  return Math.round(Math.sin(x / 6 + seed) * 1.3 + Math.sin(x / 2.7 + seed * 2) * 0.7)
}

/** One line is cut, and two carry on without each other. */
function splitBrain(): string {
  const grid = emptyGrid()
  const cut = 60
  for (let x = 0; x < DRAWING_COLUMNS; x++) {
    if (x < cut) shade(grid, x, 9 + wobble(x, 0), 1, 8)
    else if (x >= cut + 5) {
      const spread = Math.min(6, 2 + (x - cut - 5) / 6)
      shade(grid, x, Math.round(11 - spread) + wobble(x, 1), -1, 7)
      shade(grid, x, Math.round(12 + spread) + wobble(x, 4), 1, 7)
    }
  }
  return toText(grid)
}

/** A row of separate blocks standing on the floor, evenly spread across the width. */
function standing(grid: Grid, heights: number[], width: number) {
  const pitch = (DRAWING_COLUMNS - width) / (heights.length - 1)
  heights.forEach((height, index) => {
    const left = Math.round(index * pitch)
    for (let x = left; x < left + width; x++) shade(grid, x, DRAWING_ROWS - height, 1, height)
  })
}

/** Neighbours stand, then go down one after another. */
function cascade(): string {
  const grid = emptyGrid()
  standing(grid, [23, 23, 23, 23, 22, 20, 17, 13, 9, 6, 4, 2, 1], 10)
  return toText(grid)
}

/** Quiet, then everything arrives at once, and the retries arrive again. */
function thunderingHerd(): string {
  const grid = emptyGrid()
  const surges = [{ at: 62, size: 22 }, { at: 98, size: 15 }, { at: 129, size: 9 }]
  for (let x = 0; x < DRAWING_COLUMNS; x++) {
    const surge = surges.reduce(
      (most, { at, size }) => Math.max(most, x >= at ? size * Math.exp(-Math.max(0, x - at - 7) / 12) : 0), 0)
    const height = Math.min(DRAWING_ROWS, Math.round(surge) + Math.max(0, wobble(x, 2)) + 1)
    shade(grid, x, DRAWING_ROWS - height, 1, height)
  }
  return toText(grid)
}

/** A steady row, one odd block, and everything after it drops. */
function configChange(): string {
  const grid = emptyGrid()
  standing(grid, [14, 14, 14, 14, 14, 24, 3, 2, 2, 1, 2, 1, 1], 10)
  return toText(grid)
}

/** Use climbs until it meets the ceiling, and then there is nothing left to give. */
function resourceExhaustion(): string {
  const grid = emptyGrid()
  for (let x = 0; x < DRAWING_COLUMNS; x++) {
    const demand = 3 + 24 * (x / 108) ** 1.8 + wobble(x, 3) * 0.6
    const height = x >= 104 ? DRAWING_ROWS : Math.min(DRAWING_ROWS, Math.max(1, Math.round(demand)))
    shade(grid, x, DRAWING_ROWS - height, 1, height)
  }
  return toText(grid)
}

/** Identical towers, then copies that all snapped in exactly the same place. */
function badDeploy(): string {
  const grid = emptyGrid()
  const count = 13
  const firstBad = 5
  const width = 10
  const pitch = (DRAWING_COLUMNS - width) / (count - 1)
  const snapped = [15, 13, 14, 11, 12, 8, 9, 6, 7, 4]
  // Blocks knocked loose: [column, height above the floor].
  const loose = [[4, 15], [7, 11], [8, 12], [9, 8], [10, 0], [11, 0], [10, 1]]
  for (let index = 0; index < count; index++) {
    const left = Math.round(index * pitch)
    for (let x = 0; x < width; x++) {
      const height = index < firstBad ? 20 : snapped[x]
      shade(grid, left + x, DRAWING_ROWS - height, 1, height)
    }
    if (index < firstBad) continue
    for (const [x, up] of loose) {
      if (left + x < DRAWING_COLUMNS) grid[DRAWING_ROWS - 1 - up][left + x] = '#'
    }
  }
  return toText(grid)
}

/** A solid wall with a piece gone, and a few blocks stranded in the hole. */
function dataLoss(): string {
  const grid = emptyGrid()
  for (let x = 0; x < DRAWING_COLUMNS; x++) shade(grid, x, 2, 1, DRAWING_ROWS - 2)
  for (let y = 0; y < DRAWING_ROWS; y++) {
    for (let x = 0; x < DRAWING_COLUMNS; x++) {
      const distance = Math.hypot((x - 104) / 27, (y - 9) / 11) + wobble(x + y * 5, 1) * 0.05
      if (distance < 1) grid[y][x] = '.'
    }
  }
  for (const [x, y] of [[94, 14], [95, 14], [103, 8], [111, 15], [112, 15], [112, 14], [118, 9]]) grid[y][x] = '@'
  return toText(grid)
}

/** Two healthy places, and the path between them gone. */
function dnsBgp(): string {
  const grid = emptyGrid()
  for (let x = 0; x < DRAWING_COLUMNS; x++) {
    if (x < 50 || x >= DRAWING_COLUMNS - 50) shade(grid, x, 2, 1, DRAWING_ROWS - 4)
  }
  // The path sheds blocks as it leaves each side.
  const middle = (DRAWING_COLUMNS - 1) / 2
  for (let x = 50; x < DRAWING_COLUMNS - 50; x++) {
    const reach = (Math.abs(x - middle) - 12) / 20
    for (let y = 10; y < 14; y++) {
      const looseness = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1
      if (looseness < reach) grid[y][x] = '#'
    }
  }
  return toText(grid)
}

/** Something wide standing on one thin support, and the support has snapped. */
function dependency(): string {
  const grid = emptyGrid()
  for (let x = 6; x < DRAWING_COLUMNS - 6; x++) {
    const tilt = Math.round((x - DRAWING_COLUMNS / 2) / 30)
    shade(grid, x, 3 + tilt, 1, 9)
  }
  for (let x = 78; x < 85; x++) {
    for (let y = 12; y < 15 + (x % 3); y++) grid[y][x] = '@'
    for (let y = 19 - (x % 2); y < DRAWING_ROWS; y++) grid[y][x + 3] = '@'
  }
  return toText(grid)
}

/** The same mistake, made neatly and on schedule, bigger every time. */
function automationMisfire(): string {
  const grid = emptyGrid()
  const sizes = [3, 5, 8, 11, 15, 19, 24]
  const period = DRAWING_COLUMNS / sizes.length
  for (let x = 0; x < DRAWING_COLUMNS; x++) {
    const index = Math.floor(x / period)
    const along = (x - index * period) / (period - 3)
    if (along > 1) continue
    const height = Math.max(1, Math.ceil(sizes[index] * Math.ceil(along * 5 + 0.001) / 5 - 0.001))
    shade(grid, x, DRAWING_ROWS - Math.min(DRAWING_ROWS, height), 1, Math.min(DRAWING_ROWS, height))
  }
  return toText(grid)
}

/** Shown on class pages, and on incidents whose first listed class is this one. */
export const DRAWINGS: Record<FailureClassKey, () => string> = {
  'split-brain': splitBrain,
  'cascade': cascade,
  'thundering-herd': thunderingHerd,
  'config-change': configChange,
  'resource-exhaustion': resourceExhaustion,
  'bad-deploy': badDeploy,
  'data-loss': dataLoss,
  'dns-bgp': dnsBgp,
  'dependency': dependency,
  'automation-misfire': automationMisfire,
}
