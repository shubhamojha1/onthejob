import assert from 'node:assert/strict'
import test from 'node:test'
import { DRAWINGS, DRAWING_COLUMNS, DRAWING_ROWS, durationLevel, towers } from './cells'

test('duration levels rise with duration and stay on the chart', () => {
  const levels = [1, 18, 60, 1440, 63360].map(minutes => durationLevel(minutes, 63360, 24)!)
  assert.deepEqual(levels, [...new Set(levels)].sort((a, b) => a - b))
  assert.equal(levels[0], 1)
  assert.equal(levels.at(-1), 24)
})

test('towers show duration, and an unknown duration never gets a height', () => {
  const lines = towers([{ duration_minutes: 63360 }, { duration_minutes: undefined }, { duration_minutes: 10 }], 63360).split('\n')
  assert.equal(lines.length, DRAWING_ROWS)
  assert.equal(lines[0], '@@@........')
  assert.equal(lines.at(-1), ':::.???.@@@')
  assert.equal(lines.filter(line => line.includes('?')).length, 1)
})

test('every drawing fills the same grid, and no two are alike', () => {
  const drawn = Object.values(DRAWINGS).map(draw => draw())
  assert.equal(new Set(drawn).size, drawn.length)
  for (const [key, draw] of Object.entries(DRAWINGS)) {
    const lines = draw().split('\n')
    assert.equal(lines.length, DRAWING_ROWS, key)
    assert.ok(lines.every(line => line.length === DRAWING_COLUMNS), key)
  }
})

test('towers can be drawn at a smaller height', () => {
  const text = towers([{ duration_minutes: 10 }, { duration_minutes: 1000 }, {}], 1000, 12).split('\n')
  assert.equal(text.length, 12)
  assert.equal(text[0], '....@@@....')
  assert.equal(text[11], '@@@.:::.???')
})
