---
id: github-2024-database-config-outage
company: GitHub
title: "A config change took all of GitHub offline"
year: 2024
date: '2024-08-14'
duration: "36 min"
duration_minutes: 36
classes:
  - config-change
  - automation-misfire
patterns:
  - health-check-misconfiguration
  - no-staged-config-rollout
  - slow-manual-rollback
  - routing-layer-over-trust
summary: "Every GitHub.com service was unavailable to all users for 36 minutes in August 2024. A faulty configuration change had stopped GitHub's databases from answering health checks."
affected:
  - "all GitHub.com services"
impact: "Every GitHub service on GitHub.com was unavailable to all users for 36 minutes. No data was lost or corrupted."
cause: "Bad configuration change stopped databases answering health checks"
trigger: "A faulty configuration change went out to GitHub's databases."
mechanism: "The change affected how databases answered health checks from the routing service. The hosts were marked unhealthy, and the address the application uses to read data stopped working. Without that data, every service failed. Engineers fixed it by undoing the change."
fix: "GitHub undid the configuration change and confirmed that it could reach its databases again. All services then recovered."
lesson: "Release database configuration in stages, and make undoing it fast. One bad change can make every healthy database look dead."
timeline:
  - at: "2024-08-14 22:59"
    event: "The faulty configuration change was released."
  - at: "2024-08-14 23:02"
    event: "All GitHub services became unavailable."
    failure: true
  - at: "2024-08-14 23:38"
    event: "The change was undone and all services recovered."
contributing_factors:
  - "Undoing a configuration change was not fast enough."
interview: "Roll out database configuration gradually so one bad change cannot mark every host unhealthy at once."
source: >-
  https://github.blog/news-insights/company-news/github-availability-report-august-2024/
sourceLabel: GitHub Blog — Availability Report August 2024
source_quote: >-
  an erroneous configuration change rolled out to GitHub.com databases that
  impacted the ability of the database to respond to health check pings from the
  routing service
archive_url: "https://web.archive.org/web/20261115130602/https://github.blog/news-insights/company-news/github-availability-report-august-2024/"
date_added: '2026-06-26'
verified: true
---
