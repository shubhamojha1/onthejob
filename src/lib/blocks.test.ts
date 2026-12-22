import assert from 'node:assert/strict'
import test from 'node:test'
import { home, makeBlocks, step } from './blocks'
import type { Forces } from './blocks'

const layout = { pitchX: 8, pitchY: 8, rows: 3, headroom: 10 }
const still: Forces = { pointer: null, lift: null, isDown: () => false, wild: false }

function settle(blocks: ReturnType<typeof makeBlocks>, forces: Forces) {
  for (let i = 0; i < 600; i++) if (!step(blocks, layout, forces)) return i
  return Infinity
}

test('empty cells make no blocks', () => {
  assert.equal(makeBlocks('.@.\n.#.\n???').length, 5)
})

test('a pushed block springs home and the motion ends', () => {
  const blocks = makeBlocks('@\n#\n:')
  const at = home(blocks[1], layout)
  for (let i = 0; i < 20; i++) step(blocks, layout, { ...still, pointer: { x: at.x - 5, y: at.y } })
  assert.ok(blocks[1].x > 2, 'moves away from the pointer')
  assert.ok(settle(blocks, still) < 200)
  assert.ok(Math.abs(blocks[1].x) < 0.2)
})

test('a knocked-down tower falls to the floor, never through it, then stands up again', () => {
  const blocks = makeBlocks('@\n#\n:')
  for (let i = 0; i < 120; i++) {
    step(blocks, layout, { ...still, isDown: () => true, wild: true })
    for (const block of blocks) assert.ok(block.y <= (layout.rows - 1 - block.row) * layout.pitchY + 1e-9)
  }
  assert.ok(blocks[0].y > 0)
  settle(blocks, { ...still, wild: true })
  assert.ok(Math.abs(blocks[0].y) < 0.2)
})

test('hovering nudges blocks and lets them glide back without overshooting', () => {
  const [block] = makeBlocks('@\n.\n.')
  const at = home(block, layout)
  for (let i = 0; i < 60; i++) step([block], layout, { ...still, pointer: { x: at.x - 1, y: at.y } })
  assert.ok(block.x > 1 && block.x < 6, `nudged by ${block.x}`)
  let lowest = Infinity
  for (let i = 0; i < 200; i++) { step([block], layout, still); lowest = Math.min(lowest, block.x) }
  assert.ok(lowest > -0.05, `overshot to ${lowest}`)
})

test('lifting one tower barely moves its neighbour', () => {
  const blocks = makeBlocks('@...@\n#...#\n:...:')
  const top = blocks.filter(block => block.row === 0)
  for (let i = 0; i < 200; i++) step(blocks, layout, { ...still, lift: home(top[0], layout).x })
  assert.ok(top[0].y < -2)
  assert.ok(Math.abs(top[1].y) < Math.abs(top[0].y) * 0.1)
})
