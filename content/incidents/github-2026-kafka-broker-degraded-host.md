---
id: github-2026-kafka-broker-degraded-host
company: GitHub
title: Silent Kafka broker slowdown stalls webhooks and Actions
year: 2026
date: '2026-11-09'
duration: ~2 h 17 min
classes:
  - dependency
  - cascade
patterns:
  - gray-failure
  - silent-metric-loss
  - stale-event-drop
  - slow-node-stalls-cluster
impact: >-
  Across GitHub, roughly a quarter of webhook deliveries (peaking at 30%) were
  delayed by up to 3.5 hours, some Actions workflow runs never started, and
  Dependabot and dependency graph updates lagged during a degradation of one job
  queue cluster.
trigger: >-
  A host underlying one Kafka broker in a job queue cluster had been running
  degraded since November 7, slowing that broker until it stalled the cluster on
  November 9.
mechanism: >-
  Degraded host slowed one Kafka broker → the broker also stopped emitting the
  metrics that alerting depended on, so the problem went unnoticed for two days
  → the slow broker eventually stalled the whole job queue cluster → webhook,
  Actions, and Dependabot jobs backed up → Actions discarded trigger events
  older than 30 minutes, so some workflows never ran → removing the broker from
  service restored throughput and the backlog drained.
lesson: >-
  A node that goes quiet should be treated as unhealthy, because alerts built
  only on the metrics a component reports itself will miss failures that also
  stop that reporting.
interview: >-
  Treat missing health data as a warning sign, not as good news. Add an alert
  that fires when a server stops sending metrics or falls noticeably behind its
  peers, so a slow node can be pulled before it drags down the rest.
source: 'https://www.githubstatus.com/incidents/xxb3l2bm76dr'
sourceLabel: GitHub status page
source_quote: >-
  The broker stopped reporting the metrics our alerts rely on, so we did not
  identify it until it stalled the cluster on November 9.
archive_url: ''
date_added: '2026-12-02'
last_verified: '2026-12-02'
verified: false
---
