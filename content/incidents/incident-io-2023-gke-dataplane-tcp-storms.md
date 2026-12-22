---
id: incident-io-2023-gke-dataplane-tcp-storms
company: incident.io
title: "Too many new connections overloaded the network layer"
year: 2023
date: '2023-09-19'
duration: "Not stated"
kind: incident
classes:
  - cascade
  - resource-exhaustion
patterns:
  - thundering-herd
  - runaway-query
  - infrastructure-migration-surprise
  - wrong-hypothesis-first
  - node-level-noisy-neighbor
summary: "Connections from incident.io's app to its database and cache timed out on and off in September 2023, after a move to Google Cloud. The app was opening hundreds of new connections a second, which likely overloaded a network agent."
affected:
  - "connections to the database and cache"
impact: "Connections from incident.io's app to its database and cache timed out on and off after a move to Google Cloud. The article does not say how many customers noticed."
cause: "Hundreds of new connections a second likely overloaded a network agent"
trigger: "After the move to Google Cloud, the app opened hundreds of new database connections every second."
mechanism: "Google warns that its network agent can use a lot of processor time when many connections open and close quickly. The team believes this made machines drop network traffic for short periods, so unrelated connections failed together. A faulty query that made thousands of extra calls made it worse."
fix: "The team kept database and cache connections open for reuse instead of opening new ones, which mostly ended the timeouts. A separate fix stopped thousands of duplicate calls to an outside service."
lesson: "When unrelated things time out together, look at the whole machine and not only the app. Limit how many network calls run at once."
detection: "An unusually high number of database timeouts led the team to declare an incident."
contributing_factors:
  - "The cache kept only 2 idle connections ready, so new ones were opened often."
  - "Nothing limited how many outside network calls ran at once."
interview: "If unrelated services time out on one node, check that node's network limits before blaming the application."
source: 'https://incident.io/blog/clouds-caches-and-connection-conundrums'
sourceLabel: incident.io Engineering Blog
source_quote: >-
  Thanks to an accidental database join, we'd been making thousands of duplicate
  network calls to an external third party.
archive_url: "https://web.archive.org/web/20261127050556/https://incident.io/blog/clouds-caches-and-connection-conundrums"
date_added: '2026-06-27'
verified: true
---
