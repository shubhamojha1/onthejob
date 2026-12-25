import { Link } from 'react-router-dom'
import learning from '../generated/learning-index.json'
import { track } from '../lib/analytics'
import { lessonsFrom } from '../lib/learning'
import type { Incident } from '../schema/incident'
import { FollowBox } from './FollowBox'
import { LessonLinks } from './LessonLinks'
import { Section } from './Section'

/** Where to go after reading an incident. */
export function IncidentEnding({ id, related }: { id: string; related: Incident[] }) {
  const { topics, practice } = lessonsFrom(learning, id)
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

      {topics.length > 0 && (
        <Section title="Learn from it">
          <LessonLinks topics={topics} />
        </Section>
      )}

      <Section title="Interview prep">
        {practice && (
          <p>
            Practice case: <Link to={`/interview/${practice.key}`}>{practice.question}</Link>
          </p>
        )}
        <p>
          Use this incident in a system design interview.{' '}
          <Link to={`/interview?incident=${id}`}>See the interview talking point</Link>
        </p>
      </Section>

      <FollowBox placement="incident" />
    </>
  )
}
