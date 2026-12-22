---
id: gitlab-2017-rmrf
company: GitLab
title: "rm -rf on the wrong database"
year: 2017
date: "2017-01-31"
duration: "~18 h"
duration_minutes: 1080
classes:
  - data-loss
patterns:
  - operator-error
  - untested-backups
  - manual-step
summary: "GitLab.com was down for about 18 hours from the end of January 2017, and six hours of database changes were lost for good. While repairing replication, an engineer deleted the database directory on the primary server, believing it was the secondary."
affected:
  - "GitLab.com"
  - "projects"
  - "comments"
  - "new user accounts"
impact: "GitLab.com was down for about 18 hours. Six hours of database changes were lost for good, affecting roughly 5,000 projects, 5,000 comments and 700 new accounts."
cause: "Engineer deleted a directory on the primary, believing it was the replica"
trigger: "While repairing failed replication, an engineer removed the database directory on the primary, believing it was the secondary."
mechanism: "The normal recovery paths were all broken. Database backups had been failing unnoticed, disk snapshots were not enabled for the database servers, and the secondary had already been wiped. The best copy left was a snapshot an engineer had taken by hand about six hours earlier."
fix: "GitLab restored the database from a snapshot that an engineer had made by hand about six hours before the outage. Copying it back from the staging server took around 18 hours."
lesson: "Backups you've never restored are not backups. The deletion is the famous part; the broken recovery path is the real lesson."
timeline:
  - at: "2017-01-31 17:20"
    event: "An engineer took a manual snapshot of the production database for staging tests (approximate time)."
  - at: "2017-01-31 19:00"
    event: "Database load rose, blocking many users from commenting (approximate time)."
  - at: "2017-01-31 23:00"
    event: "Replication to the secondary fell behind and failed (approximate time)."
  - at: "2017-01-31 23:30"
    event: "While trying to restore replication, an engineer wiped the database directory on the primary. About 300 GB was gone within seconds (approximate time)."
    failure: true
  - at: "2017-02-01 17:00"
    event: "The database was restored from the 17:20 snapshot, without webhooks."
  - at: "2017-02-01 18:00"
    event: "Webhooks were restored and the service was confirmed working (approximate time)."
detection: "The engineer noticed the mistake and stopped the command a second or two after it started."
contributing_factors:
  - "The secondary had already been wiped to rebuild replication, so failover was impossible."
  - "Without WAL archiving, the lagging secondary had to be resynchronised by hand."
  - "The replication tool waits silently, which the runbooks did not explain."
  - "Database backups had been failing because they used the wrong PostgreSQL version."
  - "Emails reporting the backup failures were rejected, so nobody saw them."
  - "Azure disk snapshots were not enabled for the database servers."
  - "Nobody owned the backup procedure, so it was not tested."
  - "The staging copy sat on slow disks, so copying it back took around 18 hours."
interview: "Set acceptable recovery time and data loss, then prove your backups can meet both by restoring real data."
source: "https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/"
sourceLabel: "GitLab blog"
source_quote: ""
archive_url: "https://web.archive.org/web/20250215180901/https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/"
date_added: "2026-06-23"
verified: true
---
