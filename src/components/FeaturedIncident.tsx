import { Link } from 'react-router-dom'
import featured from '../generated/featured.json'
import { track } from '../lib/analytics'
import { FollowBox } from './FollowBox'

/** One incident to start with. FEATURED_INCIDENT in src/lib/site.ts chooses it. */
export function FeaturedIncident({ total }: { total: number }) {
  return (
    <section className="oj-hero" aria-labelledby="featured-incident">
      <p className="oj-data">{featured.company}, {featured.date}, {featured.duration}</p>
      <h2 id="featured-incident">{featured.title}</h2>
      <p className="oj-hero-summary">{featured.summary}</p>
      <div className="oj-hero-actions">
        <Link
          to={`/incident/${featured.id}`}
          className="oj-button"
          aria-describedby="featured-incident"
          onClick={() => track('hero_click', { incident_id: featured.id })}
        >
          Read it
        </Link>
        <p>Preparing for interviews? <Link to="/interview">See {total} talking points</Link></p>
      </div>
      <FollowBox placement="home" />
    </section>
  )
}
