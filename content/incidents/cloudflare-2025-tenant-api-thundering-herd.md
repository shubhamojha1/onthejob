---
id: cloudflare-2025-tenant-api-thundering-herd
company: Cloudflare
title: "A dashboard bug overwhelmed Cloudflare's own API"
year: 2025
date: '2025-09-12'
duration: "1 h 15 min"
duration_minutes: 75
classes:
  - thundering-herd
  - cascade
patterns:
  - react-dependency-array-bug
  - authorization-service-shared-fate
  - thundering-herd-on-restart
  - bad-patch-during-incident
  - missing-staged-rollout
summary: "Cloudflare's dashboard was badly disrupted for 1 hour 15 minutes in September 2025, and its API during two periods. A bug in a new dashboard version flooded a service that every API request depends on."
affected:
  - "Cloudflare dashboard"
  - "Cloudflare API"
impact: "Cloudflare's dashboard was severely affected throughout, and its API during two periods. Traffic through Cloudflare's network was not affected."
cause: "Dashboard bug flooded a service that every API request depends on"
trigger: "A new dashboard version called the Tenant Service API far more often than needed. The extra calls coincided with an update to that service."
mechanism: "Each time the page redrew, the dashboard repeated a call it should have made once. The calls overwhelmed the Tenant Service, which checks whether API requests are allowed, so other APIs returned errors too. When the service restarted, every dashboard signed in again at once and overloaded it again."
fix: "Cloudflare limited requests to the overloaded service and gave it more resources, which brought back most of the API. The dashboard recovered once later changes to that service were undone."
lesson: "Give any service that every request depends on spare capacity, gradual releases and automatic rollback. One bug in a client can be enough to overload it."
timeline:
  - at: "2025-09-12 16:32"
    event: "A dashboard version with the bug was released."
  - at: "2025-09-12 17:50"
    event: "A new version of the Tenant Service was deployed."
  - at: "2025-09-12 17:57"
    event: "The Tenant Service was overwhelmed and the dashboard began to fail."
    failure: true
  - at: "2025-09-12 18:17"
    event: "With more resources, API availability rose to 98%, but the dashboard did not recover."
  - at: "2025-09-12 18:58"
    event: "A change meant to restore the dashboard made the API fail again."
  - at: "2025-09-12 19:12"
    event: "That change was reverted and the dashboard fully recovered."
detection: "Automatic alerts quickly brought in the right people."
contributing_factors:
  - "The Tenant Service did not have enough capacity for a spike like this."
  - "The service had not yet moved to the release system that rolls back automatically."
  - "Engineers could not easily tell repeated requests from new ones."
interview: "One client bug can overwhelm a shared service. Limit repeated requests before they reach critical authorization systems."
source: >-
  https://blog.cloudflare.com/deep-dive-into-cloudflares-sept-12-dashboard-and-api-outage/
sourceLabel: Cloudflare Blog
source_quote: >-
  Because this object was recreated on every state or prop change, React treated
  it as "always new," causing the useEffect to re-run each time.
archive_url: "https://web.archive.org/web/20261208182551/https://blog.cloudflare.com/deep-dive-into-cloudflares-sept-12-dashboard-and-api-outage/"
date_added: '2026-06-27'
verified: true
---
