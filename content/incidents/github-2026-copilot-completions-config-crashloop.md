---
id: github-2026-copilot-completions-config-crashloop
company: GitHub
title: Copilot Completions Crash-Loop from Account Config Change
year: 2026
date: '2026-11-24'
duration: ~2 h 5 min
classes:
  - config-change
  - bad-deploy
patterns:
  - global-config-push
  - crash-loop
  - missing-staged-rollout
  - config-incompatibility
impact: >-
  For roughly two hours, Copilot inline code completions and Next Edit
  Suggestions in IDEs were degraded in every region, with about a third of
  requests failing on average and over half failing at peak.
trigger: >-
  An account-level configuration change was applied that the custom models
  powering Copilot completions and Next Edit Suggestions could not handle.
mechanism: >-
  The incompatible setting reached model backends in all regions at once → those
  backends crash-looped and refused requests → completion and edit-suggestion
  calls from IDEs failed at rates up to roughly 52% → engineers began rolling
  back the setting about 85 minutes after onset, errors fell under 1% within
  half an hour, and full recovery followed ten minutes later.
lesson: >-
  Configuration that is shared across every deployment of a service needs the
  same per-deployment validation and staged rollout as code, otherwise one
  incompatible setting becomes a simultaneous global outage.
interview: >-
  Treat config changes like code deploys and roll them out one deployment at a
  time. Check that each deployment stays healthy before the change moves on to
  the next one.
source: 'https://www.githubstatus.com/incidents/m0wx9qml7yjh'
sourceLabel: GitHub status page
source_quote: >-
  The incident was caused by an account-level configuration change that was
  incompatible with the custom models serving these features.
archive_url: ''
date_added: '2026-12-02'
last_verified: '2026-12-02'
verified: false
---
