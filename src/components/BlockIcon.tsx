import type { CSSProperties, ReactNode } from 'react'

/** Five by five grids. "#" is a block, "o" a block that moves on its own. */
const ICONS = {
  // A wall with one block breaking off. public/favicon.svg draws the same grid.
  mark: '##..o\n###..\n###..\n####.\n#####',
  archive: '#.###\n.....\n#.###\n.....\n#.###',
  interview: '#####\n#ooo#\n#####\n##...\n#....',
  // A terminal prompt: an arrow and a cursor.
  lab: '#....\n.#...\n..#..\n.#...\n#..oo',
} as const

const SUN = '#.#.#\n.###.\n#####\n.###.\n#.#.#'
const MOON = '.##..\n##...\n##..#\n#####\n.###.'

const GAP = 1

function Cell({ column, row, size, className }: { column: number; row: number; size: number; className?: string }) {
  return (
    <rect
      className={className} x={column * (size + GAP)} y={row * (size + GAP)} width={size} height={size}
      style={{ '--column': column, '--row': row } as CSSProperties}
    />
  )
}

function Grid({ name, size, children }: { name: string; size: number; children: ReactNode }) {
  const side = size * 5 + GAP * 4
  return (
    <svg className={`oj-icon oj-icon-${name}`} width={side} height={side} viewBox={`0 0 ${side} ${side}`} aria-hidden="true">
      {children}
    </svg>
  )
}

/** Decorative: always beside a text label. Its motion is in global.css. */
export function BlockIcon({ name, size = 2 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <Grid name={name} size={size}>
      {ICONS[name].split('\n').flatMap((line, row) => [...line].map((tone, column) => tone !== '.' && (
        <Cell key={`${column}-${row}`} column={column} row={row} size={size} className={tone === 'o' ? 'is-loose' : undefined} />
      )))}
    </Grid>
  )
}

/** Shows the theme you would switch to. CSS picks the shape, so it is right before React starts. */
export function ThemeIcon() {
  const at = (grid: string, column: number, row: number) => grid.split('\n')[row]![column] === '#'
  return (
    <Grid name="theme" size={2}>
      {Array.from({ length: 25 }, (_, index) => {
        const column = index % 5
        const row = Math.floor(index / 5)
        const className = [at(SUN, column, row) && 'in-sun', at(MOON, column, row) && 'in-moon'].filter(Boolean).join(' ')
        return className && <Cell key={index} column={column} row={row} size={2} className={className} />
      })}
    </Grid>
  )
}
