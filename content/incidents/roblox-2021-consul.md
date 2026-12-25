---
id: roblox-2021-consul
company: Roblox
title: "73 hours down via one coordination layer"
year: 2021
date: "2021-10-28"
duration: "73 h"
duration_minutes: 4380
classes:
  - resource-exhaustion
  - cascade
patterns:
  - shared-failure-domain
  - resource-contention
  - slow-manual-recovery
  - tooling-shared-fate
summary: "Roblox was completely down for 73 hours in October 2021. A new feature in Consul, the system its services use to find each other, slowed badly under unusually heavy load."
affected:
  - "the whole Roblox platform"
impact: "A 73-hour outage of the whole platform, which fifty million players use every day."
cause: "New Consul streaming feature plus unusual load caused write-path contention"
trigger: "A new Consul streaming feature met unusually high read and write load, which slowed the cluster that Roblox services use to find each other."
mechanism: "Writes to Consul were blocked for long periods, so servers struggled to connect to each other. Nomad and Vault relied on the same cluster. A separate flaw in BoltDB, which Consul uses for its logs, kept some cluster leaders slow. Diagnosing two unrelated problems largely explains the long outage."
fix: "Engineers turned off Consul's new streaming feature and stopped slow servers from staying in charge of the cluster. They restored the caches and other services, then let players back in steps of about 10%."
lesson: "When one coordination layer supports everything, its failure takes everything down. Learn how your service discovery fails before you rely on it at scale."
timeline:
  - at: "2021-10-27 22:00"
    event: "Consul streaming was enabled on the traffic routing service, whose node count also grew by 50%."
  - at: "2021-10-28 21:37"
    event: "Engineers began investigating slow Vault performance and high CPU on one Consul server. Players were not yet affected."
  - at: "2021-10-29 00:35"
    event: "Online players fell to half the normal level, and a complete outage followed."
    failure: true
  - at: "2021-10-29 12:00"
    event: "A reset of Consul from a snapshot had failed to fix the problem."
  - at: "2021-10-30 10:00"
    event: "A second recovery attempt failed, despite much less load on Consul."
  - at: "2021-10-30 23:51"
    event: "Streaming was disabled everywhere and Consul write latency returned to normal."
  - at: "2021-10-31 13:00"
    event: "Consul and the caching system were healthy, and remaining services began restarting."
  - at: "2021-10-31 18:00"
    event: "Players began to be let back in gradually."
  - at: "2021-11-01 00:45"
    event: "All players had access again."
detection: "Engineers saw degraded Vault performance and high CPU on a single Consul server before players were affected."
contributing_factors:
  - "One Consul cluster supported many workloads, making it a single point of failure."
  - "A performance flaw in BoltDB, the log store inside Consul, made some cluster leaders slow."
  - "Monitoring depended on Consul, so key data was missing during diagnosis."
  - "Moving to servers with more cores made the contention worse."
  - "The cache deployment tool was not built to start a large cluster from scratch."
interview: "Service discovery can become a single point of failure. Isolate it and test what happens when it goes down."
source: "https://blog.roblox.com/2022/01/roblox-return-to-service-10-28-10-31-2021/"
sourceLabel: "Roblox blog"
source_quote: ""
archive_url: "https://web.archive.org/web/20240619072342/https://blog.roblox.com/2022/01/roblox-return-to-service-10-28-10-31-2021/"
date_added: "2026-06-23"
verified: true
---
