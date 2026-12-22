import { Link, useLoaderData } from 'react-router-dom'
import { Head } from 'vite-react-ssg'
import type { LoaderFunctionArgs } from 'react-router-dom'
import { FAILURE_CLASSES, FAILURE_CLASS_KEYS, isFailureClassKey } from '../../../content/taxonomy'
import type { FailureClassKey } from '../../../content/taxonomy'
import type { IncidentRow } from '../../lib/table'
import tableData from '../../generated/incidents-table.json'
import { Component as NotFound } from '../404'
import { Band } from '../../components/Band'
import { Drawing } from '../../components/Drawing'
import { DRAWINGS } from '../../lib/cells'
import { IncidentTable } from '../../components/IncidentTable'
import { classData, classUrl } from '../../lib/seo'
import { cardUrl } from '../../lib/site'

interface ClassPageData {
  key: FailureClassKey
  incidents: IncidentRow[]
  longest: number
}

export async function loader({ params }: LoaderFunctionArgs): Promise<ClassPageData> {
  const { key } = params
  if (!isFailureClassKey(key)) throw new Response('Not found', { status: 404 })
  const rows = tableData as IncidentRow[]
  return {
    key,
    longest: Math.max(...rows.map(row => row.duration_minutes ?? 0)),
    incidents: rows.filter(i => i.classes.includes(key)),
  }
}

export function Component() {
  // In the browser, an unknown class has no data file, so there is nothing to show.
  const data = useLoaderData() as ClassPageData | undefined
  if (!data) return <NotFound />
  const { key, incidents, longest } = data
  const meta = FAILURE_CLASSES[key]

  const n = incidents.length
  const title = `${meta.label}: ${n} real ${n === 1 ? 'incident' : 'incidents'}`
  const desc = `${meta.desc} ${n} public ${n === 1 ? 'postmortem' : 'postmortems'} in the archive broke this way.`

  return (
    <div className="oj-root">
      <Head>
        <meta charSet="UTF-8" />
        <title>{title}</title>
        <link rel="canonical" href={classUrl(key)} />
        <meta name="description" content={desc} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={desc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={classUrl(key)} />
        <meta property="og:image" content={cardUrl(`cards/class-${key}.png`)} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={desc} />
        <meta name="twitter:image" content={cardUrl(`cards/class-${key}.png`)} />
        <script type="application/ld+json">{classData(key, incidents)}</script>
      </Head>

      <Band>
        <Drawing text={DRAWINGS[key]()} />
        <h1 className="oj-display oj-display-short">{meta.label}</h1>
        <p className="oj-band-note">{meta.desc}</p>
      </Band>

      <main className="oj-wrap">
        <p className="oj-filter-status">{n} {n === 1 ? 'incident' : 'incidents'}</p>

        <IncidentTable key={key} rows={incidents} longest={longest} />

        <nav className="oj-section oj-class-nav" aria-labelledby="other-classes">
          <h2 id="other-classes">Other failure classes</h2>
          <ul className="oj-list">
            {FAILURE_CLASS_KEYS.filter(other => other !== key).map(other => (
              <li key={other}><Link to={`/class/${other}`}>{FAILURE_CLASSES[other].label}</Link></li>
            ))}
          </ul>
        </nav>
      </main>
    </div>
  )
}
