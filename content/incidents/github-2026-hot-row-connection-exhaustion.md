---
id: github-2026-hot-row-connection-exhaustion
company: GitHub
title: Hot database row starves primary of connections
year: 2026
date: '2026-11-04'
duration: ~2 h
classes:
  - resource-exhaustion
patterns:
  - hot-row-contention
  - connection-pool-exhaustion
  - metastable-failure
impact: >-
  For about two hours GitHub.com write operations failed intermittently, with up
  to 20% of pull request writes, about 10% of issue edits, SSH pushes, API calls
  and some Actions runs affected, and nearly 4% of all requests failing at peak.
trigger: >-
  Many simultaneous updates targeted a single database record, causing lock
  contention on one primary database.
mechanism: >-
  Contention on the single record held every available connection to the
  primary, so requests queued in the database connection layer. When the
  contention ended, the queued backlog kept the connection layer saturated in a
  self-sustaining overload. Write paths across pull requests, issues, Git
  pushes, the API and Actions kept timing out until engineers failed over to a
  fresh primary host.
lesson: >-
  An overload can outlive its cause once queued work keeps a shared layer
  saturated, so systems need ways to shed or drain backlog and operators need a
  fast, practiced path to reset the bottleneck.
interview: >-
  Removing the cause of an overload does not always end it, because a pile of
  waiting requests can keep the system stuck. Cap queue sizes and time out
  waiting requests so a backlog drains itself instead of lingering.
source: 'https://www.githubstatus.com/incidents/smtdswd1h2w4'
sourceLabel: GitHub Status incident report
source_quote: >-
  Although that contention cleared, the backlog of waiting requests kept our
  database connection layer overloaded, and it did not recover on its own.
archive_url: ''
date_added: '2026-12-02'
last_verified: '2026-12-02'
verified: false
---
