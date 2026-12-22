---
id: circleci-github-recovery
company: CircleCI
title: "When GitHub came back, the queue fell over"
year: 2015
date: "2015-07-07"
duration: "~17 h 47 min"
duration_minutes: 1067
classes:
  - thundering-herd
  - resource-exhaustion
patterns:
  - recovery-surge
  - queue-collapse
  - upstream-recovery
summary: "CircleCI's build queue slowed to about one build per minute in July 2015 and then stopped, and all queued jobs were cancelled. GitHub's webhooks had stopped for about an hour, then returned at several times the normal peak rate and locked up the database behind the queue."
affected:
  - "builds"
  - "CircleCI website"
impact: "CircleCI's build queue slowed to about one build per minute and then came to a standstill. All queued jobs had to be cancelled."
cause: "A surge of returning GitHub webhooks locked up the database behind the build queue"
trigger: "GitHub's webhooks stopped arriving for about an hour, then returned at several times CircleCI's normal peak rate."
mechanism: "The build queue ran on CircleCI's main database. The surge of new builds slowed everything using it, and within two minutes the database went from healthy to unresponsive. Builds could not leave the queue, and switching to a second database server did not help, because it was quickly overwhelmed too."
fix: "Engineers shut down build machines and ran scripts to empty both build queues, which gave them back control of the database. They then moved it to larger hardware."
lesson: "Recovery is a traffic event. The herd that hits you when an upstream comes back can be worse than its going down."
timeline:
  - at: "2015-07-07 09:55"
    event: "CircleCI reported a database problem affecting the whole platform."
  - at: "2015-07-07 18:39"
    event: "All queued jobs had been cancelled, and better database hardware was being set up."
  - at: "2015-07-07 20:45"
    event: "The queue was clear and new builds were being processed."
  - at: "2015-07-07 22:26"
    event: "The switch to the new database hardware was complete."
  - at: "2015-07-08 03:42"
    event: "Nearly all stuck builds were cleared and service was back to normal."
detection: "Engineers first noticed that webhooks from GitHub had stopped arriving. After they returned, the queue grew while build capacity sat partly unused."
contributing_factors:
  - "A newer build scheduling system was not fully deployed."
  - "CircleCI had many more customers than the last time this happened."
  - "The surge came during the busiest part of the day."
  - "Throttling webhooks at the load balancer also stopped customers from reaching the site."
  - "Failed builds went back into the queue, which added more load."
interview: "A recovering dependency can create another traffic spike. Limit incoming work so the backlog drains safely."
source: "https://circleci.statuspage.io/incidents/hr0mm9xmm3x6"
sourceLabel: "CircleCI status"
source_quote: ""
archive_url: "https://web.archive.org/web/20261029220529/https://circleci.statuspage.io/incidents/hr0mm9xmm3x6"
date_added: "2026-06-23"
verified: true
---
