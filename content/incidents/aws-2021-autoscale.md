---
id: aws-2021-autoscale
company: AWS
title: "The autoscaler that fought the network"
year: 2021
date: "2021-12-07"
duration: "11 h 10 min"
duration_minutes: 670
classes:
  - automation-misfire
  - cascade
patterns:
  - feedback-loop
  - retry-storm
  - monitoring-shared-fate
summary: "Many AWS services in us-east-1 had errors and delays for 11 hours 10 minutes in December 2021, including new EC2 launches, API Gateway and console logins. Automated scaling had set off a surge of connections that congested the link to AWS's internal network."
affected:
  - "new EC2 launches"
  - "API Gateway"
  - "AWS Console"
  - "EventBridge"
  - "Fargate"
  - "Amazon Connect"
impact: "Many AWS services in us-east-1 had errors and delays, including new EC2 launches, API Gateway and console logins. Customers relying on them were affected too."
cause: "Automated scaling triggered a connection surge from internal clients"
trigger: "Automated scaling of a service on the main AWS network triggered unexpected behavior in a large number of clients on the internal network."
mechanism: "A surge of connections overwhelmed the devices linking the internal and main networks. The delays caused even more connection attempts and retries, which kept the devices congested. Operators also lost real-time monitoring, which made the source harder to find."
fix: "Engineers moved internal DNS traffic off the congested links, isolated the heaviest traffic, turned off some busy services and added network capacity. AWS also switched off the scaling that started it."
lesson: "Feedback loops between automated clients and the network they depend on cause congestion collapse. Monitoring must not share fate with the thing it monitors."
timeline:
  - at: "2021-12-07 15:30"
    event: "Automated scaling set off a surge of connections that overwhelmed the devices linking two AWS networks."
    failure: true
  - at: "2021-12-07 15:33"
    event: "EC2 API errors and latency began to rise."
  - at: "2021-12-07 16:22"
    event: "AWS was able to update its health dashboard."
  - at: "2021-12-07 17:28"
    event: "Internal DNS traffic was moved off the congested path. DNS errors ended, but the congestion did not."
  - at: "2021-12-07 21:34"
    event: "Congestion had improved significantly."
  - at: "2021-12-07 22:22"
    event: "All network devices had recovered."
  - at: "2021-12-07 22:40"
    event: "New EC2 instance launches had recovered."
  - at: "2021-12-08 00:37"
    event: "API Gateway had largely recovered."
  - at: "2021-12-08 02:40"
    event: "EventBridge finished working through its backlog of delayed events."
contributing_factors:
  - "A latent issue stopped internal clients from backing off as designed."
  - "Congestion cut off real-time monitoring, so operators had to work from logs."
  - "Internal deployment systems were affected too, which slowed the fix."
  - "The health dashboard could not fail over to its standby region properly."
interview: "Retries can deepen an overload. Wait longer between attempts, spread them out, and keep monitoring available during the outage."
source: "https://aws.amazon.com/message/12721/"
sourceLabel: "AWS post-event summary"
source_quote: ""
archive_url: "https://web.archive.org/web/20261219032033/https://aws.amazon.com/message/12721/"
date_added: "2026-06-23"
verified: true
---
