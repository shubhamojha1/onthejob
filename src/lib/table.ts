import type { PatternKey } from '../../content/patterns'
import { FAILURE_CLASSES } from '../../content/taxonomy'
import type { FailureClassKey } from '../../content/taxonomy'
import type { Incident } from '../schema/incident'

/** What one table row needs. Detail-only fields stay out of the homepage bundle. */
export type IncidentRow = Pick<
  Incident,
  | 'id'
  | 'title'
  | 'company'
  | 'date'
  | 'year'
  | 'duration'
  | 'duration_minutes'
  | 'classes'
  | 'patterns'
  | 'cause'
  | 'trigger'
>

export type SortKey = 'title' | 'date' | 'company' | 'class' | 'duration'
export type SortDirection = 'asc' | 'desc'

export interface RowFilters {
  class?: FailureClassKey
  company?: string
  year?: number
  pattern?: PatternKey
}

function compareBy(key: Exclude<SortKey, 'duration'>, a: IncidentRow, b: IncidentRow): number {
  switch (key) {
    case 'title':   return a.title.localeCompare(b.title)
    case 'date':    return a.date.localeCompare(b.date)
    case 'company': return a.company.localeCompare(b.company)
    case 'class':
      return FAILURE_CLASSES[a.classes[0]].label.localeCompare(FAILURE_CLASSES[b.classes[0]].label)
  }
}

/** Returns a new array. Ties show the newest incident first, whatever the direction. */
export function sortRows(rows: IncidentRow[], key: SortKey, direction: SortDirection): IncidentRow[] {
  const sign = direction === 'asc' ? 1 : -1

  function compare(a: IncidentRow, b: IncidentRow): number {
    if (key !== 'duration') return sign * compareBy(key, a, b)
    // Placed before `sign` applies, so unknown durations stay last both ways.
    if (a.duration_minutes === undefined || b.duration_minutes === undefined) {
      return Number(a.duration_minutes === undefined) - Number(b.duration_minutes === undefined)
    }
    return sign * (a.duration_minutes - b.duration_minutes)
  }

  return [...rows].sort((a, b) =>
    compare(a, b) || b.date.localeCompare(a.date) || a.id.localeCompare(b.id))
}

/** A row must match every filter that is set. */
export function filterRows(rows: IncidentRow[], filters: RowFilters): IncidentRow[] {
  return rows.filter(row =>
    (filters.class === undefined || row.classes.includes(filters.class))
    && (filters.company === undefined || row.company === filters.company)
    && (filters.year === undefined || row.year === filters.year)
    && (filters.pattern === undefined || row.patterns.includes(filters.pattern)))
}
