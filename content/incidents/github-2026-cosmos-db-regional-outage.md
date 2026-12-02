---
id: github-2026-cosmos-db-regional-outage
company: GitHub
title: 'Azure Cosmos DB Outage Stalls Actions, Pages, Copilot'
year: 2026
date: '2026-11-11'
duration: 57 min
classes:
  - dependency
  - config-change
patterns:
  - single-region-dependency
  - latent-race-condition
  - untested-failover
  - shared-upstream-blast-radius
impact: >-
  For nearly an hour, almost every GitHub Actions run started in a ~37-minute
  window was delayed or failed (about 3.4 million partially created runs), Pages
  deployments stopped entirely, Copilot code review volume fell by roughly 87%,
  and webhook requests failed at a high rate in the Central US data residency
  stamp.
trigger: >-
  Microsoft pushed a configuration change to Azure Cosmos DB gateways in the
  Central US region.
mechanism: >-
  The gateway config change hit a dormant race condition under a particular
  heavy-traffic pattern, so gateways crashed and failed health probes; the
  Cosmos DB accounts behind several GitHub services became unreachable, which
  stalled Actions workflow creation, Pages builds, webhook recording, and
  Copilot features; GitHub services did not fail over to another region, so
  recovery waited on Microsoft rolling back the change, after which a queued
  Actions backlog drained and millions of half-created runs needed cleanup.
lesson: >-
  A managed database in one region is still a single point of failure, so
  cross-region failover must be exercised regularly and cleanup tooling for
  half-finished work must exist before the outage, not after.
interview: >-
  A cloud provider's regional outage is your outage unless you have planned for
  it. Practice switching each critical database to another region on a schedule,
  and keep a tested tool for clearing stuck jobs afterward.
source: 'https://www.githubstatus.com/incidents/dvy0t3mvh1lg'
sourceLabel: GitHub Status incident report
source_quote: >-
  The disruption was caused by an Azure Cosmos DB regional outage affecting
  database accounts used by these services.
archive_url: ''
date_added: '2026-12-02'
last_verified: '2026-12-02'
verified: false
---
