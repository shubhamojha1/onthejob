---
id: cloudflare-2022-backbone
company: Cloudflare
title: "A routing change took 19 data centers offline"
year: 2022
date: "2022-06-21"
duration: "1 h 15 min"
duration_minutes: 75
classes:
  - config-change
  - bad-deploy
  - dns-bgp
patterns:
  - no-staged-rollout
summary: "19 of Cloudflare's busiest data centers went offline for 1 hour 15 minutes in June 2022, affecting 50% of all requests. A change to its routing policy had withdrawn the routes that lead to them."
affected:
  - "traffic through Cloudflare's network"
impact: "19 of Cloudflare's busiest data centers went offline. They are only 4% of its network, but the outage affected 50% of all requests."
cause: "Routing-policy change withdrew routes at the busiest data centers"
trigger: "A change to standardise the BGP information attached to some routes reached Cloudflare's busiest data centers."
mechanism: "The change reordered a routing policy so that a \"reject\" rule came before the rules for internal routes. Those routes were withdrawn, which cut off direct access to the sites and stopped their servers from reaching customer origins. An internal load balancer failed too, overloading smaller clusters."
fix: "Engineers used backup procedures to get back into the affected sites, then undid the change. That took longer because some of them overwrote each other's work."
lesson: "A staged rollout only protects you if an early stage includes the riskiest sites. Here the busiest architecture came last, so the first real test was the outage."
timeline:
  - at: "2022-06-21 03:56"
    event: "The change went to its first location without impact, because that site used the older architecture."
  - at: "2022-06-21 06:17"
    event: "The change reached the busiest locations, except those on the new architecture."
  - at: "2022-06-21 06:27"
    event: "The change reached the new-architecture sites and took 19 data centers offline."
    failure: true
  - at: "2022-06-21 06:32"
    event: "An internal incident was declared."
  - at: "2022-06-21 06:51"
    event: "Engineers changed one router to confirm the cause."
  - at: "2022-06-21 06:58"
    event: "The cause was understood and work on reverting the change began."
  - at: "2022-06-21 07:42"
    event: "The last revert finished, delayed by engineers undoing each other's changes."
  - at: "2022-06-21 08:00"
    event: "The incident was closed."
contributing_factors:
  - "The staged rollout did not reach a new-architecture site until its final step."
  - "The rollout steps were too large to catch the error before it hit every spine."
  - "The withdrawal made the affected sites harder for engineers to reach."
  - "Losing the internal load balancer sent smaller compute clusters as much traffic as the largest, overloading them."
interview: "Network changes need the same safety checks as code. Roll them out gradually and watch for failures."
source: "https://blog.cloudflare.com/cloudflare-outage-on-june-21-2022/"
sourceLabel: "Cloudflare blog"
source_quote: ""
archive_url: "https://web.archive.org/web/20260922124954/https://blog.cloudflare.com/cloudflare-outage-on-june-21-2022/"
date_added: "2026-06-23"
verified: true
---
