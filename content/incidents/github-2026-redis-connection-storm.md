---
id: github-2026-redis-connection-storm
company: GitHub
title: Redis retry storm saturates cloud network gateway
year: 2026
date: '2026-10-30'
duration: ~1.5 h
classes:
  - thundering-herd
  - cascade
patterns:
  - aggressive-client-retries
  - no-jittered-backoff
  - shared-network-path
impact: >-
  For about 42 minutes, Actions workflows, Pages deployments, and webhook
  deliveries were delayed and code search and live updates threw errors, with
  some Actions queues taking until 19:23 UTC to fully drain.
trigger: >-
  Maintenance on a cloud network gateway that links an Actions service in
  GitHub's data center to Redis clusters in Azure's Central US region.
mechanism: >-
  The maintenance disrupted Redis connections → the Actions service's Redis
  client retried and reconnected aggressively → the flood of new connections
  saturated the gateway, causing roughly 90% of connection attempts to fail →
  other services routed over the same gateway degraded too → removing the
  affected resources from rotation stopped the storm and let the gateway
  recover.
lesson: >-
  Client retry behavior must be bounded with jittered backoff, short connect
  timeouts, and retry budgets, because a brief network blip can otherwise turn
  every client into a load generator that takes down shared infrastructure.
interview: >-
  A short network hiccup can become an outage if every client reconnects at
  once. Cap retries and spread them out with random delays so a recovering link
  isn't flooded.
source: 'https://www.githubstatus.com/incidents/pwxsjgnvrk6b'
sourceLabel: GitHub status page
source_quote: >-
  The service's Redis client retried aggressively and redialed those
  connections.
archive_url: ''
date_added: '2026-12-02'
last_verified: '2026-12-02'
verified: false
---
