---
id: datadog-2020-service-discovery-thundering-herd
company: Datadog
title: "Restarting a small cluster disrupted Datadog's US region"
year: 2020
date: '2020-09-24'
duration: "12 h 33 min"
duration_minutes: 753
classes:
  - thundering-herd
  - cascade
patterns:
  - uncached-nxdomain-amplification
  - control-plane-as-spof
  - hidden-coupling-through-migration
  - no-break-glass-automation
  - quorum-loss-from-overload
summary: "Datadog's US region was degraded for 12 hours 33 minutes in September 2020, and 60-90% of requests to its website failed. A flood of DNS requests broke the system its services use to find each other."
affected:
  - "Datadog website and API"
  - "logs"
  - "alerts"
  - "APM"
  - "infrastructure monitoring"
  - "network monitoring"
impact: "Datadog's US region was degraded, and 60-90% of requests to its website failed. Dashboards, alerts, logs and monitoring were at times slow, unreliable or switched off."
cause: "A flood of DNS requests broke the system services use to find each other"
trigger: "Engineers restarted a small cluster that measures delays. While it was gone, a much larger cluster kept asking where it was, raising DNS requests tenfold in ten seconds."
mechanism: "The flood overwhelmed the cluster that tracks where every service runs. Once saved DNS answers expired, services everywhere asked it at the same time and made things worse. Most services could not find the others they needed or load their settings. Adding servers did not help, because the overloaded ones could not admit new ones."
fix: "Engineers cut every client off from the overloaded system and let them back in a controlled way. Meanwhile, other teams changed their services to run without it."
lesson: "When a shared directory of services is overloaded, keep using its last known answers. Failing outright turns one local problem into a problem everywhere."
timeline:
  - at: "2020-09-24 14:27"
    event: "The US region began to degrade."
    failure: true
  - at: "2020-09-24 20:18"
    event: "The website and API had fully recovered."
  - at: "2020-09-25 01:00"
    event: "Alerts had fully recovered."
  - at: "2020-09-25 03:00"
    event: "APM, the last affected product, had fully recovered."
detection: "Teams opened an internal incident a few minutes after the larger cluster began failing. The public notice came about 20 minutes later."
contributing_factors:
  - "A faulty change a month earlier made the larger cluster depend on live DNS answers."
  - "Answers saying a service does not exist were not saved, so clients kept asking."
  - "Many of the usual repair tools depended on the system that had failed."
interview: "Recovery creates its own traffic spike. Reconnect clients gradually so service discovery stays available."
source: 'https://www.datadoghq.com/blog/2020-09-25-infrastructure-connectivity-issue/'
sourceLabel: Datadog Engineering Blog
source_quote: >-
  NXDOMAIN answers are not cached by the resolver to quickly propagate service
  deregistration throughout the infrastructure.
archive_url: "https://web.archive.org/web/20260308155614/https://www.datadoghq.com/blog/2020-09-25-infrastructure-connectivity-issue/"
date_added: '2026-06-27'
verified: true
---
