import type { Topic } from '../../content/topics'
import { Section } from './Section'

/** Writing by others, each with a reason to read it. */
export function Resources({ items }: { items: Topic['resources'] }) {
  return (
    <Section title="Read next">
      <ul className="oj-list">
        {items.map(item => (
          <li key={item.url}>
            <a href={item.url} target="_blank" rel="noreferrer">{item.title}</a>. {item.why}
          </li>
        ))}
      </ul>
    </Section>
  )
}
