---
id: github-2026-actions-region-migration-capacity
company: GitHub
title: Actions Region Cutover Exceeds New Capacity Limits
year: 2026
date: '2026-11-09'
duration: 52 min
classes:
  - bad-deploy
  - resource-exhaustion
patterns:
  - unvalidated-target-capacity
  - all-at-once-traffic-shift
  - rate-limit-rejection
  - stuck-job-residue
impact: >-
  For 52 minutes, an average of 28% of GitHub Actions workflow runs (peaking at
  65%) failed to start, update, or report status, with knock-on degradation to
  Webhooks, Pages, and Copilot code review.
trigger: >-
  After a core Actions database was migrated from GitHub's datacenter to a new
  cloud region, Actions service traffic was moved over to that region.
mechanism: >-
  The traffic arriving in the new region exceeded its provisioned capacity and
  configured rate limits, so a share of requests was rejected, which caused
  workflow updates to fail; services that depend on Actions degraded as a
  result, and after recovery some jobs stayed stuck and occupied concurrency
  slots until they were released.
lesson: >-
  Before cutting traffic over to a new region, confirm that its capacity and
  rate limits can absorb peak production load, and move traffic in small
  increments that you can quickly reverse.
interview: >-
  Never assume a new environment can take full production load on day one. Shift
  traffic in small steps and check capacity and rate limits at each step before
  going further.
source: 'https://www.githubstatus.com/incidents/tp8cghg7tlc4'
sourceLabel: GitHub status page
source_quote: >-
  The volume of requests exceeded the capacity and rate limits configured there,
  so a portion of requests were rejected and workflow updates failed.
archive_url: ''
date_added: '2026-12-02'
last_verified: '2026-12-02'
verified: false
---
