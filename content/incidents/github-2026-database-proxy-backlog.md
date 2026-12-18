---
id: github-2026-database-proxy-backlog
company: GitHub
title: Database redeploys and reconnects overwhelm connection proxy
year: 2026
date: '2026-12-10'
duration: ~13 min
classes:
  - bad-deploy
  - thundering-herd
  - dependency
patterns:
  - reconnect-storm
  - connection-pool-backpressure
  - regional-config-drift
impact: >-
  About 1.7% of GitHub.com requests failed, with nearly all pull request review
  and comment submissions and about half of Git LFS and OAuth token requests
  failing, while Git operations were unaffected.
trigger: Repeated redeploys of a database tools package in one cloud region.
mechanism: >-
  Each redeploy briefly slowed database servers' disks because of a regional
  configuration difference → the connection proxy on one database cluster backed
  up → a Copilot settings service lost its cache and slowed, so requests timed
  out and restarted their workers → the workers reconnected to the databases
  while a routine deploy added more connections → the proxy backed up a third
  time and only a database failover recovered it.
lesson: >-
  Recovery traffic can cause a second outage, so limit how fast clients
  reconnect and avoid rolling out changes while a system is already degraded.
interview: >-
  Recovery traffic can turn a small slowdown into a full outage. Cap reconnect
  rates after timeouts, and pause deploys while a system is degraded.
source: 'https://www.githubstatus.com/incidents/07jlls0lbzmr'
sourceLabel: GitHub status incident report
source_quote: >-
  Because of a specific difference in how our database servers in one cloud
  region are configured, each redeploy of a tools package briefly slowed their
  operating system disks.
archive_url: ''
date_added: '2026-12-18'
last_verified: '2026-12-18'
verified: false
---
