---
id: github-2026-merge-timeouts-disk-bandwidth
company: GitHub
title: Saturated Storage Disks Stall Pull Request Merges
year: 2026
date: '2026-11-13'
duration: ~4.5 h
classes:
  - resource-exhaustion
  - config-change
patterns:
  - slowest-replica-bottleneck
  - migration-capacity-blindspot
  - read-amplification
  - missing-saturation-alerting
impact: >-
  A partial outage made roughly 1.7% of GitHub pull request merges time out on
  November 13, followed by a longer repeat on November 16 that averaged 2.9% and
  peaked at 7.1%, delaying some Actions runs and slowing Git push and fetch.
trigger: >-
  Read traffic on a subset of Git storage servers climbed during a planned
  repository migration to new infrastructure until those servers hit their disk
  read bandwidth ceiling.
mechanism: >-
  A faulty disk setting caused servers to read much more data than requests
  needed, which roughly halved their effective bandwidth. Migration-driven read
  growth then pushed some servers to saturation. Because each merge must be
  written to every replica of a repository, one overloaded server slowed merges
  for all repositories it hosted, so merges timed out and downstream workflow
  runs were delayed.
lesson: >-
  In synchronously replicated storage, a single saturated node sets the speed
  for every write it takes part in, so track per-node bandwidth headroom and
  verify capacity before moving load onto it.
interview: >-
  A write that must reach every copy of the data is only as fast as the slowest
  copy. Alert on disk bandwidth for each server, not just fleet averages, and
  check capacity before migrating traffic.
source: 'https://www.githubstatus.com/incidents/1xzmt89vv61l'
sourceLabel: GitHub status page
source_quote: >-
  Both events had the same cause: some of the storage servers that hold Git
  repository data reached their disk read bandwidth limits.
archive_url: ''
date_added: '2026-12-02'
last_verified: '2026-12-02'
verified: false
---
