---
id: circleci-2015-database-overload-build-queue-collapse
company: CircleCI
title: "An overloaded database froze the build queue again"
year: 2015
date: '2015-10-14'
duration: "~18 h 3 min"
duration_minutes: 1083
classes:
  - cascade
  - resource-exhaustion
patterns:
  - shared-database-contention
  - missing-operational-tooling
  - throttle-misfire
  - manual-state-repair
summary: "CircleCI's Linux builds queued up or did not run at all for about 18 hours in October 2015. At the busiest time of the week, load on the database grew until builds could no longer leave the queue."
affected:
  - "Linux builds"
impact: "CircleCI's Linux builds queued up or did not run at all. For a time the company cancelled every build and ran none."
cause: "Peak demand overloaded the database behind the build queue"
trigger: "At the busiest time of the week, load on the database grew until builds could no longer leave the queue. No single change was found to explain it."
mechanism: "Work waiting on the database piled up faster than it cleared, so engineers switched to another primary database to drop it. By 07:00 UTC builds seemed to run normally, but others were stuck and had to be pushed through in batches. Limits meant to slow the system during failures then held back the recovery."
fix: "Engineers switched to another primary database to clear the stuck operations, which helped for a while. They then pushed waiting builds through in batches, added capacity and corrected code that was slowing the work down."
lesson: "When you know how a system fails, build and practise the tools to step in, as well as improving the design. Building them during an outage costs hours."
timeline:
  - at: "2015-10-14 20:17"
    event: "The build queue was growing even though capacity sat unused."
    failure: true
  - at: "2015-10-14 21:02"
    event: "CircleCI reported the problem on its status page."
  - at: "2015-10-15 00:11"
    event: "Engineers switched to a different primary database."
  - at: "2015-10-15 07:00"
    event: "Builds seemed to be running normally, and CircleCI said so."
  - at: "2015-10-15 08:00"
    event: "Engineers found more builds that were stuck."
  - at: "2015-10-15 14:20"
    event: "The last of the leftover builds were run."
detection: "The operations team noticed that the usual ways of adding capacity had no effect."
contributing_factors:
  - "No tools existed for reducing load quickly, so engineers built them during the outage."
  - "A similar database failure in July had led to design work rather than emergency tools."
  - "Customers got no updates for three hours overnight."
interview: "Split heavily used data across isolated stores before one shared database becomes the bottleneck. Build outage tools before you need them."
source: 'https://status.circleci.com/incidents/8rklh3qqckp1'
sourceLabel: CircleCI Status
source_quote: >-
  In July we had a similar issue with increasing load on the DB turning into
  queued operations to the point of a catastrophic failure.
archive_url: "https://web.archive.org/web/20230526072913/https://status.circleci.com/incidents/8rklh3qqckp1"
date_added: '2026-07-04'
verified: true
---
