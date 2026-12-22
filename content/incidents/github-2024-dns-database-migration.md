---
id: github-2024-dns-database-migration
company: GitHub
title: "A database migration broke one site's DNS"
year: 2024
date: '2024-10-11'
duration: "~7 h 40 min"
duration_minutes: 460
classes:
  - dns-bgp
  - cascade
  - bad-deploy
patterns:
  - migration-breaks-dns
  - mitigation-creates-new-failure
  - single-site-blast-radius
  - multi-phase-remediation
  - partial-service-degradation
summary: "GitHub's code search failed completely for about four hours in October 2024, and some Copilot and Actions users had problems too. A database migration had stopped DNS from working at one GitHub site."
affected:
  - "code search"
  - "Copilot code completions"
  - "Actions workflows"
impact: "Code search failed completely for about four hours. Code completions got worse for 4% of Copilot users, and 25% of Actions workflow users had delays of more than five minutes."
cause: "Database migration stopped one site's DNS from working"
trigger: "After a database migration, DNS servers at one GitHub site could no longer look up addresses."
mechanism: "Attempts to recover the database caused further failures in that site's DNS. Pointing the site at another site's DNS fixed connections inside it, but broke connections from healthy sites back to it. Engineers then set up temporary DNS at the site itself, which worked."
fix: "Engineers first pointed the site at another site's DNS, but that caused new problems. They then set up temporary DNS servers there, and lookups recovered."
lesson: "Before calling a network fix complete, check traffic in both directions. A fix that works inside one site can cut it off from the others."
timeline:
  - at: "2024-10-11 05:59"
    event: "DNS at one site began failing after the migration."
  - at: "2024-10-11 17:31"
    event: "Customers were first affected (approximate time)."
    failure: true
  - at: "2024-10-11 18:05"
    event: "Engineers tried pointing the site at another site's DNS, which did not solve the problem."
  - at: "2024-10-11 20:52"
    event: "Engineers began setting up temporary DNS at the affected site."
  - at: "2024-10-11 22:16"
    event: "DNS at the site was fully healthy."
  - at: "2024-10-12 01:11"
    event: "The last code search problems were fixed."
interview: "Keep each site's DNS independent from database maintenance, and test that failover still preserves connectivity between sites."
source: >-
  https://github.blog/news-insights/company-news/github-availability-report-october-2024/
sourceLabel: 'GitHub Availability Report, October 2024'
source_quote: >-
  On October 11, 2024, starting at 05:59 UTC, the DNS infrastructure in one of
  our sites started failing to resolve lookups following a database migration.
archive_url: "https://web.archive.org/web/20261115130925/https://github.blog/news-insights/company-news/github-availability-report-october-2024/"
date_added: '2026-07-25'
verified: true
---
