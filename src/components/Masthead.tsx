import { NavLink, Link } from 'react-router-dom'
import { ThemeToggle } from './ThemeToggle'

export function Masthead() {
  return (
    <header className="oj-mast">
      <Link to="/" className="oj-wordmark">systemsfailed.dev</Link>
      <nav aria-label="Primary navigation">
        <NavLink to="/" end>Archive</NavLink>
        <NavLink to="/interview">Interview prep</NavLink>
        <ThemeToggle />
      </nav>
    </header>
  )
}
