import { useEffect, useMemo, useRef, useState } from 'react'
import { Head } from 'vite-react-ssg'
import type MiniSearch from 'minisearch'
import { Link, useSearchParams } from 'react-router-dom'
import { findPattern } from '../../content/patterns'
import { FAILURE_CLASSES, FAILURE_CLASS_KEYS, isFailureClassKey } from '../../content/taxonomy'
import { Band } from '../components/Band'
import { FollowBox } from '../components/FollowBox'
import { IncidentFilters } from '../components/IncidentFilters'
import { IncidentTable } from '../components/IncidentTable'
import { LessonLinks } from '../components/LessonLinks'
import { OutageChart } from '../components/OutageChart'
import { Section } from '../components/Section'
import tableData from '../generated/incidents-table.json'
import learning from '../generated/learning-index.json'
import { track } from '../lib/analytics'
import { getSearchIndex } from '../lib/search'
import { searchIds } from '../lib/search-config'
import { siteData } from '../lib/seo'
import { CURRENT_CASE, SITE_URL, cardUrl } from '../lib/site'
import { filterRows } from '../lib/table'
import type { IncidentRow, RowFilters } from '../lib/table'
import type { Incident } from '../schema/incident'

const rows = tableData as IncidentRow[]
const companies = [...new Set(rows.map(row => row.company))].sort((a, b) => a.localeCompare(b))
const years = [...new Set(rows.map(row => row.year))].sort((a, b) => b - a)

const longest = Math.max(...rows.map(row => row.duration_minutes ?? 0))

const current = learning.cases.find(entry => entry.key === CURRENT_CASE)!
if (!current) throw new Error(`CURRENT_CASE in src/lib/site.ts: no case "${CURRENT_CASE}"`)

const TITLE = 'Systems Failed: learn system design from real failures'
const DESC =
  'Practice cases and lessons built on real engineering incidents, with a sortable archive of public postmortems behind them.'

/** Values the filters cannot offer are ignored, so a stale link still shows the archive. */
function readFilters(params: URLSearchParams): RowFilters {
  const failureClass = params.get('class')
  const company = params.get('company')
  const year = Number(params.get('year'))
  return {
    class: isFailureClassKey(failureClass) ? failureClass : undefined,
    company: company && companies.includes(company) ? company : undefined,
    year: years.includes(year) ? year : undefined,
    pattern: findPattern(params.get('pattern')),
  }
}

/** Plain text match, used until the search index has loaded. */
function matchesText(row: IncidentRow, query: string): boolean {
  return [row.id, row.title, row.company, row.cause ?? row.trigger, ...row.classes, ...row.patterns]
    .join(' ').toLowerCase().includes(query.toLowerCase())
}

export function Component() {
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [pointedAt, setPointedAt] = useState<string | null>(null)
  const [searchIndex, setSearchIndex] = useState<MiniSearch<Incident> | null>(null)
  // The prerendered page has no query string, so URL filters wait until after mount.
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    getSearchIndex().then(setSearchIndex).catch(console.error)
  }, [])

  // The search box and ?q= follow each other. Typing reaches the address after a pause.
  const urlQuery = params.get('q') ?? ''
  const written = useRef('')
  useEffect(() => {
    if (urlQuery === written.current) return
    written.current = urlQuery
    setQuery(urlQuery)
  }, [urlQuery])
  useEffect(() => {
    const text = query.trim()
    if (text === written.current) return
    const timer = setTimeout(() => {
      written.current = text
      setParams(previous => {
        const next = new URLSearchParams(previous)
        if (text) next.set('q', text)
        else next.delete('q')
        return next
      }, { replace: true, preventScrollReset: true })
    }, 300)
    return () => clearTimeout(timer)
  }, [query, setParams])

  const filters = useMemo(() => (mounted ? readFilters(params) : {}), [mounted, params])

  const visible = useMemo(() => {
    const matching = filterRows(rows, filters)
    const text = query.trim()
    if (!text) return matching
    if (!searchIndex) return matching.filter(row => matchesText(row, text))
    return searchIds(searchIndex, text).flatMap(id => matching.find(row => row.id === id) ?? [])
  }, [filters, query, searchIndex])

  const matching = useMemo(() => new Set(visible.map(row => row.id)), [visible])

  function setFilter(name: keyof RowFilters, value: string) {
    setParams(previous => {
      const next = new URLSearchParams(previous)
      if (value) next.set(name, value)
      else next.delete(name)
      return next
    }, { replace: true, preventScrollReset: true })
  }

  function clearFilters() {
    setQuery('')
    written.current = ''
    setParams(previous => {
      const next = new URLSearchParams(previous)
      for (const name of ['q', 'class', 'company', 'year', 'pattern']) next.delete(name)
      return next
    }, { replace: true, preventScrollReset: true })
  }

  return (
    <div className="oj-root">
      <Head>
        <meta charSet="UTF-8" />
        <title>{TITLE}</title>
        <link rel="canonical" href={`${SITE_URL}/`} />
        <meta name="description" content={DESC} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESC} />
        <meta property="og:site_name" content="Systems Failed" />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={cardUrl('og-image.png')} />
        <meta property="og:url" content={`${SITE_URL}/`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESC} />
        <meta name="twitter:image" content={cardUrl('og-image.png')} />
        <meta name="twitter:creator" content="@shubhamcooks" />
        <script type="application/ld+json">{siteData(DESC)}</script>
      </Head>

      <Band>
        <section className="oj-hero" aria-labelledby="current-case">
          <p className="oj-data">Practice case from a real incident</p>
          <h2 id="current-case">{current.question}</h2>
          <p className="oj-hero-cause">{current.scene}</p>
          <Link
            to={`/interview/${current.key}`}
            className="oj-button"
            aria-describedby="current-case"
            onClick={() => track('hero_click', { case_id: current.key })}
          >
            Decide what to do
          </Link>
        </section>
        <OutageChart
          rows={rows}
          longest={longest}
          matching={matching}
          featured={current.incident}
          pointedAt={pointedAt}
        />
      </Band>

      <main className="oj-wrap">
        <div className="oj-home-learn">
          <Section title="Learn from failures">
            <LessonLinks topics={learning.topics} />
          </Section>
        </div>

        <IncidentFilters
          query={query}
          onQuery={setQuery}
          filters={filters}
          onFilter={setFilter}
          onClear={clearFilters}
          companies={companies}
          years={years}
          shown={visible.length}
          total={rows.length}
        />

        <IncidentTable rows={visible} ranked={query.trim() !== ''} longest={longest} onPoint={setPointedAt} />

        <FollowBox placement="home" />

        <nav className="oj-section oj-class-nav" aria-labelledby="failure-classes">
          <h2 id="failure-classes">Failure classes</h2>
          <ul className="oj-list">
            {FAILURE_CLASS_KEYS.map(key => (
              <li key={key}><Link to={`/class/${key}`}>{FAILURE_CLASSES[key].label}</Link></li>
            ))}
          </ul>
        </nav>
      </main>

      <footer className="oj-wrap oj-footer">
        <p>
          Compiled from public postmortems, with help from{' '}
          <a href="https://github.com/danluu/post-mortems" target="_blank" rel="noreferrer">Dan Luu's post-mortems</a>,{' '}
          <a href="https://k8s.af" target="_blank" rel="noreferrer">Kubernetes failure stories</a>{' '}
          and Lorin Hochstein's incident list.
        </p>
        <p>
          Maintained by <a href="https://shubham-ojha.com" target="_blank" rel="noreferrer">Shubham Ojha</a>.
          Send incidents to <a href="https://x.com/shubhamcooks" target="_blank" rel="noreferrer">@shubhamcooks</a>.{' '}
          <a href="https://www.linkedin.com/in/shubhamojha1/" target="_blank" rel="noreferrer">LinkedIn</a>.{' '}
          <a href="/feed.xml">RSS feed</a>.
        </p>
      </footer>
    </div>
  )
}
