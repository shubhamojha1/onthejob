import { Link } from 'react-router-dom'
import { Band } from '../components/Band'

export function Component() {
  return (
    <div className="oj-root">
      <Band><h1 className="oj-display">Page not found</h1></Band>
      <main className="oj-wrap">
        <p className="oj-filter-status">There is no page at this address. <Link to="/">Go to the incident archive</Link></p>
      </main>
    </div>
  )
}
