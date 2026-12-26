---
id: github-2026-git-background-overload
company: GitHub
title: Background Work Overloads Shared Git Infrastructure
year: 2026
date: '2026-11-10'
duration: ~3 h
classes:
  - resource-exhaustion
  - bad-deploy
patterns:
  - background-work-starves-foreground
  - missing-workload-isolation
  - shared-backend-contention
impact: >-
  For roughly three hours, GitHub users saw slow or failing repository pages,
  delayed pull request updates and merges, and Actions delays on about 1.8% of
  events (peaking near 7%), with around 0.09% of PR-triggered workflows never
  starting.
trigger: >-
  Recently shipped changes, including a merge-processing optimization and
  expanded background repository analysis, increased the load placed on the Git
  storage backend.
mechanism: >-
  Extra background analysis and costlier pull request merge computation ran on
  the same shared Git infrastructure that serves customer requests → that
  infrastructure became overloaded → interactive Git operations, page loads, and
  PR synchronization slowed or failed → PR events that start Actions workflows
  were delayed or dropped → recovery required disabling the optimization,
  pausing background jobs, and shedding lower-priority traffic (including
  anonymous access to commit pages).
lesson: >-
  When background jobs share infrastructure with user-facing requests, enforce
  per-workload concurrency limits and keep a tested way to shed background load
  quickly, so new features cannot quietly consume the capacity interactive
  traffic depends on.
interview: >-
  Keep background jobs from starving the work users are waiting on. Give each
  type of workload its own capacity limit, and have a ready switch to pause
  background processing when the shared system gets busy.
source: 'https://www.githubstatus.com/incidents/hnf21m9jkl3c'
sourceLabel: GitHub status page
source_quote: >-
  Recent changes increased background processing and the work required to
  compute pull request merges, adding pressure to the same systems used by
  customer-facing requests.
archive_url: ''
date_added: '2026-12-02'
last_verified: '2026-12-02'
verified: false
---
