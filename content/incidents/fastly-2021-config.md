---
id: fastly-2021-config
company: Fastly
title: "One customer's config, the whole CDN down"
year: 2021
date: "2021-06-08"
duration: "2 h 48 min"
duration_minutes: 168
classes:
  - config-change
  - bad-deploy
patterns:
  - latent-bug
  - customer-triggered
  - global-blast-radius
summary: "85% of Fastly's network returned errors worldwide in June 2021. One customer had made a valid configuration change that set off a hidden software bug."
affected:
  - "sites delivered by Fastly"
impact: "85% of Fastly's network returned errors worldwide. Within 49 minutes, 95% of the network was operating normally again."
cause: "Valid customer configuration change triggered a latent software bug"
trigger: "A valid customer configuration change triggered a hidden bug from a software deployment that began weeks earlier."
mechanism: "The bug did nothing until a customer configuration met its specific conditions. When one did, 85% of the network began returning errors."
fix: "Fastly found the configuration that set off the bug and disabled it, and 95% of its network was normal within 49 minutes. It began rolling out a permanent fix later the same day."
lesson: "A latent bug can sit quiet until ordinary input you don't control wakes it. That input is part of your test matrix."
timeline:
  - at: "2021-05-12"
    event: "A software deployment began that introduced the bug."
  - at: "2021-06-08 09:47"
    event: "Global disruption began."
    failure: true
  - at: "2021-06-08 09:48"
    event: "Fastly monitoring identified the disruption."
  - at: "2021-06-08 09:58"
    event: "A status post was published."
  - at: "2021-06-08 10:27"
    event: "Engineers identified the customer configuration that triggered the bug."
  - at: "2021-06-08 10:36"
    event: "Affected services began to recover."
  - at: "2021-06-08 11:00"
    event: "Most services had recovered."
  - at: "2021-06-08 12:35"
    event: "The incident was mitigated."
  - at: "2021-06-08 17:25"
    event: "Deployment of a permanent fix began."
detection: "Fastly monitoring identified the disruption within one minute."
contributing_factors:
  - "Quality assurance and testing had not caught the bug."
interview: "Replay real customer configurations in staging to find bugs that ordinary test inputs miss."
source: "https://www.fastly.com/blog/summary-of-june-8-outage"
sourceLabel: "Fastly blog"
source_quote: ""
archive_url: "https://web.archive.org/web/20261122041741/https://www.fastly.com/blog/summary-of-june-8-outage"
date_added: "2026-06-23"
verified: true
---
