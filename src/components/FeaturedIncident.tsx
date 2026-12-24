import { Link } from 'react-router-dom'
import { track } from '../lib/analytics'
import type { IncidentRow } from '../lib/table'

/** One incident to start with. FEATURED_INCIDENT in src/lib/site.ts chooses it. */
export function FeaturedIncident({ incident }: { incident: IncidentRow }) {
  return (
    <section className="oj-hero" aria-labelledby="featured-incident">
      <p className="oj-data">{incident.company}, {incident.date}, {incident.duration}</p>
      <h2 id="featured-incident">{incident.title}</h2>
      <p className="oj-hero-cause">{incident.cause ?? incident.trigger}</p>
      <Link
        to={`/incident/${incident.id}`}
        className="oj-button"
        aria-describedby="featured-incident"
        onClick={() => track('hero_click', { incident_id: incident.id })}
      >
        Read it
      </Link>
    </section>
  )
}
