---
id: aws-2023-lambda-frontend-scaling
company: AWS
title: Lambda Frontend Scaling Bug Breaks US-EAST-1
year: 2023
date: '2023-06-13'
duration: "3 h 48 min"
duration_minutes: 228
classes:
  - cascade
  - resource-exhaustion
  - dependency
patterns:
  - latent-bug-at-scale-threshold
  - cellular-blast-radius-containment
  - downstream-service-cascade
  - async-event-backlog
summary: "Lambda functions in US-EAST-1 failed more often and ran slowly for 3 hours 48 minutes in June 2023, along with AWS services that depend on them. While scaling up for normal daily traffic, the Lambda Frontend passed a size it had never reached before and hit a hidden bug."
affected:
  - "Lambda"
  - "STS"
  - "AWS Management Console"
  - "EKS"
  - "Amazon Connect"
  - "EventBridge"
impact: "Lambda functions in US-EAST-1 failed more often and ran slowly. Other AWS services that use Lambda, including STS, the Management Console, EKS, Connect and EventBridge, were affected too."
cause: "Frontend scaled past a size never reached before and hit a hidden bug"
trigger: "While scaling up for normal daily traffic, the Lambda Frontend crossed a capacity threshold that no single cell had reached before."
mechanism: "Crossing the threshold set off a hidden bug. Lambda set aside environments to run customer code, but the Frontend never fully used them. New requests in that cell failed or slowed down, and events waiting to be processed piled up. Engineers scaled the Frontend back down to a size that avoided the bug."
fix: "Once traffic had fallen, engineers shrank the Lambda Frontend to a size that no longer set off the bug. AWS later fixed the bug itself in every region."
lesson: "Automatic scaling can hide bugs that only appear at sizes never reached before. Test well beyond past peaks, and cap each cell at a size you have tested."
timeline:
  - at: "2023-06-13 17:01"
    event: "The Lambda Frontend began scaling up with normal daily traffic."
  - at: "2023-06-13 18:49"
    event: "The Frontend crossed the threshold, and errors and delays began."
    failure: true
  - at: "2023-06-13 19:26"
    event: "Engineers identified the bug."
  - at: "2023-06-13 20:45"
    event: "Direct calls to Lambda functions had fully recovered."
  - at: "2023-06-13 22:37"
    event: "The backlog was cleared and all dependent services were normal."
contributing_factors:
  - "Cells were not all limited to a size that had been tested."
interview: "Test scaling thresholds like code, and split capacity into independent cells so one scaling failure stays contained."
source: 'https://aws.amazon.com/message/061323/'
sourceLabel: AWS post-event summary
source_quote: >-
  At 11:49 AM PDT, the Lambda Frontend fleet, while adding additional compute
  capacity to handle the increase in service traffic, crossed a capacity
  threshold that had previously never been reached within a single cell.
archive_url: "https://web.archive.org/web/20261130174851/https://aws.amazon.com/message/061323/"
date_added: '2026-07-25'
verified: true
---
