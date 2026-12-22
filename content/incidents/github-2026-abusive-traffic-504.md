---
id: github-2026-abusive-traffic-504
company: GitHub
title: "Abusive traffic caused errors for signed-out GitHub visitors"
year: 2026
date: '2026-06-08'
duration: "~2 h 6 min"
duration_minutes: 126
classes:
  - resource-exhaustion
patterns:
  - undetected-traffic-surge
  - shared-resource-contention
  - request-queueing-cascade
  - manual-blocking-required
summary: "About 17% of requests from signed-out visitors to some GitHub pages timed out over about 2 hours 6 minutes in June 2026, with a peak of 34%. A surge of abusive traffic had hit those pages."
affected:
  - "Pull Requests"
  - "Issues"
  - "releases"
  - "Actions workflows"
impact: "About 17% of requests from signed-out visitors to the affected GitHub pages timed out, and 34% at the peak. Some Actions workflows were also affected, but signed-in users were not."
cause: "Surge of abusive traffic hit pages used by signed-out visitors"
trigger: "Abusive traffic to certain GitHub.com pages rose sharply."
mechanism: "The extra traffic left GitHub less able to answer requests from people who were not signed in. Those requests waited in a queue until they passed the time limit and failed. Engineers ended it by finding the pattern and blocking it."
fix: "GitHub identified the unusual traffic and blocked it, both at its load balancers and in the application."
lesson: "Give public pages their own capacity and limits. Then a flood of abusive traffic cannot crowd out ordinary visitors or automated jobs."
timeline:
  - at: "2026-06-08 06:30"
    event: "Signed-out visitors began getting errors (approximate time)."
    failure: true
  - at: "2026-06-08 06:50"
    event: "Errors peaked at about 34% of requests (approximate time)."
  - at: "2026-06-08 07:11"
    event: "GitHub posted its first public notice."
  - at: "2026-06-08 08:36"
    event: "Affected services were fully restored."
contributing_factors:
  - "Automatic detection and blocking did not stop this kind of traffic."
  - "Signed-out visitors and automated workflows used the same routes."
interview: "Give public and signed-in traffic separate capacity and limits, so abuse cannot starve signed-in users."
source: 'https://www.githubstatus.com/incidents/m7n7sm0sr1pz'
sourceLabel: GitHub Status Page
source_quote: >-
  This degraded our ability to respond to unauthenticated requests, causing
  requests to queue beyond timeout thresholds and return gateway timeout errors.
archive_url: "https://web.archive.org/web/20261121040706/https://www.githubstatus.com/incidents/m7n7sm0sr1pz"
date_added: '2026-07-14'
verified: true
---
