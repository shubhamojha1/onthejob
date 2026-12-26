---
id: github-2026-event-streaming-reconnect-oom
company: GitHub
title: Reconnect storm exhausts event streaming memory
year: 2026
date: '2026-10-21'
duration: 6 h
classes:
  - thundering-herd
  - resource-exhaustion
  - cascade
patterns:
  - missing-retry-backoff
  - reconnect-storm
  - hot-shard
  - shared-blast-radius
  - backlog-drain-lag
impact: >-
  For six hours, GitHub's internal event streaming platform degraded globally,
  delaying pull request updates, push webhooks, and push-triggered Actions by up
  to 33 minutes, blocking some check-gated merges and deploys, and delaying
  audit log events by up to two hours.
trigger: >-
  Clients of the internal event streaming platform reconnected repeatedly
  without enough backoff, piling load onto a subset of servers.
mechanism: >-
  Aggressive client reconnects concentrated load into hotspots → affected
  streaming servers ran out of memory → event processing stalled for pull
  requests, webhooks, Actions status updates, and audit logs → backlogs built up
  and took hours to drain after engineers moved heavy workloads to quieter
  servers and added capacity.
lesson: >-
  Reconnect logic is load-generating code: without exponential backoff and
  jitter, a brief server wobble turns every client into an attacker, and a
  single shared cluster lets that surge stall every downstream product at once.
interview: >-
  Clients that reconnect instantly can overwhelm the servers they depend on. Add
  exponential backoff with random jitter to every reconnect loop, and split
  shared infrastructure into smaller isolated clusters.
source: 'https://www.githubstatus.com/incidents/nms1dpzmh9d9'
sourceLabel: GitHub Status incident report
source_quote: >-
  This was due to servers in the platform running out of memory caused by client
  reconnections without sufficient retry backoff.
archive_url: ''
date_added: '2026-12-02'
last_verified: '2026-12-02'
verified: false
---
