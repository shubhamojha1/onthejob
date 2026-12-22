---
id: incident-io-2021-postgres-sequence-skip
company: incident.io
title: Database upgrade made incident IDs skip 32 numbers
year: 2021
date: '2021-07-12'
duration: "Not stated"
kind: incident
classes:
  - bad-deploy
patterns:
  - follower-promotion-state-divergence
  - wal-preallocation-surprise
  - user-visible-internal-counter
  - missing-upgrade-validation
  - implicit-guarantee-mismatch
summary: "Incident numbers jumped by 32 for a significant share of incident.io customers in July 2021, for example from #INC-7 to #INC-39. A database upgrade had promoted a copy whose counters were ahead of the original."
affected:
  - "incident numbers"
impact: "Incident numbers jumped by 32 for a significant share of customers, for example from #INC-7 to #INC-39. No data was lost, but customers were confused."
cause: "Promoted database copy had counters up to 32 ahead of the original"
trigger: "A database upgrade created a copy of the database and promoted it to be the main one."
mechanism: "Postgres reserves 32 numbers at a time and tells its copies that they are all used. A copy can therefore be up to 32 ahead. When the copy became the main database, each counter carried on from that higher number."
fix: "The team stopped using database counters for these numbers. Each new incident now takes the customer's highest number so far and adds one."
lesson: "Database sequences do not promise numbers without gaps. If customers see the numbers, assign them in a way that guarantees each is one more than the last."
detection: "Customers reported that their incident numbers had jumped."
contributing_factors:
  - "Customer-facing numbers relied on a database feature that does not prevent gaps."
interview: "Database sequences prevent duplicate IDs but can leave gaps. Use a counter updated inside the transaction when numbering must be gap-free."
source: 'https://incident.io/blog/one-two-skip-a-few'
sourceLabel: incident.io Engineering Blog
source_quote: >-
  We don't want to log each fetching of a value from a sequence, so we pre-log a
  few fetches in advance. In the event of crash we can lose (skip over) as many
  values as we pre-logged.
archive_url: "https://web.archive.org/web/20261101130553/https://incident.io/blog/one-two-skip-a-few"
date_added: '2026-06-27'
verified: true
---
