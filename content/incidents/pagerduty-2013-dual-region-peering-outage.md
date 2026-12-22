---
id: pagerduty-2013-dual-region-peering-outage
company: PagerDuty
title: "Two AWS regions failed together and stopped alerts"
year: 2013
date: '2013-04-13'
duration: "35 min"
duration_minutes: 35
classes:
  - dependency
patterns:
  - shared-failure-domain
  - quorum-loss
  - hidden-topology-assumption
summary: "PagerDuty sent no alerts at all for 18 minutes in April 2013, after 17 minutes of slow and failed ones. A failing network link was shared by two of the three sites it used, so both went offline."
affected:
  - "alert notifications"
impact: "PagerDuty sent no alerts at all for 18 minutes. For 17 minutes before that, alerts were slow and some failed."
cause: "A network link shared by two AWS regions failed, taking both offline"
trigger: "A network link in Northern California began to fail. Two of the three sites PagerDuty used both depended on it."
mechanism: "PagerDuty was built to survive losing one of its three sites, not two. With two cut off, the servers that send alerts could not agree with each other over the slow network, so they stopped. A configuration mistake then slowed the recovery."
fix: "Alerts started again once enough of PagerDuty's servers could agree with each other, and the queued ones were then sent. During the outage, engineers restarted most of the failed processes by hand."
lesson: "Check that your sites really are independent, including their network links. Different region names do not prove it."
timeline:
  - at: "2013-04-13 14:57"
    event: "The shared network link began to fail."
  - at: "2013-04-13 15:11"
    event: "An on-call engineer was alerted to a failing server."
  - at: "2013-04-13 15:18"
    event: "Alerts were slowing down and some were failing."
  - at: "2013-04-13 15:35"
    event: "PagerDuty could no longer send any alerts."
    failure: true
  - at: "2013-04-13 15:53"
    event: "Alerts started going out again."
  - at: "2013-04-13 16:23"
    event: "The network link recovered."
detection: "An on-call engineer was alerted to a failing server 14 minutes after the network trouble began."
contributing_factors:
  - "Some systems did not record enough detail to find the problem."
  - "Failed processes had to be restarted by hand."
  - "The team could not easily see the state of connections between servers."
interview: "Do not assume cloud regions fail independently. Test that one region can fail without breaking the other."
source: >-
  https://web.archive.org/web/20211019062735/https://www.pagerduty.com/blog/outage-post-mortem-april-13-2013/
sourceLabel: PagerDuty blog (archived)
source_quote: >-
  However, we have since learned that two of the datacenters shared a common
  peering point.
archive_url: ""
date_added: '2026-07-04'
verified: true
---
