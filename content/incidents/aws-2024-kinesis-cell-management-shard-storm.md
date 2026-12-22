---
id: aws-2024-kinesis-cell-management-shard-storm
company: AWS
title: Kinesis cell manager mistakes healthy hosts for dead
year: 2024
date: '2024-07-30'
duration: "6 h 52 min"
duration_minutes: 412
classes:
  - automation-misfire
  - cascade
  - resource-exhaustion
patterns:
  - health-check-false-positive
  - workload-profile-blind-spot
  - control-plane-overload
  - shared-internal-dependency
  - load-shedding-as-mitigation
summary: "CloudWatch Logs, S3 events, ECS, Lambda and other AWS services in US-EAST-1 had errors and delays for 6 hours 52 minutes in July 2024. A Kinesis system that shares out work took healthy servers for unhealthy ones and moved their work elsewhere."
affected:
  - "CloudWatch Logs"
  - "S3 events"
  - "Data Firehose"
  - "ECS"
  - "Lambda"
  - "Redshift"
  - "Glue"
impact: "CloudWatch Logs, S3 events, Data Firehose, ECS, Lambda, Redshift and Glue had errors and delays in US-EAST-1. The last delayed S3 events were not delivered until August 1."
cause: "Kinesis cell manager took healthy hosts for unhealthy and moved their work"
trigger: "A routine deployment took hosts in and out of service on an internal Kinesis cell with an unusually large number of very quiet shards."
mechanism: "The cell manager put a very large number of quiet shards on a few hosts. Their status messages grew so big that they arrived late, so the manager took healthy hosts for unhealthy and moved their shards elsewhere. That surge overloaded the component that sets up secure connections."
fix: "Engineers cut traffic from less urgent internal workloads and added capacity to the part that sets up secure connections. Error rates then fell until the Kinesis cell was back to normal."
lesson: "Test placement and failover systems with unusual workloads, not only typical ones. Limit how fast they can move work, so a false health signal cannot set off a storm of moves."
timeline:
  - at: "2024-07-30 16:09"
    event: "A routine deployment began on the affected Kinesis cell."
  - at: "2024-07-30 21:45"
    event: "Requests to the cell began to slow down and fail."
    failure: true
  - at: "2024-07-30 23:25"
    event: "Engineers reduced load from less urgent internal work."
  - at: "2024-07-31 00:39"
    event: "Errors and delays began to improve."
  - at: "2024-07-31 02:21"
    event: "Most requests to the cell were being processed normally."
  - at: "2024-07-31 04:37"
    event: "Affected services were back to normal, though some backlogs remained."
contributing_factors:
  - "The cell manager balanced shards by throughput and did not spread the quiet ones well."
  - "Many AWS services depended on the same internal Kinesis cell."
interview: "Delayed health reports can make healthy hosts look dead. Limit how quickly automated recovery can move work between hosts."
source: 'https://aws.amazon.com/message/073024/'
sourceLabel: AWS post-event summary
source_quote: >-
  When the cell management system did not receive status messages in a timely
  fashion, the cell management system incorrectly determined that the healthy
  hosts were unhealthy and began redistributing shards that those hosts had been
  processing to other hosts.
archive_url: "https://web.archive.org/web/20261217071118/https://aws.amazon.com/message/073024/"
date_added: '2026-07-10'
verified: true
---
