---
id: github-2026-copilot-model-provider-outage
company: GitHub
title: Copilot GPT model errors from upstream provider outage
year: 2026
date: '2026-11-09'
duration: 59 min
classes:
  - dependency
patterns:
  - single-endpoint-dependency
  - slow-traffic-failover
impact: >-
  Copilot requests to several GPT models saw elevated errors, with GPT-5.3
  Codex, GPT-5.6 Luna, and GPT-5.6 Sol hit hardest, averaging a 12.89% error
  rate and peaking at 55.24%, while models from other providers were unaffected.
trigger: An outage at one upstream model provider that served the affected GPT models.
mechanism: >-
  The upstream provider went down → requests routed to its GPT endpoints failed
  at high rates → Copilot did not move traffic, including long-lived sessions,
  to healthy endpoints quickly enough, and models relying on a single serving
  path had no fallback, so errors persisted until the provider recovered.
lesson: >-
  A dependency that serves through only one endpoint needs automatic rerouting
  to healthy alternatives, because retries alone keep traffic on the failing
  path.
interview: >-
  Don't let one upstream provider be a single point of failure. Track error
  rates per endpoint and shift traffic away automatically when they rise.
source: 'https://www.githubstatus.com/incidents/6jm5k16vyhfg'
sourceLabel: GitHub Status
source_quote: This was due to an outage at one of our upstream model providers.
archive_url: ''
date_added: '2026-12-07'
last_verified: '2026-12-07'
verified: false
---
