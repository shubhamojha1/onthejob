import type { CSSProperties } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { BlockIcon } from './BlockIcon'
import { ThemeToggle } from './ThemeToggle'

export function Masthead() {
  return (
    <header className="oj-mast">
      <Link to="/" className="oj-wordmark" aria-label="systemsfailed.dev">
        <BlockIcon name="mark" size={3} />
        <span aria-hidden="true">
          systems
          {[...'failed'].map((letter, index) => (
            <span key={index} className="oj-slip" style={{ '--i': index } as CSSProperties}>{letter}</span>
          ))}
          .dev
        </span>
      </Link>
      <nav aria-label="Primary navigation">
        <NavLink to="/" end><BlockIcon name="archive" />Archive</NavLink>
        <NavLink to="/interview"><BlockIcon name="interview" />Interview prep</NavLink>
        <NavLink to="/lab"><BlockIcon name="lab" />Outage lab</NavLink>
        <ThemeToggle />
      </nav>
    </header>
  )
}
