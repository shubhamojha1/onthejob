---
id: chef-2014-healthcheck
company: Chef
title: "Health checks too impatient to live"
year: 2014
date: "2014-07-07"
duration: "~2 h"
duration_minutes: 120
classes:
  - cascade
  - resource-exhaustion
patterns:
  - health-check-flapping
  - aggressive-timeout
summary: "Chef's Supermarket community site became slow and intermittently unresponsive about two hours after it launched in July 2014. Health checks kept removing slow servers from a pool that was too small, which overloaded the rest."
affected:
  - "Chef Supermarket"
  - "cookbook uploads and downloads"
  - "Berkshelf API"
impact: "Chef's Supermarket community site became slow and intermittently unresponsive about two hours after launch. Browsing, uploading and downloading cookbooks were all affected."
cause: "Health checks removed slow servers from an undersized pool, overloading the rest"
trigger: "The site launched on servers too small for its traffic, after the team skipped load planning to launch sooner."
mechanism: "Health check timeouts were set too low, so busy servers were taken out of the pool. Each removal sent more traffic to the remaining servers, until they timed out and dropped out as well."
fix: "Chef added two servers and moved the existing three to a larger size. It also turned off a background job that was adding traffic."
lesson: "Aggressive health checks turn a latency blip into an outage. Set timeouts comfortably above your real tail latency."
timeline:
  - at: "2014-07-07 19:40"
    event: "The move to the new site was declared complete."
  - at: "2014-07-07 21:10"
    event: "Response times began to climb (approximate time)."
    failure: true
  - at: "2014-07-07 21:26"
    event: "The first report of a blank page came in over chat."
  - at: "2014-07-07 21:38"
    event: "All three servers were out of the load balancer."
  - at: "2014-07-07 22:01"
    event: "Engineers raised the health check timeout to 25 seconds."
  - at: "2014-07-07 22:14"
    event: "Response times began to fall."
  - at: "2014-07-07 23:00"
    event: "Every server in the pool was now a larger size."
  - at: "2014-07-07 23:06"
    event: "The incident was resolved."
detection: "Someone reported a blank page in the chat channel. A report of errors from the Berkshelf API followed within a minute."
contributing_factors:
  - "The servers had a single CPU core each, which could not keep up with demand."
  - "A background sync job was adding traffic by connecting to the site itself."
interview: "Use slow-request latency, not the average, when setting health-check limits."
source: "https://www.chef.io/blog/supermarket-intermittent-unresponsiveness-postmortem"
sourceLabel: "Chef blog"
second_source:
  url: "https://gist.github.com/cwebberOps/402f60e32a80fab3e6de"
  label: "Chef's internal postmortem"
  note: "the original write-up, linked from the blog post; it gives the date, times and duration"
source_quote: ""
archive_url: "https://web.archive.org/web/20261222144425/https://www.chef.io/blog/supermarket-intermittent-unresponsiveness-postmortem"
date_added: "2026-06-23"
verified: true
---
