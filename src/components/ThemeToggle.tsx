import { useEffect, useState } from 'react'
import { ThemeIcon } from './BlockIcon'

type Theme = 'light' | 'dark'

/**
 * Flips html[data-theme], set before paint by the inline script in
 * index.html. Label is mount-gated: SSG output has no theme, so rendering
 * it during hydration would mismatch.
 */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null)

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')
  }, [])

  function toggle() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try { localStorage.setItem('sf-theme', next) } catch { /* private mode */ }
    setTheme(next)
  }

  return (
    <button type="button" onClick={toggle}>
      <ThemeIcon />
      {theme === null ? 'Theme' : theme === 'dark' ? 'Light theme' : 'Dark theme'}
    </button>
  )
}
