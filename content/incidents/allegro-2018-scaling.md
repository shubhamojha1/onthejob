---
id: allegro-2018-scaling
company: Allegro
title: "A phone offer overwhelmed a cluster with room to spare"
year: 2018
date: "2018-07-18"
duration: "20 min"
duration_minutes: 20
classes:
  - config-change
  - thundering-herd
patterns:
  - capacity-too-slow-to-scale
  - unprepared-for-traffic-surge
summary: "Allegro, an online shopping site, went down for 20 minutes in July 2018, just as it put one hundred phones on sale for PLN 1. Its services had reserved more resources than they needed, so new instances could not start to handle the traffic."
affected:
  - "Allegro online store"
impact: "Allegro, an online shopping site, was unavailable for twenty minutes just as a special phone offer began."
cause: "Services reserved more resources than they needed, so new instances could not start"
trigger: "One hundred phones went on sale for PLN 1 each. That drew more traffic than Allegro expected, much of it from bots."
mechanism: "Each service instance reserves processor and memory for itself. A misconfiguration made some services reserve much more than they needed, so new instances could not start even though capacity sat idle. As responses slowed, the cluster also began shutting down instances that stopped reporting their health."
fix: "Engineers added more resources to the cluster and shut down some non-critical services to free CPU and memory. Allegro then became responsive again."
lesson: "Capacity you can't actually schedule isn't capacity. Test that autoscaling can really claim idle resources under real load."
contributing_factors:
  - "The autoscaler reacted too slowly, so engineers had to add capacity by hand."
  - "The cluster was shutting down slow instances while the autoscaler was adding new ones."
  - "Requests that timed out were repeated, which added to the load."
  - "One circuit breaker had its failure threshold set too high to trigger."
  - "Some backend services ran out of network connections."
  - "A direct link to the offer had been published ahead of time."
interview: "Capacity only helps if the scheduler can use it. Test that new instances can start during expected traffic spikes."
source: "https://blog.allegro.tech/2018/08/postmortem-why-allegro-went-down.html"
sourceLabel: "allegro.tech"
source_quote: ""
archive_url: "https://web.archive.org/web/20261029091942/https://blog.allegro.tech/2018/08/postmortem-why-allegro-went-down.html"
date_added: "2026-06-23"
verified: true
---
