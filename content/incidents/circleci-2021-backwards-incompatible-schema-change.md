---
id: circleci-2021-backwards-incompatible-schema-change
company: CircleCI
title: "A database change stopped every CircleCI job"
year: 2021
date: '2021-11-08'
duration: "~1 h 29 min"
duration_minutes: 89
classes:
  - bad-deploy
  - cascade
patterns:
  - backwards-incompatible-migration
  - rollback-makes-it-worse
  - thundering-herd-on-recovery
  - slow-node-provisioning
summary: "No CircleCI customer jobs could run for about 53 minutes in November 2021, and queues stayed slow for another 36. A deployment had changed the type of a database field, so job data written before it could no longer be read."
affected:
  - "customer jobs on every executor"
impact: "No customer jobs could run for about 53 minutes. Jobs then waited longer than usual in the queue for another 36 minutes."
cause: "New code could not read job data written before a database change"
trigger: "A deployment changed the type of a field in the database that hands out jobs. Work queued before the deployment could no longer be read."
mechanism: "The service that hands out jobs stops when it finds bad data and starts again, so unreadable entries blocked everything. Rolling back made it worse in a new way: jobs saved since the deployment became unreadable instead. A quick fix made the service ignore the field."
fix: "Undoing the change did not help, because jobs queued since the deployment could then not be read. Engineers instead deployed a version that ignored the changed field."
lesson: "Rolling back is not always safe. Once new-format data has been written, the old code must be able to read it too."
timeline:
  - at: "2021-11-08 18:50"
    event: "The database change was deployed and jobs stopped running."
    failure: true
  - at: "2021-11-08 19:43"
    event: "Jobs began running again, but queues were still long (approximate time)."
  - at: "2021-11-08 20:19"
    event: "Queue times were back to normal."
detection: "Engineers immediately saw errors and alerts after the deployment."
contributing_factors:
  - "Tests did not catch that the change was unsafe."
  - "New servers were slow to start, so many were marked unhealthy and shut down."
  - "A provider limited how quickly machines could be added."
interview: "Keep database changes readable by both old and new code until the rollout and any rollback are complete."
source: >-
  https://discuss.circleci.com/t/incident-report-november-8-2021-jobs-stuck-in-a-not-running-state/41890
sourceLabel: CircleCI Discuss
source_quote: >-
  Customer jobs were blocked in a "not running" state from approximately 18:50
  UTC to 19:43 UTC on Monday, November 8, 2021, due to a database schema change
  that was not backwards compatible.
archive_url: "https://web.archive.org/web/20261101131016/https://discuss.circleci.com/t/incident-report-november-8-2021-jobs-stuck-in-a-not-running-state/41890"
date_added: '2026-07-04'
verified: true
---
