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
impact: "A major us-east-1 disruption affecting a long list of AWS services and the customers built on them."
cause: "Automated scaling triggered a connection surge from internal clients"
trigger: "Automated scaling activity on the main AWS network provoked unexpected behavior from a large number of internal clients."
mechanism: "A surge of connection activity overwhelmed networking devices between the internal and main networks. Retries plus the impaired network created a congestion-collapse feedback loop — and monitoring rode the same impaired path, blinding responders."
lesson: "Feedback loops between automated clients and the network they depend on cause congestion collapse. Monitoring must not share fate with the thing it monitors."
interview: "Retries can deepen an overload. Wait longer between attempts, spread them out, and keep monitoring available during the outage."
source: "https://aws.amazon.com/message/12721/"
sourceLabel: "AWS post-event summary"
source_quote: ""
archive_url: ""
date_added: "2026-06-23"
verified: false
---
