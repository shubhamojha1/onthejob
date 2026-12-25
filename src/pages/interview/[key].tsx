import { Link, useLoaderData } from 'react-router-dom'
import type { LoaderFunctionArgs } from 'react-router-dom'
import { CASES } from '../../../content/cases'
import type { PracticeCase } from '../../../content/cases'
import { TOPICS } from '../../../content/topics'
import type { Topic } from '../../../content/topics'
import { Component as NotFound } from '../404'
import { Band } from '../../components/Band'
import { Drawing } from '../../components/Drawing'
import { FollowBox } from '../../components/FollowBox'
import { PageHead } from '../../components/PageHead'
import { PracticeSteps } from '../../components/PracticeSteps'
import { Resources } from '../../components/Resources'
import { Section } from '../../components/Section'
import tableData from '../../generated/incidents-table.json'
import learning from '../../generated/learning-index.json'
import { DRAWINGS } from '../../lib/cells'
import { nextCase } from '../../lib/learning'
import { caseData, caseUrl, searchLine } from '../../lib/seo'
import type { IncidentRow } from '../../lib/table'

interface CasePageData {
  entry: PracticeCase
  topic: Pick<Topic, 'key' | 'label' | 'question' | 'resources'>
}

export async function loader({ params }: LoaderFunctionArgs): Promise<CasePageData> {
  const entry = CASES.find(entry => entry.key === params.key)
  if (!entry) throw new Response('Not found', { status: 404 })
  const { key, label, question, resources } = TOPICS.find(topic => topic.key === entry.topic)!
  return { entry, topic: { key, label, question, resources } }
}

export function Component() {
  // In the browser, an unknown case has no data file, so there is nothing to show.
  const data = useLoaderData() as CasePageData | undefined
  if (!data) return <NotFound />
  const { entry, topic } = data
  const incident = (tableData as IncidentRow[]).find(row => row.id === entry.incident)!
  const next = nextCase(learning, entry.key)

  return (
    <div className="oj-root">
      <PageHead
        title={`${entry.question} A practice case`}
        desc={entry.scene}
        url={caseUrl(entry.key)}
        card={`cards/case-${entry.key}.png`}
        data={caseData(entry)}
      />

      <Band>
        <Drawing text={DRAWINGS[incident.classes[0]]()} />
        <h1 className="oj-display">
          <span className="oj-search-line">Practice case<span className="oj-visually-hidden">: </span></span>
          {entry.question}
        </h1>
        <p className="oj-band-note">{entry.scene}</p>
      </Band>

      <main className="oj-wrap oj-report">
        <p className="oj-case-note">
          Based on a real incident: {searchLine(incident)}. The facts come from its postmortem. The feedback on each answer is ours.
        </p>

        <PracticeSteps key={entry.key} entry={entry}>
          <Section title="The real incident">
            <p>
              <Link to={`/incident/${incident.id}`}>{incident.title}</Link>. Timeline, causes and the original postmortem.
            </p>
            <p>
              Compare it with others: <Link to={`/learn/${topic.key}`}>{topic.question}</Link>
            </p>
          </Section>

          <Resources items={topic.resources} />

          {next && (
            <Section title="Next case">
              <p><Link to={`/interview/${next.key}`}>{next.question}</Link></p>
            </Section>
          )}

          <FollowBox placement="case" />
        </PracticeSteps>
      </main>
    </div>
  )
}
