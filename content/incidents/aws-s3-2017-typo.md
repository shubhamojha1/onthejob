---
id: aws-s3-2017-typo
company: AWS
title: "A typo took out us-east-1"
year: 2017
date: "2017-02-28"
duration: "4 h 17 min"
duration_minutes: 257
classes:
  - config-change
  - cascade
patterns:
  - operator-error
  - untested-recovery-path
  - tooling-shared-fate
  - missing-safeguard
summary: "Amazon S3 in us-east-1 was down for 4 hours 17 minutes in February 2017, which also disrupted EC2 launches, Lambda and some EBS volumes. An engineer debugging a slow billing system mistyped a command and removed more servers than intended."
affected:
  - "S3"
  - "new EC2 launches"
  - "EBS"
  - "Lambda"
  - "AWS Service Health Dashboard"
impact: "S3 in us-east-1 was down for hours, disrupting EC2 launches, Lambda and some EBS volumes. AWS could not update its own status dashboard for two hours."
cause: "Mistyped playbook parameter removed more capacity than intended"
trigger: "While debugging a slow billing system, an engineer ran a playbook command with a mistyped input and removed more servers than intended."
mechanism: "The lost servers supported two S3 subsystems, index and placement, and both needed a full restart. Neither had been fully restarted in the larger regions for many years, and it took hours. Other AWS services in the region that rely on S3 were affected too."
fix: "AWS restarted the two S3 systems that had lost servers and checked that their data was intact. That took longer than expected: S3 had grown a lot, and those systems had not been fully restarted in its larger regions for many years."
lesson: "Tooling should refuse to remove capacity below safe thresholds. And your status page must never depend on the thing that's down."
timeline:
  - at: "2017-02-28 17:37"
    event: "A mistyped command removed too many servers, and two core S3 subsystems needed a full restart."
    failure: true
  - at: "2017-02-28 19:37"
    event: "AWS could update service statuses on its health dashboard again."
  - at: "2017-02-28 20:26"
    event: "The index subsystem began serving GET, LIST and DELETE requests."
  - at: "2017-02-28 21:18"
    event: "GET, LIST and DELETE were working normally."
  - at: "2017-02-28 21:54"
    event: "The placement subsystem recovered and S3 was operating normally."
contributing_factors:
  - "The tool allowed too much capacity to be removed too quickly."
  - "The two subsystems had not been fully restarted in the larger regions for many years."
  - "After years of growth, restarting and checking metadata took longer than expected."
  - "The health dashboard's admin console depended on S3."
interview: "Block destructive commands that cross a safe limit. Keep status reporting separate from the affected system."
source: "https://aws.amazon.com/message/41926/"
sourceLabel: "AWS post-event summary"
source_quote: ""
archive_url: "https://web.archive.org/web/20261125090723/https://aws.amazon.com/message/41926/"
date_added: "2026-06-23"
verified: true
---
