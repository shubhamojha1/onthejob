import type { ReactNode } from 'react'
import { useLoaderData, Link } from 'react-router-dom'
import { Head } from 'vite-react-ssg'
import type { LoaderFunctionArgs } from 'react-router-dom'
import { FAILURE_CLASSES } from '../../../content/taxonomy'
import type { Incident } from '../../schema/incident'
import allIncidents from '../../generated/incidents-all.json'
import { Component as NotFound } from '../404'
import { Band } from '../../components/Band'
import { Drawing } from '../../components/Drawing'
import { track } from '../../lib/analytics'
import { DRAWINGS } from '../../lib/cells'
import { splitMetrics } from '../../lib/metrics'
import { relatedIncidents } from '../../lib/related'
import { incidentData, incidentUrl, searchLine } from '../../lib/seo'
import { cardUrl } from '../../lib/site'

interface IncidentPageData {
  incident: Incident & { checked: string }
  related: Incident[]
}

export async function loader({ params }: LoaderFunctionArgs): Promise<IncidentPageData> {
  const all = allIncidents as IncidentPageData['incident'][]
  const incident = all.find(i => i.id === params.id)
  if (!incident) throw new Response('Not found', { status: 404 })
  return {
    incident,
    related: relatedIncidents(incident, all),
  }
}

export function Component() {
  // In the browser, an unknown id has no data file, so there is nothing to show.
  const data = useLoaderData() as IncidentPageData | undefined
  if (!data) return <NotFound />
  const { incident: i, related } = data

  const mainClass = FAILURE_CLASSES[i.classes[0]]
  const missing = [
    !i.timeline && 'timeline',
    !i.detection && 'detection',
    !i.fix && 'how it was fixed',
    !i.contributing_factors && 'contributing factors',
  ].filter(Boolean)

  const title = `${searchLine(i)}: ${i.title}`
  const ogDesc = i.impact
  const ogImage = cardUrl(`cards/${i.id}.png`)

  return (
    <div className="oj-root">
        <Head>
          <meta charSet="UTF-8" />
          <title>{title}</title>
          <link rel="canonical" href={incidentUrl(i.id)} />
          <meta name="description" content={i.impact} />
          <meta property="og:title" content={title} />
          <meta property="og:description" content={ogDesc} />
          <meta property="og:type" content="article" />
          <meta property="og:url" content={incidentUrl(i.id)} />
          <meta property="og:image" content={ogImage} />
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content={title} />
          <meta name="twitter:description" content={ogDesc} />
          <meta name="twitter:image" content={ogImage} />
          <script type="application/ld+json">{incidentData(i)}</script>
        </Head>

        <Band>
          <Drawing text={DRAWINGS[i.classes[0]]()} />
          <h1 className={i.title.length > 34 ? 'oj-display' : 'oj-display oj-display-short'}>
            <span className="oj-search-line">{searchLine(i)}<span className="oj-visually-hidden">: </span></span>
            {i.title}
          </h1>
          <p className="oj-band-note"><strong>{mainClass.label}.</strong> {mainClass.desc}</p>
        </Band>

        <main className="oj-wrap oj-report">
          <dl className="oj-facts">
            <div><dt>Date</dt><dd><time dateTime={i.date}>{i.date}</time></dd></div>
            <div><dt>Lasted</dt><dd className="oj-data">{i.duration}</dd></div>
            <div><dt>Company</dt><dd>{i.company}</dd></div>
            <div>
              <dt>Failure class</dt>
              {i.classes.map(key => (
                <dd key={key}><Link to={`/class/${key}`} className="oj-failure">{FAILURE_CLASSES[key].label}</Link></dd>
              ))}
            </div>
            {i.affected && <div className="oj-facts-wide"><dt>Affected</dt><dd>{i.affected.join(', ')}</dd></div>}
          </dl>

          <Section title="Summary">
            <p className="oj-lead">{i.summary}</p>
            <p className="oj-source">
              Source: <a href={i.source} target="_blank" rel="noreferrer">{i.sourceLabel}</a>
            </p>
          </Section>

          <Section title="Impact">
            <p>
              {splitMetrics(i.impact).map((part, index) => part.metric
                ? <strong key={index} className="oj-failure">{part.text}</strong>
                : part.text)}
            </p>
          </Section>

          {i.timeline && (
            <Section title="Timeline (UTC)">
              <ol className="oj-timeline">
                {i.timeline.map((entry, index) => (
                  <li key={index} className={entry.failure ? 'oj-failure' : undefined}>
                    <time dateTime={entry.at.length > 10 ? `${entry.at.replace(' ', 'T')}Z` : entry.at}>{entry.at}</time>
                    <span>{entry.failure && <strong>Failure: </strong>}{entry.event}</span>
                  </li>
                ))}
              </ol>
            </Section>
          )}

          {i.detection && <Section title="Detection"><p>{i.detection}</p></Section>}

          <Section title="Root cause">
            <div className="oj-columns">
              <div><h3>What set it off</h3><p>{i.trigger}</p></div>
              <div><h3>How it failed</h3><p>{i.mechanism}</p></div>
            </div>
          </Section>

          {i.contributing_factors && (
            <Section title="Contributing factors">
              <ul className="oj-list oj-bullets">
                {i.contributing_factors.map(factor => <li key={factor}>{factor}</li>)}
              </ul>
            </Section>
          )}

          {i.fix && <Section title="How was it fixed?"><p>{i.fix}</p></Section>}

          <Section title="Lessons"><p>{i.lesson}</p></Section>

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

          <Section title="Patterns">
            <ul className="oj-inline-list oj-data">
              {i.patterns.map(pattern => (
                <li key={pattern}><Link to={`/?pattern=${pattern}`}>{pattern}</Link></li>
              ))}
            </ul>
          </Section>

          <Section title="Sources">
            <ul className="oj-inline-list">
              <li><a href={i.source} target="_blank" rel="noreferrer">{i.sourceLabel}</a> (original postmortem)</li>
              {i.second_source && (
                <li>
                  <a href={i.second_source.url} target="_blank" rel="noreferrer">{i.second_source.label}</a> ({i.second_source.note})
                </li>
              )}
              {i.archive_url && (
                <li><a href={i.archive_url} target="_blank" rel="noreferrer">Archived copy</a></li>
              )}
            </ul>
            <div className="oj-record">
              {i.verified && (
                <p>
                  Checked against the source on <time dateTime={i.checked}>{i.checked}</time>.
                </p>
              )}
              {missing.length > 0 && <p>Not recorded yet: {missing.join(', ')}.</p>}
              <p>ID <span className="oj-data">{i.id}</span></p>
            </div>
          </Section>
        </main>
      </div>
  )
}

/** Heading on the left edge, content beside it. */
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="oj-section">
      <h2>{title}</h2>
      <div>{children}</div>
    </section>
  )
}
