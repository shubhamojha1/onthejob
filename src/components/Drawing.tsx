import { useRef } from 'react'
import { DRAWING_COLUMNS } from '../lib/cells'
import { BlockField } from './BlockField'
import type { BlockFieldHandle } from './BlockField'

/** Page header graphic. Pointing at it nudges the blocks; clicking knocks them down. */
export function Drawing({ text }: { text: string }) {
  const field = useRef<BlockFieldHandle>(null)
  return (
    <div
      className="oj-drawing"
      onClick={event => {
        const box = event.currentTarget.getBoundingClientRect()
        field.current?.knock(((event.clientX - box.left) / box.width) * DRAWING_COLUMNS)
      }}
    >
      <BlockField ref={field} text={text} />
    </div>
  )
}
