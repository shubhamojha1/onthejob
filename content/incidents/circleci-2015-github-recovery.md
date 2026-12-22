---
id: circleci-github-recovery
company: CircleCI
title: "When GitHub came back, the queue fell over"
year: 2015
date: "2015-07-07"
duration: "hours"
classes:
  - thundering-herd
  - resource-exhaustion
patterns:
  - recovery-surge
  - queue-collapse
  - upstream-recovery
impact: "Build throughput collapsed to roughly one transaction per minute; the backlog couldn't drain."
cause: "GitHub recovered, and its backlog of webhooks and builds arrived at once"
trigger: "GitHub recovered from its own outage, and all the backed-up webhooks and builds hit CircleCI at once."
mechanism: "The recovery surge pushed CircleCI's queue subsystem into a pathological slow state. With throughput near zero, the flood of queued work had nowhere to go."
lesson: "Recovery is a traffic event. The herd that hits you when an upstream comes back can be worse than its going down."
interview: "A recovering dependency can create another traffic spike. Limit incoming work so the backlog drains safely."
source: "https://circleci.statuspage.io/incidents/hr0mm9xmm3x6"
sourceLabel: "CircleCI status"
source_quote: ""
archive_url: ""
date_added: "2026-06-23"
verified: false
---
