import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { track } from '../lib/analytics'
import type { IncidentRow } from '../lib/table'

const SHOW_MS = 5000

interface Props {
  incidents: IncidentRow[]
  /** Position of the one on show. */
  current: number
  onChange: (index: number) => void
}

/** Incidents to start with, one at a time. FEATURED_INCIDENTS in src/lib/site.ts chooses them. */
export function FeaturedIncidents({ incidents, current, onChange }: Props) {
  // Starts after mount, and never on its own when the reader asked for less motion.
  const [playing, setPlaying] = useState(false)
  // The reader is pointing at the text or has tabbed into it.
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)

  useEffect(() => setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches), [])

  useEffect(() => {
    if (!playing || hovered || focused) return
    const timer = setInterval(() => {
      if (!document.hidden) onChange((current + 1) % incidents.length)
    }, SHOW_MS)
    return () => clearInterval(timer)
  }, [playing, hovered, focused, current, incidents.length, onChange])

  return (
    <section className="oj-hero" aria-label="Featured incidents">
      {/* All of them share one grid cell, so the tallest sets the height and nothing jumps. */}
      <div
        className="oj-hero-slides"
        onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true) }}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        {incidents.map((incident, index) => (
          <article key={incident.id} className={index === current ? 'is-current' : undefined}>
            <p className="oj-data">{incident.company}, {incident.date}, {incident.duration}</p>
            <h2 id={`featured-${incident.id}`}>{incident.title}</h2>
            <p className="oj-hero-cause">{incident.cause ?? incident.trigger}</p>
            <Link
              to={`/incident/${incident.id}`}
              className="oj-button"
              aria-describedby={`featured-${incident.id}`}
              onClick={() => track('hero_click', { incident_id: incident.id })}
            >
              Read it
            </Link>
          </article>
        ))}
      </div>

      <div className="oj-hero-controls" role="group" aria-label="Choose a featured incident">
        {incidents.map((incident, index) => (
          <button
            key={incident.id}
            type="button"
            className="oj-marker"
            aria-label={`${incident.company}: ${incident.title}`}
            aria-current={index === current}
            onClick={() => { setPlaying(false); onChange(index) }}
          />
        ))}
        <button type="button" className="oj-text-button oj-motion-only" onClick={() => setPlaying(!playing)}>
          {playing ? 'Pause' : 'Play'}
        </button>
      </div>
    </section>
  )
}
