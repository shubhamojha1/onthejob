import { FAILURE_CLASSES, FAILURE_CLASS_KEYS } from '../../content/taxonomy'
import type { RowFilters } from '../lib/table'

interface Props {
  query: string
  onQuery: (query: string) => void
  filters: RowFilters
  onFilter: (name: keyof RowFilters, value: string) => void
  onClear: () => void
  companies: string[]
  years: number[]
  shown: number
  total: number
}

export function IncidentFilters({
  query, onQuery, filters, onFilter, onClear, companies, years, shown, total,
}: Props) {
  const filtered = query.trim() !== '' || Object.values(filters).some(value => value !== undefined)

  return (
    <search>
      <div className="oj-filters">
        <label>
          <span>Search</span>
          <input type="search" value={query} onChange={event => onQuery(event.target.value)} />
        </label>
        <label>
          <span>Failure class</span>
          <select value={filters.class ?? ''} onChange={event => onFilter('class', event.target.value)}>
            <option value="">All classes</option>
            {FAILURE_CLASS_KEYS.map(key => (
              <option key={key} value={key}>{FAILURE_CLASSES[key].label}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Company</span>
          <select value={filters.company ?? ''} onChange={event => onFilter('company', event.target.value)}>
            <option value="">All companies</option>
            {companies.map(company => <option key={company}>{company}</option>)}
          </select>
        </label>
        <label>
          <span>Year</span>
          <select value={filters.year ?? ''} onChange={event => onFilter('year', event.target.value)}>
            <option value="">All years</option>
            {years.map(year => <option key={year}>{year}</option>)}
          </select>
        </label>
      </div>

      <div className="oj-filter-status">
        <span role="status">
          {filtered ? `${shown} of ${total} incidents` : `${total} incidents`}
        </span>
        {filters.pattern && (
          <span>
            Pattern: <code>{filters.pattern}</code>{' '}
            <button type="button" className="oj-text-button" onClick={() => onFilter('pattern', '')}>
              Remove pattern
            </button>
          </span>
        )}
        {filtered && (
          <button type="button" className="oj-text-button" onClick={onClear}>Clear filters</button>
        )}
      </div>
    </search>
  )
}
