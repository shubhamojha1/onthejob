---
id: github-2026-copilot-upstream-credential
company: GitHub
title: Invalid upstream credential breaks Copilot model access
year: 2026
date: '2026-10-28'
duration: ~1 h 32 min
classes:
  - dependency
patterns:
  - credential-invalidation
  - non-retryable-upstream-errors
  - slow-detection
impact: >-
  Across Copilot Chat, CLI, Code Review, Coding Agent, Autofix and Code Quality,
  roughly 9.7% of requests to several GPT-family models and MAI Code 1.1 Flash
  failed over about an hour and a half, peaking near 37% at onset.
trigger: >-
  The credential GitHub used to authenticate with an upstream model provider
  stopped being valid.
mechanism: >-
  Requests to the provider were rejected for authentication → the rejections
  came back as non-retryable errors → every Copilot surface relying on the
  affected models returned failures → early updates blamed the provider itself,
  delaying the fix until the credential was swapped and the service redeployed.
lesson: >-
  Treat credentials for external providers as production dependencies, with
  tracked lifecycles, automated rotation, and alerts on authentication failures
  that are distinct from general provider errors.
interview: >-
  A broken key to an outside service can look like that service being down, so
  watch for login failures on their own. Rotate provider credentials
  automatically and alert as soon as authentication starts getting rejected.
source: 'https://www.githubstatus.com/incidents/l7ycmglmykgg'
sourceLabel: GitHub status page
source_quote: >-
  The errors happened because a credential that we use to authenticate with an
  upstream model provider became invalid.
archive_url: ''
date_added: '2026-12-02'
last_verified: '2026-12-02'
verified: false
---
