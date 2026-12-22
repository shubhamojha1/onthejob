/** Motion for block graphics: every block is on a spring back to its own place. */

export interface Block {
  column: number
  row: number
  tone: string
  /** Offset from home, in pixels, and its speed. */
  x: number
  y: number
  vx: number
  vy: number
  /** 0 to 1, fixed per block, so a collapse looks loose but repeats exactly. */
  looseness: number
}

export interface Layout {
  pitchX: number
  pitchY: number
  rows: number
  /** Space above the grid for blocks to stretch into. */
  headroom: number
}

export interface Forces {
  /** In canvas pixels; null when nothing is pointing at the graphic. */
  pointer: { x: number; y: number } | null
  /** Horizontal centre of the tower to stretch, or null. */
  lift: number | null
  /** True while this column is knocked down. */
  isDown: (column: number) => boolean
  /** True from a knock until the blocks have stood up again. */
  wild: boolean
}

const SPRING = 0.09
/** Hovering glides: this is the value that returns fastest without overshooting. */
const CALM_DAMPING = 0.59
/** Knocking down bounces. */
const WILD_DAMPING = 0.8
const PUSH_RADIUS = 40
const PUSH = 0.7
/** In columns: narrow enough that the neighbouring towers barely move. */
const LIFT_WIDTH = 2.4
const LIFT = 0.3

export function makeBlocks(text: string): Block[] {
  return text.split('\n').flatMap((line, row) =>
    [...line].flatMap((tone, column) => tone === '.' ? [] : [{
      column, row, tone, x: 0, y: 0, vx: 0, vy: 0,
      looseness: Math.abs(Math.sin(column * 12.9898 + row * 78.233) * 43758.5453) % 1,
    }]))
}

export function home(block: Block, layout: Layout) {
  return {
    x: (block.column + 0.5) * layout.pitchX,
    y: layout.headroom + (block.row + 0.5) * layout.pitchY,
  }
}

/** Where a knocked-down block lies: a low, uneven heap on the floor. */
export function fallen(block: Block, layout: Layout) {
  const fromFloor = layout.rows - 1 - block.row
  return {
    x: (block.looseness - 0.5) * layout.pitchX * (4 + fromFloor * 0.5),
    y: Math.max(0, fromFloor - block.looseness * 2.2) * layout.pitchY,
  }
}

/** Advances one 60th of a second. Returns true while anything is still visibly moving. */
export function step(blocks: Block[], layout: Layout, forces: Forces): boolean {
  let moving = false
  const damping = forces.wild ? WILD_DAMPING : CALM_DAMPING
  for (const block of blocks) {
    const at = home(block, layout)
    let targetX = 0
    let targetY = 0

    if (forces.isDown(block.column)) {
      const heap = fallen(block, layout)
      targetX = heap.x
      targetY = heap.y
    } else if (forces.lift !== null) {
      const distance = (at.x - forces.lift) / (LIFT_WIDTH * layout.pitchX)
      const fromFloor = layout.rows - block.row
      targetY = -fromFloor * layout.pitchY * LIFT * Math.exp(-distance * distance)
    }

    if (forces.pointer) {
      const awayX = at.x + block.x - forces.pointer.x
      const awayY = at.y + block.y - forces.pointer.y
      const distance = Math.hypot(awayX, awayY)
      if (distance > 0 && distance < PUSH_RADIUS) {
        const push = PUSH * (1 - distance / PUSH_RADIUS) ** 2
        block.vx += (awayX / distance) * push
        block.vy += (awayY / distance) * push
      }
    }

    block.vx = (block.vx + (targetX - block.x) * SPRING) * damping
    block.vy = (block.vy + (targetY - block.y) * SPRING) * damping
    block.x += block.vx
    block.y += block.vy
    // Blocks cannot fall through the floor.
    const floor = (layout.rows - 1 - block.row) * layout.pitchY
    if (block.y > floor) { block.y = floor; block.vy *= -0.35 }

    if (Math.abs(block.vx) + Math.abs(block.vy) + Math.abs(targetX - block.x) + Math.abs(targetY - block.y) > 0.08) moving = true
  }
  return moving
}
