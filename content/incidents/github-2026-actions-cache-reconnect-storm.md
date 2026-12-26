---
id: github-2026-actions-cache-reconnect-storm
company: GitHub
title: Actions cache reconnect storm saturates shared network link
year: 2026
date: '2026-10-19'
duration: ~1.5 h
classes:
  - thundering-herd
  - cascade
patterns:
  - retry-storm
  - synchronized-reconnect
  - shared-link-contention
  - safeguard-in-shadow-mode
impact: >-
  For about an hour and a half, GitHub Actions, Pages deployments, and
  Actions-generated webhooks were degraded, with roughly 5% of hosted-runner
  jobs delayed, about 8% of Actions jobs API requests failing early on, and live
  updates and code search also briefly affected.
trigger: >-
  An internal Actions service for logs and run status hit connection timeouts to
  some of its cache servers in one cloud region, for reasons still under
  investigation.
mechanism: >-
  Every instance of the service reconnected simultaneously with no backoff → the
  flood of new connections saturated a network link shared between GitHub's data
  center and that cloud region → unrelated services on the same link were
  disrupted → Actions status, logs, checks, Pages, and webhooks backed up until
  traffic was moved off the affected caches and other services throttled their
  connections.
lesson: >-
  Reconnection logic needs jittered backoff and connection-rate limits that are
  actually enforced, because a fleet reconnecting in lockstep can saturate
  shared infrastructure and take down neighbours that had nothing to do with the
  original fault.
interview: >-
  When many servers lose a connection at once, they must not all retry at the
  same moment. Add random delays and a cap on how fast each service can open new
  connections.
source: 'https://www.githubstatus.com/incidents/8tzbpcnl75jp'
sourceLabel: GitHub status incident report
source_quote: >-
  An internal Actions service that stores logs and run status lost connections
  to some of its cache servers in one cloud region and immediately retried them
  from every server at once.
archive_url: ''
date_added: '2026-12-02'
last_verified: '2026-12-02'
verified: false
---
