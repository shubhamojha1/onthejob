---
id: incident-io-2023-connection-pool-exhaustion
company: incident.io
title: "Short transactions used up every database connection"
year: 2023
date: "2023-01-15"
duration: "14 days"
kind: incident
duration_minutes: 20160
classes:
  - resource-exhaustion
patterns:
  - connection-pool-starvation
  - unnecessary-transaction-scope
  - slow-investigation-without-observability
  - whack-a-mole-debugging
  - intermittent-hard-to-reproduce
summary: "Some requests to incident.io's API timed out on and off for two weeks in 2023. The app opened a database transaction every time someone submitted a Slack form, usually without needing one, and together these used up the available connections."
affected:
  - "incident.io API"
impact: "Some requests to incident.io's API timed out on and off over two weeks. In one failure, the request had waited almost 20 seconds for a database connection."
cause: "Unneeded transactions held database connections when Slack forms were sent"
trigger: "Not one event: every time someone submitted a Slack form, the app opened a database transaction it usually did not need."
mechanism: "A transaction holds one database connection until it ends. Many short transactions added up until no connections were free, so other requests had to wait and some timed out. No single slow query stood out, and the team made 24 changes before the problem was solved."
fix: "The team removed the transaction from most Slack form submissions and kept it only where it was needed."
lesson: "Measure how long each operation holds a database connection. Many short holds can use up the pool without any single slow query to blame."
detection: "The team noticed the slowdowns, a customer reported one, and an error tool showed a burst of errors."
contributing_factors:
  - "The team could not see which operations held connections the longest."
  - "The timeouts did not happen every day, so causes were hard to confirm."
interview: "Track which endpoints hold database connections and for how long, not only how full the pool is."
source: 'https://incident.io/blog/database-performance'
sourceLabel: incident.io Engineering Blog
source_quote: >-
  It was many short transactions that, when added together, caused us some real
  problems.
archive_url: "https://web.archive.org/web/20260617221712/https://incident.io/blog/database-performance"
date_added: '2026-06-27'
verified: true
---
