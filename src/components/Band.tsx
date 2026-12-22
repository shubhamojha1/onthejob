import type { ReactNode } from 'react'
import { Masthead } from './Masthead'

/** The coloured area at the top of every page. */
export function Band({ children }: { children: ReactNode }) {
  return (
    <div className="oj-band">
      <div className="oj-wrap">
        <Masthead />
        {children}
      </div>
    </div>
  )
}
