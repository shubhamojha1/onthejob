import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { TOWER_PITCH } from '../lib/cells'
import { home, fallen, makeBlocks, step } from '../lib/blocks'

const TONES: Record<string, string> = {
  '@': '--cell-solid', '#': '--cell-dense', ':': '--cell-light', '?': '--cell-light',
}
const STAGGER_MS = 5      // per column, so a knock travels across the picture
const DOWN_MS = 650
const RECOVER_MS = 900    // time for the last column to bounce back up
const FRAME_MS = 1000 / 60
const THEME_FADE_MS = 600 // a little longer than the colour transition in global.css

export interface BlockFieldHandle {
  /** Knocks the blocks down, starting at a column, and lets them stand up again. */
  knock: (column: number) => void
}

interface Props {
  /** Grid text from src/lib/cells.ts. */
  text: string
  /** Tower charts only: the tower to stretch and brighten. */
  active?: number | null
  /** Tower charts only: towers to fade, by position. */
  dimmed?: boolean[]
}

/** Decorative canvas. Anything it shows must also exist as text or links on the page. */
export const BlockField = forwardRef<BlockFieldHandle, Props>(function BlockField({ text, active = null, dimmed }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const props = useRef({ active, dimmed })
  const controls = useRef<{ wake: () => void; knock: (column: number) => void }>()

  props.current = { active, dimmed }
  useEffect(() => controls.current?.wake(), [active, dimmed])
  useImperativeHandle(ref, () => ({ knock: column => controls.current?.knock(column) }), [])

  useEffect(() => {
    const canvas = canvasRef.current!
    const area = canvas.parentElement!
    const context = canvas.getContext('2d')!
    const lines = text.split('\n')
    const columns = lines[0].length
    const blocks = makeBlocks(text)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const layout = { pitchX: 1, pitchY: 1, rows: lines.length, headroom: 0 }
    /** Current opacity of each tower. */
    const alphas: number[] = Array(Math.ceil(columns / TOWER_PITCH)).fill(1)
    let pointer: { x: number; y: number } | null = null
    let knocked: { column: number; at: number; building?: boolean } | null = null
    let colourUntil = 0
    let frame = 0
    let last = 0
    let owed = 0

    function isDown(column: number): boolean {
      if (!knocked) return false
      const since = performance.now() - knocked.at - Math.abs(column - knocked.column) * STAGGER_MS
      return since < DOWN_MS && (since >= 0 || knocked.building === true)
    }

    function draw() {
      const styles = getComputedStyle(canvas)
      const { active: activeTower, dimmed: dimmedTowers } = props.current
      const gap = layout.pitchX > 5 ? 1.5 : 0.5
      const width = layout.pitchX - gap
      const height = layout.pitchY - gap
      context.clearRect(0, 0, canvas.width, canvas.height)

      context.fillStyle = styles.getPropertyValue('--cell-empty')
      const dot = Math.max(1, layout.pitchX * 0.2)
      for (let row = 0; row < layout.rows; row += 2) {
        for (let column = 1; column < columns; column += TOWER_PITCH) {
          context.fillRect((column + 0.5) * layout.pitchX - dot / 2, layout.headroom + (row + 0.5) * layout.pitchY - dot / 2, dot, dot)
        }
      }

      let fading = false
      alphas.forEach((from, tower) => {
        const wanted = dimmedTowers?.[tower] ? 0.25 : 1
        const next = reduced.matches || Math.abs(wanted - from) < 0.02 ? wanted : from + (wanted - from) * 0.14
        if (next !== wanted) fading = true
        alphas[tower] = next
      })
      for (const [tone, name] of Object.entries(TONES)) {
        const colour = styles.getPropertyValue(name)
        const bright = styles.getPropertyValue('--cell-solid')
        for (const block of blocks) {
          if (block.tone !== tone) continue
          const tower = Math.floor(block.column / TOWER_PITCH)
          context.globalAlpha = alphas[tower]
          const at = home(block, layout)
          const x = at.x + block.x - width / 2
          const y = at.y + block.y - height / 2
          const paint = tower === activeTower ? bright : colour
          if (tone === '?') {
            context.strokeStyle = paint
            context.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1)
          } else {
            context.fillStyle = paint
            context.fillRect(x, y, width, height)
          }
        }
      }
      context.globalAlpha = 1
      return fading
    }

    function tick(now: number) {
      frame = 0
      let moving = false
      if (!reduced.matches) {
        const lift = props.current.active === null
          ? null
          : (props.current.active * TOWER_PITCH + TOWER_PITCH / 2 - 0.5) * layout.pitchX
        // Fixed steps, so the motion has the same speed on every screen.
        owed = Math.min(owed + now - last, FRAME_MS * 4)
        while (owed >= FRAME_MS) {
          moving = step(blocks, layout, { pointer, lift, isDown, wild: knocked !== null }) || moving
          owed -= FRAME_MS
        }
        moving ||= owed > 0 && now - last < FRAME_MS
      }
      last = now
      const fading = draw()
      if (knocked && now - knocked.at > columns * STAGGER_MS + DOWN_MS + RECOVER_MS) knocked = null
      if (moving || fading || knocked || now < colourUntil) frame = requestAnimationFrame(tick)
    }

    function wake() {
      if (frame) return
      last = performance.now() - FRAME_MS
      frame = requestAnimationFrame(tick)
    }

    function knock(column: number) {
      if (reduced.matches) return
      knocked = { column, at: performance.now() }
      wake()
    }

    function resize() {
      const { width } = area.getBoundingClientRect()
      const scale = window.devicePixelRatio || 1
      layout.pitchX = width / columns
      // Narrow screens get taller blocks, so the picture keeps some height.
      layout.pitchY = Math.max(layout.pitchX, 5)
      layout.headroom = Math.round(layout.rows * layout.pitchY * 0.2)
      const height = layout.headroom + layout.rows * layout.pitchY
      canvas.style.height = `${height}px`
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      context.setTransform(scale, 0, 0, scale, 0, 0)
      draw()
      wake()
    }

    function track(event: PointerEvent) {
      const box = canvas.getBoundingClientRect()
      pointer = { x: event.clientX - box.left, y: event.clientY - box.top }
      wake()
    }
    function release() { pointer = null; wake() }

    controls.current = { wake, knock }
    const resizing = new ResizeObserver(resize)
    resizing.observe(area)
    const theming = new MutationObserver(() => { colourUntil = performance.now() + THEME_FADE_MS; wake() })
    theming.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    area.addEventListener('pointermove', track)
    area.addEventListener('pointerleave', release)
    area.addEventListener('pointercancel', release)

    // First view: the blocks start on the floor and build themselves, left to right.
    resize()
    if (!reduced.matches) {
      for (const block of blocks) Object.assign(block, fallen(block, layout))
      knocked = { column: 0, at: performance.now() - DOWN_MS, building: true }
      wake()
    }

    return () => {
      cancelAnimationFrame(frame)
      resizing.disconnect()
      theming.disconnect()
      area.removeEventListener('pointermove', track)
      area.removeEventListener('pointerleave', release)
      area.removeEventListener('pointercancel', release)
      controls.current = undefined
    }
  }, [text])

  return <canvas ref={canvasRef} className="oj-blocks" aria-hidden />
})
