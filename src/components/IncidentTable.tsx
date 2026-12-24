import { Fragment, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FAILURE_CLASSES } from '../../content/taxonomy'
import { track } from '../lib/analytics'
import { durationLevel } from '../lib/cells'
import { sortRows } from '../lib/table'
import type { IncidentRow, SortDirection, SortKey } from '../lib/table'

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: 'date', label: 'Date' },
  { key: 'title', label: 'Incident' },
  { key: 'class', label: 'Failure class' },
  { key: 'company', label: 'Company' },
  { key: 'duration', label: 'Duration' },
]

/** Direction used the first time a column is chosen. */
const FIRST_DIRECTION: Record<SortKey, SortDirection> = {
  title: 'asc', date: 'desc', company: 'asc', class: 'asc', duration: 'desc',
}

const SORT_OPTIONS: { value: `${SortKey}:${SortDirection}`; label: string }[] = [
  { value: 'date:desc', label: 'Newest first' },
  { value: 'date:asc', label: 'Oldest first' },
  { value: 'duration:desc', label: 'Longest first' },
  { value: 'duration:asc', label: 'Shortest first' },
  { value: 'company:asc', label: 'Company, A to Z' },
  { value: 'company:desc', label: 'Company, Z to A' },
  { value: 'class:asc', label: 'Failure class, A to Z' },
  { value: 'class:desc', label: 'Failure class, Z to A' },
  { value: 'title:asc', label: 'Title, A to Z' },
  { value: 'title:desc', label: 'Title, Z to A' },
]

interface Sort { key: SortKey; direction: SortDirection }

interface Props {
  rows: IncidentRow[]
  /** The rows are search results, best match first. They keep that order until a column is chosen. */
  ranked?: boolean
  /** Longest duration in the whole archive, so filtering never rescales the bars. */
  longest: number
  /** Called with the incident under the pointer, or null. */
  onPoint?: (id: string | null) => void
}

const METER_LEVELS = 13

/** Small duration meter on the chart's log scale: a dashed track with a dashed fill. */
function Meter({ level }: { level: number }) {
  return (
    <svg className="oj-meter" viewBox="0 0 102 6" width="102" height="6" aria-hidden>
      <path d="M0 3H102" />
      <path d={`M0 3H${level * 8}`} className="oj-meter-fill" />
    </svg>
  )
}

export function IncidentTable({ rows, ranked = false, longest, onPoint }: Props) {
  const [browseSort, setBrowseSort] = useState<Sort>({ key: 'date', direction: 'desc' })
  // Kept apart, so the browsing order returns when the search is cleared.
  const [searchSort, setSearchSort] = useState<Sort | null>(null)
  useEffect(() => { if (!ranked) setSearchSort(null) }, [ranked])

  const sort = ranked ? searchSort : browseSort
  const setSort = ranked ? setSearchSort : setBrowseSort
  const sorted = useMemo(() => sort ? sortRows(rows, sort.key, sort.direction) : rows, [rows, sort])

  function sortBy(key: SortKey) {
    setSort(sort?.key === key
      ? { key, direction: sort.direction === 'asc' ? 'desc' : 'asc' }
      : { key, direction: FIRST_DIRECTION[key] })
  }

  // Inside the component, so the chosen sort survives a search with no matches.
  if (rows.length === 0) return <p className="oj-none">No incidents match these filters.</p>

  return (
    <>
      {/* Small screens only: stacked rows have no visible column headers. */}
      <label className="oj-sort-select">
        <span>Sort</span>
        <select
          value={sort ? `${sort.key}:${sort.direction}` : ''}
          onChange={event => {
            if (!event.target.value) return setSearchSort(null)
            const [key, direction] = event.target.value.split(':') as [SortKey, SortDirection]
            setSort({ key, direction })
          }}
        >
          {ranked && <option value="">Best match</option>}
          {SORT_OPTIONS.map(option => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </label>

      <table className="oj-table" role="table" aria-label="Incidents" onPointerLeave={() => onPoint?.(null)}>
        <thead role="rowgroup">
          <tr role="row">
            {COLUMNS.map(({ key, label }) => {
              const active = sort?.key === key
              return (
                <th
                  key={key}
                  role="columnheader"
                  scope="col"
                  aria-label={label}
                  aria-sort={active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}
                >
                  <button type="button" onClick={() => sortBy(key)}>
                    {label}{active && <span aria-hidden> ({sort.direction})</span>}
                  </button>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {sorted.map(row => (
            <tr
              key={row.id}
              role="row"
              onPointerEnter={event => { if (event.pointerType === 'mouse') onPoint?.(row.id) }}
            >
              <td role="cell" className="oj-col-date"><time dateTime={row.date}>{row.date}</time></td>
              <th role="rowheader" scope="row" className="oj-col-title">
                <Link
                  to={`/incident/${row.id}`}
                  onClick={() => track('incident_click', { incident_id: row.id, placement: 'table' })}
                >
                  {row.title}
                </Link>
                <p>{row.cause ?? row.trigger}</p>
              </th>
              <td role="cell" className="oj-col-class oj-failure">
                {row.classes.map((key, index) => (
                  <Fragment key={key}>
                    {/* The space stays outside the no-wrap span so the list can break between labels. */}
                    {index > 0 && ' '}
                    <span>{FAILURE_CLASSES[key].label}{index < row.classes.length - 1 && ','}</span>
                  </Fragment>
                ))}
              </td>
              <td role="cell" className="oj-col-company">{row.company}</td>
              <td role="cell" className="oj-col-duration">
                {/* The incident page has the full text, including any note in brackets. */}
                {row.duration.replace(/\s*\(.*\)$/, '')}
                <Meter level={durationLevel(row.duration_minutes, longest, METER_LEVELS) ?? 0} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
