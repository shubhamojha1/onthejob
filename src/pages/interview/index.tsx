import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Head } from 'vite-react-ssg'
import learning from '../../generated/learning-index.json'
import interviewEntries from '../../generated/interview-index.json'
import { buildInterviewGuide, findCase } from '../../features/interview/guide'
import type { InterviewGuideGroup } from '../../features/interview/guide'
import type { InterviewIndexEntry } from '../../schema/incident'
import { Band } from '../../components/Band'
import { Section } from '../../components/Section'
import { track } from '../../lib/analytics'
import type { AnalyticsEvents } from '../../lib/analytics'
import { siteData } from '../../lib/seo'
import { SITE_URL as SITE, cardUrl } from '../../lib/site'
const TITLE = 'Interview prep: system design lessons from real outages'
const DESC =
  'Practice cases built on real engineering incidents, where you decide what to do, and talking points for system design interviews.'
// Generated exclusively from schema-validated incidents in scripts/build-index.ts.
const entries = interviewEntries as InterviewIndexEntry[]

export function Component() {
  const [query, setQuery] = useState('')
  const [activeCaseByTopic, setActiveCaseByTopic] = useState<Record<string, number>>({})
  const [caseAnnouncement, setCaseAnnouncement] = useState('')
  const allGuide = useMemo(() => buildInterviewGuide(entries), [])
  const guide = useMemo(() => buildInterviewGuide(entries, query), [query])
  const { groups, incidentCount: matchCount } = guide

  useEffect(() => {
    // Choosing a class adds its hash, so the hash is newer than ?incident= when both are there.
    if (window.location.hash.startsWith('#topic-')) {
      const target = document.getElementById(window.location.hash.slice(1))
      if (target?.tagName === 'DETAILS') (target as HTMLDetailsElement).open = true
      return
    }
    const linked = findCase(allGuide.groups, new URLSearchParams(window.location.search).get('incident'))
    if (!linked) return
    setActiveCaseByTopic({ [linked.group.key]: linked.index })
    trackStart(linked.group, linked.index, 'incident_link')
    showTopic(linked.group.key)
  }, [])

  // Counted once per visit to this page: the first topic a reader opens.
  const started = useRef(false)
  function trackStart(group: InterviewGuideGroup, index: number, startedFrom: AnalyticsEvents['interview_start']['started_from']) {
    if (started.current) return
    started.current = true
    track('interview_start', {
      failure_class: group.key, incident_id: group.items[index].id, started_from: startedFrom,
    })
  }

  function updateQuery(nextQuery: string) {
    setActiveCaseByTopic({})
    setCaseAnnouncement('')
    setQuery(nextQuery)
  }

  function cycleTopicCase(group: InterviewGuideGroup, direction: -1 | 1) {
    const currentIndex = (activeCaseByTopic[group.key] ?? 0) % group.items.length
    const nextIndex = (currentIndex + direction + group.items.length) % group.items.length

    setActiveCaseByTopic(current => ({ ...current, [group.key]: nextIndex }))
    setCaseAnnouncement(
      `${group.label}, case ${nextIndex + 1} of ${group.items.length}. ${group.items[nextIndex].interview}`,
    )
  }

  function jumpToTopic(key: string) {
    updateQuery('')
    showTopic(key, () => window.history.replaceState(null, '', `#topic-${key}`))
  }

  /** Opens a topic and moves to it, once the page has rendered it. */
  function showTopic(key: string, onShown?: () => void) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const target = document.getElementById(`topic-${key}`)
      if (!target) return
      if (target.tagName === 'DETAILS') (target as HTMLDetailsElement).open = true
      onShown?.()
      target.focus({ preventScroll: true })
      target.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start',
      })
    }))
  }

  return (
    <div className="oj-root">
      <Head>
        <meta charSet="UTF-8" />
        <title>{TITLE}</title>
        <link rel="canonical" href={`${SITE}/interview`} />
        <meta name="description" content={DESC} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESC} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={`${SITE}/interview`} />
        <meta property="og:image" content={cardUrl('cards/interview.png')} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESC} />
        <meta name="twitter:image" content={cardUrl('cards/interview.png')} />
        <script type="application/ld+json">{siteData(DESC)}</script>
      </Head>

      <Band>
        <h1 className="oj-display">Interview prep</h1>
        <p className="oj-band-note">
          Practise on real incidents: decide what to do at each step, then see what happened.
          Below the cases are short talking points from every incident in the archive.
        </p>
      </Band>

      <main className="oj-wrap">
        <div className="oj-home-learn">
          <Section title="Practice cases">
            <ul className="oj-columns oj-related">
              {learning.cases.map(entry => (
                <li key={entry.key}>
                  <Link to={`/interview/${entry.key}`}>{entry.question}</Link>
                  <p>{entry.scene}</p>
                  <p className="oj-data">{learning.topics.find(topic => topic.key === entry.topic)?.label}</p>
                </li>
              ))}
            </ul>
          </Section>
        </div>

        <search className="oj-filters oj-guide-filters">
          <label>
            <span>Search</span>
            <input type="search" value={query} onChange={event => updateQuery(event.target.value)} />
          </label>
          <label>
            <span>Go to failure class</span>
            <select
              defaultValue=""
              onChange={event => {
                const key = event.currentTarget.value
                if (!key) return
                const group = allGuide.groups.find(group => group.key === key)
                if (group) trackStart(group, 0, 'topic')
                jumpToTopic(key)
                event.currentTarget.value = ''
              }}
            >
              <option value="" disabled>Select a class</option>
              {allGuide.groups.map(group => (
                <option key={group.key} value={group.key}>{group.label} ({group.items.length})</option>
              ))}
            </select>
          </label>
        </search>

        <div className="oj-filter-status">
          <span role="status">
            {query.trim()
              ? `${matchCount} of ${entries.length} incidents`
              : `${entries.length} incidents`}
          </span>
          {query && (
            <button type="button" className="oj-text-button" onClick={() => updateQuery('')}>Clear search</button>
          )}
        </div>

        <p className="oj-visually-hidden" aria-live="polite" aria-atomic="true">{caseAnnouncement}</p>

        {groups.length === 0 && <p className="oj-none">No talking points match this search.</p>}

        {groups.map(group => {
          const activeIndex = (activeCaseByTopic[group.key] ?? 0) % group.items.length
          const entry = group.items[activeIndex]

          return (
            <details
              key={group.key}
              id={`topic-${group.key}`}
              className="oj-topic"
              tabIndex={-1}
              open={query.trim() ? true : undefined}
              onToggle={event => {
                if (query.trim() && !event.currentTarget.open) event.currentTarget.open = true
              }}
            >
              <summary
                onClick={event => {
                  // Still closed here when this click opens it.
                  const topic = event.currentTarget.parentElement as HTMLDetailsElement
                  if (!topic.open) trackStart(group, activeIndex, 'topic')
                }}
              >
                <h2 className="oj-failure">{group.label}</h2>{' '}
                <span className="oj-data">({group.items.length})</span>
              </summary>
              <p>{group.description}</p>
              <article aria-label={`${group.label} case ${activeIndex + 1} of ${group.items.length}`}>
                <p>{entry.interview}</p>
                <p>
                  From <Link to={`/incident/${entry.id}`}>{entry.title}</Link>{' '}
                  ({entry.company}, <time dateTime={entry.date}>{entry.date}</time>)
                </p>
              </article>
              {group.items.length > 1 && (
                <div className="oj-topic-controls" role="group" aria-label={`${group.label} cases`}>
                  <button type="button" className="oj-text-button" onClick={() => cycleTopicCase(group, -1)}>Previous</button>
                  <span className="oj-data">{activeIndex + 1} of {group.items.length}</span>
                  <button type="button" className="oj-text-button" onClick={() => cycleTopicCase(group, 1)}>Next</button>
                </div>
              )}
            </details>
          )
        })}
      </main>
    </div>
  )
}
