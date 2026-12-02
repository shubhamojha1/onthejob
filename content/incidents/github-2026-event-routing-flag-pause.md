---
id: github-2026-event-routing-flag-pause
company: GitHub
title: Missing Feature Flags Pause GitHub Event Delivery
year: 2026
date: '2026-11-04'
duration: ~1.5 h (two windows)
classes:
  - config-change
  - bad-deploy
patterns:
  - fail-closed-on-missing-flag
  - incomplete-rollback
  - silent-pipeline-stall
impact: >-
  For about 95 minutes across two windows, GitHub Actions runs and job status
  updates lagged by up to 25 minutes, Pages deployments fell to roughly 4% of
  normal, webhook deliveries fell to about 58%, and Code Scanning and Copilot
  coding agent work was delayed.
trigger: >-
  A configuration change to an internal event-routing service relied on feature
  flags that had not been set up correctly.
mechanism: >-
  The routing service treated the misconfigured or missing flags as a reason to
  halt, pausing several event streams. Downstream products like Actions, Pages,
  Webhooks, and Code Scanning then stopped receiving the events they depend on.
  Rolling back the configuration restored delivery, but the underlying code
  change stayed in place, so a later deployment brought the fault back and
  caused a second outage window until a second rollback.
lesson: >-
  A service should preserve its current behavior when a feature flag is absent
  or invalid, and rollbacks must cover both config and code or the next deploy
  will reintroduce the failure.
interview: >-
  A missing setting should never stop a critical pipeline; it should fall back
  to the last known safe behavior. Add a pre-deploy check that every required
  flag exists and is owned by the right service.
source: 'https://www.githubstatus.com/incidents/xr3myzj7ms51'
sourceLabel: GitHub status page
source_quote: >-
  This incident was caused by a configuration change to an internal
  event-routing service that unexpectedly paused delivery of several event
  streams.
archive_url: ''
date_added: '2026-12-02'
last_verified: '2026-12-02'
verified: false
---
