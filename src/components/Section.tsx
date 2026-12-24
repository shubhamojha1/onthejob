import type { ReactNode } from 'react'

/** Heading on the left edge, content beside it. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="oj-section">
      <h2>{title}</h2>
      <div>{children}</div>
    </section>
  )
}
