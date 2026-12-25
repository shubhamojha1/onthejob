import { Link } from 'react-router-dom'
import type { LearningIndex } from '../lib/learning'

/** Topics, each led by its design question. */
export function LessonLinks({ topics }: { topics: LearningIndex['topics'] }) {
  return (
    <ul className="oj-columns oj-related">
      {topics.map(topic => (
        <li key={topic.key}>
          <Link to={`/learn/${topic.key}`}>{topic.question}</Link>
          <p>{topic.desc}</p>
          <p className="oj-data">{topic.label}, {topic.incidents.length} incidents compared</p>
        </li>
      ))}
    </ul>
  )
}
