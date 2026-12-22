---
id: github-2026-actions-runner-cert-expiry
company: GitHub
title: "An expired certificate cut off GitHub Actions runners"
year: 2026
date: '2026-07-19'
duration: 4 h 50 min
duration_minutes: 290
classes:
  - dependency
  - thundering-herd
  - cascade
patterns:
  - cert-expiry-outage
  - reconnect-storm
  - cascading-latency-to-adjacent-services
  - insufficient-expiry-alerting
  - missing-retry-circuit-breaker
summary: "GitHub's self-hosted and larger Actions runners could not connect for 4 hours 50 minutes in July 2026, so jobs were delayed or failed. An internal security certificate had expired."
affected:
  - "Actions"
  - "API requests"
  - "Issues"
  - "Pages"
impact: "Self-hosted and larger GitHub Actions runners could not connect, so jobs were delayed or failed. The API, Issues and Pages also had problems, and API requests took 3-4 seconds longer on average."
cause: "Internal security certificate for runner connections expired"
trigger: "A certificate used by some internal services expired because of a failure in how certificates were managed."
mechanism: "Without a valid certificate, the affected runners could not connect to GitHub. Their reconnection traffic then put extra load on GitHub's APIs, which slowed down and returned more errors. Replacing the certificate restored connections, and the waiting jobs were worked through."
fix: "GitHub replaced the expired certificate, then worked through the backlog of queued workflows."
lesson: "Renew certificates automatically, and have a separate alert for when that fails. Limit reconnection attempts so they cannot overload shared systems."
timeline:
  - at: "2026-07-19 23:05"
    event: "Runners could no longer connect."
    failure: true
  - at: "2026-07-19 23:34"
    event: "GitHub posted its first public notice."
  - at: "2026-07-19 23:57"
    event: "GitHub said it had found the cause."
  - at: "2026-07-20 02:45"
    event: "Recovery began."
  - at: "2026-07-20 03:55"
    event: "The waiting jobs were cleared and delays returned to normal."
contributing_factors:
  - "Monitoring did not reliably warn about certificates nearing expiry."
  - "Reconnecting runners were not held back enough to protect other APIs."
interview: "Renew certificates automatically and alert before they expire. Slow reconnection attempts so one expiry does not overload shared APIs."
source: 'https://www.githubstatus.com/incidents/8vfyvq16hzh9'
sourceLabel: GitHub Status incident report
source_quote: >-
  The incident was caused by a certificate lifecycle management failure in a
  subset of internal services, resulting in an SSL certificate expiration that
  disrupted runner connectivity.
archive_url: "https://web.archive.org/web/20261125120855/https://www.githubstatus.com/incidents/8vfyvq16hzh9"
date_added: '2026-07-25'
verified: true
---
