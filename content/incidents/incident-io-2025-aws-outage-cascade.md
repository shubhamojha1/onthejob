---
id: incident-io-2025-aws-outage-cascade
company: incident.io
title: "An AWS outage hit incident.io through its suppliers"
year: 2025
date: '2025-10-20'
duration: "~10 h 20 min"
duration_minutes: 620
classes:
  - dependency
  - cascade
patterns:
  - hidden-third-party-dependency
  - shared-queue-capacity
  - deployment-pipeline-dependency
  - dead-tuple-index-bloat
  - compounding-failures
summary: "Phone and text alerts from incident.io were delayed for about two hours in October 2025, some sign-ins failed, and its Scribe note taker could not join new calls. A major AWS outage had taken down the suppliers behind them."
affected:
  - "phone and SMS alerts"
  - "sign-in"
  - "Scribe"
impact: "Phone and text alerts were delayed for about two hours, and other alerts were affected too. Some sign-ins failed, and the Scribe note taker could not join new calls during two periods."
cause: "AWS outage took down several suppliers that incident.io relied on"
trigger: "A major AWS outage began at 07:11 UTC. It took down suppliers that incident.io used for phone alerts, sign-in and transcription."
mechanism: "Phone and text alerts took up to 30 seconds each to fail. They shared capacity with other alerts, so those were held up too. Engineers had a fix ready within ten minutes, but could not release it because their build system needed a file from Docker, which also runs on AWS. Adding workers slowed things further."
fix: "Phone alerts and sign-in depended on suppliers that recovered during the day. For Scribe, incident.io and its supplier added a way to switch to another AWS region, and it was joining calls again that evening."
lesson: "Find out which cloud each of your suppliers runs on. Make sure you can still release a fix when that cloud is down."
timeline:
  - at: "2025-10-20 07:11"
    event: "The AWS outage began."
  - at: "2025-10-20 07:17"
    event: "Some sign-ins began to have problems."
    failure: true
  - at: "2025-10-20 07:21"
    event: "An on-call engineer was alerted to failing texts and phone calls."
  - at: "2025-10-20 09:26"
    event: "The phone and text supplier recovered."
  - at: "2025-10-20 09:45"
    event: "Docker partly recovered, so engineers could release code again."
  - at: "2025-10-20 17:37"
    event: "The transcription supplier recovered after a second failure."
detection: "An on-call engineer was alerted to a high rate of failed texts and phone calls."
contributing_factors:
  - "Different kinds of alert shared the same capacity."
  - "Nobody had noticed that releasing code depended on AWS."
  - "A database index filled with old entries, which slowed the search for the next alert."
  - "An emergency traffic limit reached only the 10 busiest customers."
interview: "Keep alerting and deployment fallbacks on independent providers. Otherwise, the same outage can block both paging and the fix."
source: 'https://incident.io/blog/service-disruption-october-20th-2025'
sourceLabel: incident.io Engineering Blog
source_quote: >-
  It was immediately clear the failing telecom requests, combined with our
  client retry mechanisms were resulting in notification jobs taking up to 30s
  to process.
archive_url: "https://web.archive.org/web/20260618114137/https://incident.io/blog/service-disruption-october-20th-2025"
date_added: '2026-06-27'
verified: true
---
