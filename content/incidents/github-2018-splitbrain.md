---
id: github-2018-splitbrain
company: GitHub
title: "43 seconds that cost 24 hours"
year: 2018
date: "2018-10-21"
duration: "24 h 11 min"
duration_minutes: 1451
classes:
  - split-brain
  - automation-misfire
patterns:
  - automated-failover
  - cross-region
  - async-replication
summary: "GitHub ran degraded for just over a day in October 2018, showing out-of-date and inconsistent information. A 43-second network cut during maintenance left its East Coast and West Coast databases each holding changes the other did not have."
affected:
  - "GitHub"
  - "webhooks"
  - "GitHub Pages"
impact: "GitHub ran degraded for just over a day, showing out-of-date and inconsistent information. Webhooks and Pages builds stopped for most of it."
cause: "43-second network partition during optical-equipment maintenance"
trigger: "Maintenance on optical equipment cut the link between the US East Coast network hub and the primary data center for 43 seconds."
mechanism: "Orchestrator, the automated MySQL failover tool, moved writes to the West Coast. When the link returned, each coast held writes the other lacked, so moving back was unsafe. Cross-country latency then made GitHub unusable for many users."
fix: "GitHub paused webhooks and Pages builds to protect data, then restored its East Coast databases from backups and let them catch up. Once they matched, it went back to its original setup and started on the queued work."
lesson: "Automated failover that reacts faster than your network heals can manufacture split-brain. Tune failover to application topology, not just node liveness."
timeline:
  - at: "2018-10-21 22:52"
    event: "Maintenance cut the link between the East Coast hub and data center for 43 seconds. Orchestrator moved database writes to the West Coast."
    failure: true
  - at: "2018-10-21 22:54"
    event: "Internal monitoring began alerting on numerous faults."
  - at: "2018-10-21 23:02"
    event: "Responders found many database clusters in an unexpected state."
  - at: "2018-10-21 23:07"
    event: "Deployments were locked to prevent further changes."
  - at: "2018-10-21 23:19"
    event: "Webhook delivery and Pages builds were paused to protect user data."
  - at: "2018-10-22 00:05"
    event: "Engineers began planning to restore from backups and resynchronise both sites."
  - at: "2018-10-22 00:41"
    event: "Backup restores were under way for all affected clusters."
  - at: "2018-10-22 11:12"
    event: "All database primaries were back on the East Coast, but many replicas were hours behind."
  - at: "2018-10-22 16:24"
    event: "Replicas were in sync and the original topology was restored."
  - at: "2018-10-22 16:45"
    event: "Work began on the backlog of over five million hook events and 80,000 Pages builds."
  - at: "2018-10-22 23:03"
    event: "The backlog was cleared and status returned to green."
detection: "Internal monitoring raised alerts two minutes after the partition. Eight minutes later, responders found that the database topology listed only West Coast servers."
contributing_factors:
  - "Orchestrator was configured in a way that allowed failover across regions, which the application could not support."
  - "Applications on the East Coast could not cope with cross-country latency on most database calls."
  - "Backups were stored remotely, so restoring multiple terabytes took hours."
  - "Write load rose as Europe and the US started work, slowing replica recovery."
interview: "During a network split, decide whether consistency or availability matters more, and account for data loss from delayed replication."
source: "https://github.blog/news-insights/company-news/oct21-post-incident-analysis/"
sourceLabel: "The GitHub Blog"
source_quote: ""
archive_url: "https://web.archive.org/web/20261117003053/https://github.blog/news-insights/company-news/oct21-post-incident-analysis/"
date_added: "2026-06-23"
verified: true
---
