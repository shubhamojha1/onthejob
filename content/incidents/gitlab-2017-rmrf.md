---
id: gitlab-2017-rmrf
company: GitLab
title: "rm -rf on the wrong database"
year: 2017
date: "2017-01-31"
duration: "~18h + permanent loss"
duration_minutes: 1080
classes:
  - data-loss
  - automation-misfire
patterns:
  - operator-error
  - untested-backups
  - manual-step
impact: "~300GB of production database gone; six hours of issues, merge requests and users lost for good."
cause: "Engineer deleted a directory on the primary, believing it was the replica"
trigger: "An engineer fighting spam-induced replication lag ran a directory removal against what turned out to be the primary, not the replica."
mechanism: "The data vanished in seconds. Then the gut-punch: the database backups had been failing silently, disk snapshots were never enabled for the database servers, and the replica had already been wiped. A six-hour-old LVM snapshot, taken by hand for unrelated testing, was the most recent copy left."
lesson: "Backups you've never restored are not backups. The deletion is the famous part; the broken recovery path is the real lesson."
interview: "Set acceptable recovery time and data loss, then prove your backups can meet both by restoring real data."
source: "https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/"
sourceLabel: "GitLab blog"
source_quote: ""
archive_url: ""
date_added: "2026-06-23"
verified: false
---
