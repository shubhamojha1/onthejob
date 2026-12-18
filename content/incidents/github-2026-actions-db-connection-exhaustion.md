---
id: github-2026-actions-db-connection-exhaustion
company: GitHub
title: GitHub Actions stalls as database connections exhaust
year: 2026
date: '2026-12-07'
duration: 48 min
classes:
  - resource-exhaustion
  - cascade
patterns:
  - retry-amplification
  - connection-pool-exhaustion
  - long-open-transactions
impact: >-
  Actions and Pages on github.com were degraded: most new workflow runs could
  not be queued for roughly the first 20 minutes, 13.8% of recorded runs were
  delayed, 0.06% failed, and Pages deployments fell about 96%, though existing
  sites stayed up.
trigger: >-
  A database routing component used to create workflow runs stalled and left
  transactions open.
mechanism: >-
  Stalled routing left transactions open → a brief lock on one database
  partition → because each run writes to several partitions, connections across
  all partitions filled → automatic retries kept those connections occupied
  after the original lock cleared → new runs could not be queued until incoming
  event processing was throttled and then gradually restored.
lesson: >-
  Retries that fire without backoff can keep a shared resource exhausted long
  after the fault that caused it has cleared.
interview: >-
  Retries should back off and limit how many run at once, or they can keep a
  shared resource full after the original problem is gone. Also set short
  timeouts on open database transactions so one stall cannot hold connections
  indefinitely.
source: 'https://www.githubstatus.com/incidents/53t083fsgv4t'
sourceLabel: GitHub Status
source_quote: >-
  A database routing component that Actions uses to create workflow runs stalled
  and left database transactions open.
archive_url: ''
date_added: '2026-12-18'
last_verified: '2026-12-18'
verified: false
---
