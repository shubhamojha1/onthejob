import { Link, useLoaderData } from 'react-router-dom'
import type { LoaderFunctionArgs } from 'react-router-dom'
import { TOPICS } from '../../../content/topics'
import type { Topic } from '../../../content/topics'
import { Component as NotFound } from '../404'
import { Band } from '../../components/Band'
import { Drawing } from '../../components/Drawing'
import { LessonLinks } from '../../components/LessonLinks'
import { PageHead } from '../../components/PageHead'
import { Resources } from '../../components/Resources'
import { Section } from '../../components/Section'
import tableData from '../../generated/incidents-table.json'
import learning from '../../generated/learning-index.json'
import { DRAWINGS } from '../../lib/cells'
import { topicData, topicUrl } from '../../lib/seo'
import type { IncidentRow } from '../../lib/table'

const rows = tableData as IncidentRow[]

export async function loader({ params }: LoaderFunctionArgs): Promise<Topic> {
  const topic = TOPICS.find(topic => topic.key === params.key)
  if (!topic) throw new Response('Not found', { status: 404 })
  return topic
}

export function Component() {
  // In the browser, an unknown topic has no data file, so there is nothing to show.
  const topic = useLoaderData() as Topic | undefined
  if (!topic) return <NotFound />
  const compared = topic.compare.map(entry => ({ ...entry, row: rows.find(row => row.id === entry.incident)! }))
  const cases = learning.cases.filter(entry => entry.topic === topic.key)
  const others = learning.topics.filter(other => other.key !== topic.key)

  return (
    <div className="oj-root">
      <PageHead
        title={`${topic.label}: ${topic.compare.length} real failures compared`}
        desc={`${topic.question} ${topic.desc}`}
        url={topicUrl(topic.key)}
        card={`cards/learn-${topic.key}.png`}
        data={topicData(topic)}
      />

      <Band>
        <Drawing text={DRAWINGS[compared[0].row.classes[0]]()} />
        <h1 className="oj-display">
          <span className="oj-search-line">{topic.label}<span className="oj-visually-hidden">: </span></span>
          {topic.question}
        </h1>
        <p className="oj-band-note">{topic.desc}</p>
      </Band>

      <main className="oj-wrap oj-report">
        <Section title="Short answer">
          <p className="oj-lead">{topic.answer}</p>
          <p className="oj-source">This answer and the options are our advice. The incidents are facts from their postmortems.</p>
        </Section>

        <Section title="What real systems did">
          <ul className="oj-compare">
            {compared.map(({ row, did, happened }) => (
              <li key={row.id}>
                <h3><Link to={`/incident/${row.id}`}>{row.company}, {row.year}</Link></h3>
                <p>{did}</p>
                <p>{happened}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Your options">
          <ul className="oj-compare">
            {topic.options.map(option => (
              <li key={option.choice}>
                <h3>{option.choice}</h3>
                <p><strong>You gain:</strong> {option.gain}</p>
                <p><strong>It costs:</strong> {option.cost}</p>
              </li>
            ))}
          </ul>
        </Section>

        {cases.length > 0 && (
          <Section title="Practise it">
            {cases.map(entry => (
              <div key={entry.key}>
                <p><Link to={`/interview/${entry.key}`}>{entry.question}</Link></p>
                <p>{entry.scene}</p>
              </div>
            ))}
          </Section>
        )}

        <Resources items={topic.resources} />

        {others.length > 0 && (
          <Section title="Other topics">
            <LessonLinks topics={others} />
          </Section>
        )}
      </main>
    </div>
  )
}
