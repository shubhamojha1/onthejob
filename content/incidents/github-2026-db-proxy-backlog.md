---
id: github-2026-db-proxy-backlog
company: GitHub
title: Database write stall left GitHub connection proxy saturated
year: 2026
date: '2026-11-25'
duration: ~53 min
classes:
  - cascade
  - resource-exhaustion
patterns:
  - connection-backlog-persistence
  - missing-backpressure
  - slow-drain-after-recovery
impact: >-
  Across most of GitHub, including Git over SSH, Issues, Pull Requests, Actions,
  Webhooks and the API, web requests hit server errors at about 3.9% on average
  (peaking near 17%) and API requests at about 2.1% (peaking at 4.4%) for
  roughly 40 minutes.
trigger: A brief stall in database write processing.
mechanism: >-
  Writes stalled, so requests piled up and overwhelmed a database connection
  proxy; the proxy stayed saturated after the database recovered, so requests
  kept failing or timing out until a failover to another database primary
  cleared the backlog.
lesson: >-
  A queue that builds during a short fault can keep a system down after the
  fault is gone, so plan for draining the backlog, not just waiting for the
  dependency to recover.
interview: >-
  Recovery can stay broken after the original fault ends, because queued work
  keeps the system overloaded. Use short wait limits and capped retries so the
  backlog clears on its own, and have a tested way to flush it.
source: 'https://www.githubstatus.com/incidents/qn8mfv6q5hlx'
sourceLabel: GitHub Status incident report
source_quote: >-
  The proxy remained saturated after the database resumed processing, causing
  requests to fail or time out.
archive_url: ''
date_added: '2026-12-18'
last_verified: '2026-12-18'
verified: false
---
