---
id: github-2026-actions-rate-limit-retry-storm
company: GitHub
title: Rate-limit retries amplify failed Actions region migration
year: 2026
date: '2026-11-09'
duration: ~52 min
classes:
  - cascade
  - thundering-herd
patterns:
  - retry-without-backoff
  - unverified-limits-after-migration
impact: >-
  For about 52 minutes, GitHub Actions runs failed to start or showed wrong
  statuses, with up to 65% of runs affected, and dependent services such as
  webhooks, Pages, Copilot code review, and Enterprise Importer were degraded.
trigger: >-
  A staged move of a core Actions database's traffic to a new cloud region,
  where the rate limits and capacity had been set too low for the new region's
  counting scope.
mechanism: >-
  Requests exceeded the new region's limits and were rejected → clients treated
  the rejections as retryable but not as failures and kept retrying immediately
  → the extra retry traffic pushed the region further over its limits → more
  requests were rejected and many runs failed, along with dependent services.
lesson: >-
  Clients must back off when they receive rate-limit rejections, and limits must
  be verified in the destination environment before traffic moves.
interview: >-
  When a system says it is overloaded, retries should slow down, not speed up.
  Before moving traffic somewhere new, check that its limits and capacity match
  what the old location had.
source: >-
  https://blog.github.com/news-insights/company-news/github-availability-report-november-2026/
sourceLabel: GitHub Blog
source_quote: >-
  Our services retried those requests, but they did not treat rate-limit
  responses as failures, causing them to keep retrying rather than backing off.
archive_url: ''
date_added: '2026-12-18'
last_verified: '2026-12-18'
verified: false
---
