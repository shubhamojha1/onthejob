---
id: github-2026-actions-webhooks-retry-storm
company: GitHub
title: Retry storm stalls GitHub Actions and webhooks
year: 2026
date: '2026-12-02'
duration: ~3.7 h to Actions recovery; notifications ~7 h
classes:
  - cascade
  - thundering-herd
  - resource-exhaustion
patterns:
  - aggressive-retries
  - missing-capacity-headroom
  - unreplayable-events
impact: >-
  GitHub Actions runs were delayed or never started for roughly four hours, and
  webhooks, notifications, search, code scanning, and Projects lagged, with some
  push and pull request events lost for good.
trigger: Connections to an internal service that manages database load began failing.
mechanism: >-
  Failed connections triggered automatic retries that multiplied the traffic
  hitting the service, background jobs backed up behind it, and the saturated
  system cascaded into Actions, notifications, webhooks, and other features.
lesson: >-
  Retries must be capped and spaced out, because retrying aggressively against a
  struggling dependency adds load and slows its recovery.
interview: >-
  Retrying harder against a struggling service makes it recover more slowly. Cap
  retries and use exponential backoff with a random delay, so failures don't
  multiply into a traffic flood.
source: 'https://www.githubstatus.com/incidents/121bhnw0ptrb'
sourceLabel: GitHub Status incident report
source_quote: >-
  The contributing factor to this incident was a combination of under
  provisioned infrastructure and aggressive retries policies that combined
  saturated the system.
archive_url: ''
date_added: '2026-12-18'
last_verified: '2026-12-18'
verified: false
---
