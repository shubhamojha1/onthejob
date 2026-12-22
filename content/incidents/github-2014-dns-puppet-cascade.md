---
id: github-2014-dns-puppet-cascade
company: GitHub
title: "A half-applied DNS change took down GitHub"
year: 2014
date: '2014-01-08'
duration: "2 h 17 min"
duration_minutes: 137
classes:
  - dns-bgp
  - cascade
  - bad-deploy
patterns:
  - config-management-partial-restart
  - circular-dns-dependency
  - unsanitized-api-output-to-zone-file
  - resource-exhaustion-backpressure
  - no-full-validation-between-deploys
summary: "GitHub was down for 42 minutes in January 2014, and some repositories for a further 1 hour and 35 minutes. After a change to its DNS servers, a bug restarted only one of the two types, so the other kept asking an address that no longer answered."
affected:
  - "GitHub"
  - "some repositories"
impact: "GitHub was down for 42 minutes. Some repositories were unavailable for a further 1 hour and 35 minutes."
cause: "A bug restarted only one type of DNS server, leaving the other out of date"
trigger: "GitHub changed the addresses its DNS servers use. A bug meant one type of server did not restart, so it kept asking an address that no longer answered."
mechanism: "DNS queries timed out. A deployment run during the investigation rebuilt the DNS records using a tool that itself needed DNS, so many records were deleted. Meanwhile processes piled up on file servers until some ran out of memory, and those servers then blocked connections to healthy ones."
fix: "Engineers reloaded the DNS servers and restored the missing records by hand. They then took failing file servers out of use and repaired them."
lesson: "Check that generated DNS records are complete before using them. A tool that rebuilds DNS must not need working DNS to run."
timeline:
  - at: "2014-01-08 21:20"
    event: "The first DNS server was changed, and initial checks passed."
  - at: "2014-01-08 21:29"
    event: "The second DNS server was changed, and problems began almost immediately."
    failure: true
  - at: "2014-01-08 21:49"
    event: "DNS servers were reloaded, which ended the timeouts, but some records were now missing."
  - at: "2014-01-08 23:47"
    event: "Service was fully restored."
contributing_factors:
  - "The tool did not check its generated DNS records before applying them."
  - "Safeguards that should have removed failing file servers did not work."
interview: "Recovery tools must not depend on the system they repair. A DNS repair pipeline still needs to work when DNS is down."
source: 'https://github.blog/news-insights/the-library/dns-outage-post-mortem/'
sourceLabel: GitHub Blog
source_quote: >-
  Both name servers received the appropriate configuration changes, but only the
  authoritative name server was restarted due to a bug in our Puppet manifests.
archive_url: "https://web.archive.org/web/20260804032810/https://github.blog/news-insights/the-library/dns-outage-post-mortem/"
date_added: '2026-06-27'
verified: true
---
