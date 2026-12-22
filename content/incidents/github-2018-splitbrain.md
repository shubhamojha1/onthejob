---
id: github-2018-splitbrain
company: GitHub
title: "43 seconds that cost 24 hours"
year: 2018
date: "2018-10-21"
duration: "24h 11m"
duration_minutes: 1451
classes:
  - split-brain
  - automation-misfire
patterns:
  - automated-failover
  - cross-region
  - async-replication
impact: "A day of stale, read-only metadata; webhooks and Pages builds frozen; manual write reconciliation afterward."
cause: "43-second network partition during optical-equipment maintenance"
trigger: "A 43-second network partition between the US-East hub and the primary data center during optical-equipment maintenance."
mechanism: "Orchestrator (Raft-based MySQL failover) promoted West-Coast primaries. When the link healed, East and West had each accepted writes the other lacked — divergence. Cross-country latency then made the app unusable."
lesson: "Automated failover that reacts faster than your network heals can manufacture split-brain. Tune failover to application topology, not just node liveness."
interview: "During a network split, decide whether consistency or availability matters more, and account for data loss from delayed replication."
source: "https://github.blog/news-insights/company-news/oct21-post-incident-analysis/"
sourceLabel: "The GitHub Blog"
source_quote: ""
archive_url: ""
date_added: "2026-06-23"
verified: true
---
