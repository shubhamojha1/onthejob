---
id: slack-2021-herd
company: Slack
title: "The first-Monday thundering herd"
year: 2021
date: "2021-01-04"
duration: "~3 h 45 min"
duration_minutes: 225
classes:
  - thundering-herd
  - cascade
patterns:
  - retry-amplification
  - health-check-misjudgment
  - capacity-too-slow-to-scale
  - tooling-shared-fate
  - misleading-metric
summary: "Slack went down for about two hours in January 2021, on the first working Monday of the year, and then ran slowly. Traffic jumped after the holidays, and part of its AWS network did not scale up fast enough."
affected:
  - "Slack"
impact: "Slack went down on the first working Monday of the year for about two hours. It then ran slowly, with more errors than usual, until its network recovered."
cause: "Post-holiday traffic spike arrived before AWS Transit Gateways scaled up"
trigger: "Traffic jumped after the holidays, and one of the AWS Transit Gateways linking Slack's networks did not scale up fast enough and became overloaded."
mechanism: "Lost packets made web servers wait longer for their backends until the web tier was saturated. Autoscaling then tried to add 1,200 servers in 14 minutes. That overwhelmed the service that prepares new servers, so most of them could not take traffic."
fix: "Slack repaired the system that sets up new servers, and enough of them joined to handle traffic again. AWS then increased the network capacity by hand, and error rates returned to normal."
lesson: "Demand can outrun autoscaling. Pre-scale for known surges and make health checks resilient to transient loss so they don't amplify the failure."
timeline:
  - at: "2021-01-04 14:57"
    event: "Slack was still up, but only 99% of messages were being sent successfully."
  - at: "2021-01-04 15:00"
    event: "The hourly traffic peak met a degraded network and saturated the web tier. Slack became unavailable."
    failure: true
  - at: "2021-01-04 15:01"
    event: "Autoscaling began trying to add 1,200 web servers over 14 minutes."
  - at: "2021-01-04 16:15"
    event: "The provisioning service was working again and healthy servers began to join (approximate time)."
  - at: "2021-01-04 17:15"
    event: "Slack was degraded rather than down (approximate time)."
  - at: "2021-01-04 18:40"
    event: "Extra capacity for the Transit Gateways was in place everywhere, and error rates and latency returned to normal."
detection: "An external monitoring service paged Slack about rising error rates. Slack's own dashboards and alerts failed soon after."
contributing_factors:
  - "Dashboards and alerting depended on the same Transit Gateways that were overloaded."
  - "Waiting threads lowered CPU use, so autoscaling first removed web servers."
  - "The provisioning service hit its open files limit and an AWS quota."
  - "Half-provisioned servers used up the autoscaling group's size limit."
  - "Client caches were cold after the holidays, so each client pulled more data than usual."
interview: "Prepare capacity for predictable spikes. Make health checks tolerate brief network failures so they do not remove healthy servers."
source: "https://slack.engineering/slacks-outage-on-january-4th-2021/"
sourceLabel: "Slack Engineering"
source_quote: ""
archive_url: "https://web.archive.org/web/20261219035807/https://slack.engineering/slacks-outage-on-january-4th-2021/"
date_added: "2026-06-23"
verified: true
---
