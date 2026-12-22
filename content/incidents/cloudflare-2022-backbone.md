---
id: cloudflare-2022-backbone
company: Cloudflare
title: "A backbone change crushed 19 data centers"
year: 2022
date: "2022-06-21"
duration: "1 h 15 min"
duration_minutes: 75
classes:
  - config-change
  - bad-deploy
patterns:
  - routing-change
impact: "19 of Cloudflare's busiest data centers dropped offline at once, hitting a large share of global traffic."
cause: "Routing-policy change withdrew routes at the busiest data centers"
trigger: "A routing-policy change made during a long-running project to increase backbone resilience."
mechanism: "An incorrect change to how traffic was routed withdrew routes and concentrated load, taking the busiest sites down together — ironically, during resilience work."
lesson: "A staged rollout only protects you if an early stage includes the riskiest sites. Here the busiest architecture came last, so the first real test was the outage."
interview: "Network changes need the same safety checks as code. Roll them out gradually and watch for failures."
source: "https://blog.cloudflare.com/cloudflare-outage-on-june-21-2022/"
sourceLabel: "Cloudflare blog"
source_quote: ""
archive_url: ""
date_added: "2026-06-23"
verified: true
---
