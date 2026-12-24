import { useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { track } from '../lib/analytics'
import { TOWER_PITCH, towers } from '../lib/cells'
import { sortRows } from '../lib/table'
import type { IncidentRow } from '../lib/table'
import { BlockField } from './BlockField'
import type { BlockFieldHandle } from './BlockField'

interface Props {
  rows: IncidentRow[]
  longest: number
  /** IDs matching the current filters; the other towers fade. */
  matching: Set<string>
  /** Incident pointed at in the table, so its tower can answer. */
  pointedAt: string | null
}

/** One tower per incident, oldest to newest. The table below holds the same data as text. */
export function OutageChart({ rows, longest, matching, pointedAt }: Props) {
  const bars = useMemo(() => sortRows(rows, 'date', 'asc'), [rows])
  const text = useMemo(() => towers(bars, longest), [bars, longest])
  const dimmed = useMemo(() => bars.map(bar => !matching.has(bar.id)), [bars, matching])
  const [active, setActive] = useState<number | null>(null)
  // Stays after the pointer leaves, so its link can be reached.
  const [shown, setShown] = useState<number | null>(null)
  const [tabStop, setTabStop] = useState(bars.length - 1)
  const field = useRef<BlockFieldHandle>(null)
  const chart = useRef<HTMLDivElement>(null)

  const fromTable = pointedAt === null ? -1 : bars.findIndex(bar => bar.id === pointedAt)
  const incident = fromTable >= 0 ? bars[fromTable] : shown === null ? null : bars[shown]
  const columns = bars.length * TOWER_PITCH - 1

  function point(index: number) {
    setActive(index)
    setShown(index)
  }

  function pointAt(event: PointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const index = Math.floor(((event.clientX - box.left) / box.width) * bars.length)
    if (bars[index] && index !== active) point(index)
  }

  function trackClick(id: string) {
    track('incident_click', { incident_id: id, placement: 'chart' })
  }

  function moveFocus(event: KeyboardEvent) {
    const next = {
      ArrowLeft: tabStop - 1, ArrowRight: tabStop + 1, Home: 0, End: bars.length - 1,
    }[event.key]
    if (next === undefined || !bars[next]) return
    event.preventDefault()
    chart.current?.querySelectorAll('a')[next].focus()
  }

  return (
    <>
      <div className="oj-chart-head">
        <h1 className="oj-display">Every tower is an outage.</h1>
        <div className="oj-readout">
          {incident ? (
            <>
              <Link to={`/incident/${incident.id}`} onClick={() => trackClick(incident.id)}>{incident.title}</Link>
              <p className="oj-data">{incident.company}, {incident.date}, {incident.duration}</p>
            </>
          ) : (
            <>
              <p className="oj-readout-lead">Run along the towers to meet them.</p>
              <p>Oldest to newest. Taller lasted longer, on a log scale.</p>
            </>
          )}
        </div>
      </div>

      <div
        ref={chart}
        className="oj-chart"
        role="group"
        aria-label="Outages by duration, oldest to newest. Use the arrow keys to move between them."
        onPointerMove={pointAt}
        onPointerDown={pointAt}
        onPointerLeave={() => setActive(null)}
        onPointerCancel={() => setActive(null)}
        onBlur={() => setActive(null)}
        onKeyDown={moveFocus}
      >
        <BlockField ref={field} text={text} active={fromTable >= 0 ? fromTable : active} dimmed={dimmed} />
        <div className="oj-chart-links">
        {bars.map((bar, index) => (
          <Link
            key={bar.id}
            to={`/incident/${bar.id}`}
            onClick={() => trackClick(bar.id)}
            aria-label={`${bar.title}. ${bar.company}, ${bar.date}, ${bar.duration}`}
            tabIndex={index === tabStop ? 0 : -1}
            onFocus={() => { point(index); setTabStop(index) }}
          />
        ))}
        </div>
      </div>

      <div className="oj-chart-foot">
        <div className="oj-years" aria-hidden>
          {bars.map((bar, index) => (index === 0 || bars[index - 1].year !== bar.year) && (
            <span key={bar.id} style={{ left: `${((index * TOWER_PITCH) / columns) * 100}%` }}>
              ’{String(bar.year).slice(2)}
            </span>
          ))}
        </div>
        <button type="button" className="oj-text-button oj-motion-only" onClick={() => field.current?.knock(0)}>
          Start a cascade
        </button>
      </div>
    </>
  )
}
