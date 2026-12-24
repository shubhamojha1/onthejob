import { Link } from 'react-router-dom'
import { track } from '../lib/analytics'
import { BUTTONDOWN_USERNAME } from '../lib/site'
import type { Incident } from '../schema/incident'
import { FollowBox } from './FollowBox'
import { Section } from './Section'

/** Where to go after reading an incident. */
export function IncidentEnding({ id, related }: { id: string; related: Incident[] }) {
  return (
    <>
      {related.length > 0 && (
        <Section title="Failed the same way">
          <ul className="oj-columns oj-related">
            {related.map(other => (
              <li key={other.id}>
                <Link
                  to={`/incident/${other.id}`}
                  onClick={() => track('incident_click', { incident_id: other.id, placement: 'related' })}
                >
                  {other.title}
                </Link>
                {other.cause && <p>{other.cause}</p>}
                <p className="oj-data">{other.company}, {other.date}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Interview prep">
        <p>
          Use this incident in a system design interview.{' '}
          <Link to={`/interview?incident=${id}`}>See the interview talking point</Link>
        </p>
      </Section>

      {BUTTONDOWN_USERNAME && <Section title="Follow"><FollowBox placement="incident" /></Section>}
    </>
  )
}
