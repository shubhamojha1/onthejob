---
id: github-2026-sidecar-autoscaling-cascade
company: GitHub
title: "A missed scaling limit spread failures across GitHub"
year: 2026
date: '2026-08-17'
duration: 7 h 47 min
duration_minutes: 467
classes:
  - resource-exhaustion
  - cascade
  - thundering-herd
patterns:
  - capacity-too-slow-to-scale
  - retry-amplification
summary: "GitHub had errors and delays across Issues, Pull Requests, Actions and Copilot for 7 hours 47 minutes in August 2026. A traffic peak filled a helper process that automatic scaling was not watching, and the failure spread."
affected:
  - "Issues"
  - "Pull Requests"
  - "APIs"
  - "Actions"
  - "Copilot"
  - "SAML and OIDC sign-in"
impact: "GitHub had errors and delays across Issues, Pull Requests, APIs, Actions and Copilot. At the peak, about 20% of web and API requests failed, as did about 50% of archive and raw file downloads."
cause: "A traffic peak filled a helper process that automatic scaling did not watch"
trigger: "Traffic reached a new peak in the Central US datacenter. A helper process, called a sidecar, hit its limit and did not scale up."
mechanism: "The scaling rule watched the main service but not its sidecar. The failure spread until four load balancer nodes had no capacity left, which slowed sign-in checks across GitHub. Automatic retries added load. A retry bug in VS Code multiplied traffic to one Copilot service by about ten and delayed its recovery."
fix: "Pausing the overloaded load balancers brought back most services, and some traffic was moved to another datacenter. For Copilot, GitHub cut retries and blocked sign-in token requests, then let them back gradually."
lesson: "Automatic scaling must watch every part that can fill up, including helper processes. Limit retries so that recovery traffic does not cause more failures."
timeline:
  - at: "2026-08-17 13:28"
    event: "Errors and delays began across GitHub."
    failure: true
  - at: "2026-08-17 16:36"
    event: "Most services had recovered."
  - at: "2026-08-17 18:03"
    event: "Actions had recovered (approximate time)."
  - at: "2026-08-17 21:02"
    event: "The Copilot Token Service had fully recovered."
contributing_factors:
  - "Automated scraping attacks slowed the recovery."
  - "One failed sign-in to Copilot could set off many more requests."
interview: >-
  Scale on every constrained layer, not just the application process. Cap
  retries with budgets and backoff so partial failures do not multiply load.
source: 'https://www.githubstatus.com/incidents/zkxwbgr0cnmx'
sourceLabel: GitHub Status Page
source_quote: >-
  The immediate cause of the failure was network saturation on load balancers
  in Central US due to a new peak in traffic.
archive_url: "https://web.archive.org/web/20261121040718/https://www.githubstatus.com/incidents/zkxwbgr0cnmx"
date_added: '2026-08-26'
verified: true
---
