---
id: github-2020-proxysql-file-descriptor-exhaustion
company: GitHub
title: "Four GitHub disruptions from one overloaded database"
year: 2020
date: '2020-02-19'
duration: "8 h 14 min"
duration_minutes: 494
classes:
  - resource-exhaustion
  - config-change
patterns:
  - silent-config-downgrade
  - connection-pool-overload
  - master-database-hotspot
  - read-replica-misrouting
  - no-realistic-load-testing
summary: "GitHub was degraded in four separate events in February 2020, for 8 hours and 14 minutes in total. Spikes in database load overwhelmed ProxySQL, which had been given a far lower limit on open files than intended."
affected:
  - "GitHub"
impact: "GitHub service was degraded for a total of 8 hours and 14 minutes across four separate events in nine days."
cause: "Database load spikes overwhelmed ProxySQL, whose file limit was too low"
trigger: "Each event began differently. In the first, a heavy query meant for the read replicas was sent to the main database by mistake."
mechanism: "All four events put too much load on one database cluster, mysql1. In the first two, ProxySQL, which shares out database connections, was overloaded. The third passed a connection threshold and showed that its file limit had been cut to 65,536 without warning. In the fourth, new query patterns slowed the cluster itself."
fix: "GitHub does not say exactly how each event ended. It raised ProxySQL's file limit, and days later split a busy table out of the main database, which cut the load there by 20 percent."
lesson: "Another program can quietly lower a limit you set. Check the limits on the running process, not only the ones in the config file."
timeline:
  - at: "2020-02-19 15:17"
    event: "A heavy query was sent to the main database by mistake and overloaded ProxySQL."
    failure: true
  - at: "2020-02-20 21:31"
    event: "Planned database maintenance caused a similar failure."
  - at: "2020-02-25 16:36"
    event: "Connections passed a critical threshold and writes stalled."
  - at: "2020-02-27 14:31"
    event: "Changed query patterns overloaded the main database."
contributing_factors:
  - "The process manager cut the file limit from 1,073,741,824 to 65,536 without warning."
  - "Systems were not tested together at realistic load before full release."
  - "Much of the core data still sat in one database cluster."
interview: "Check limits on the running process, not only in configuration, and confirm they remain correct after a restart."
source: >-
  https://github.blog/news-insights/company-news/february-service-disruptions-post-incident-analysis/
sourceLabel: GitHub Blog
source_quote: >-
  Because of a system-level limit of 1048576, our process manager silently
  reduced our LimitNOFILE setting from 1073741824 to 65536.
archive_url: "https://web.archive.org/web/20261003045021/https://github.blog/news-insights/company-news/february-service-disruptions-post-incident-analysis/"
date_added: '2026-06-27'
verified: true
---
