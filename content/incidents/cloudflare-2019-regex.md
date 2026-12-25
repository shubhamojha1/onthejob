---
id: cloudflare-2019-regex
company: Cloudflare
title: "The regex that ate every CPU"
year: 2019
date: "2019-07-02"
duration: "27 min"
duration_minutes: 27
classes:
  - config-change
  - resource-exhaustion
patterns:
  - no-staged-rollout
  - missing-safeguard
  - unbounded-blast-radius
summary: "Sites behind Cloudflare returned 502 errors worldwide for 27 minutes in July 2019, and its traffic fell by 80%. A new firewall rule, sent to every edge server at once, contained a regular expression that used up their CPU."
affected:
  - "sites behind Cloudflare"
  - "Cloudflare Dashboard"
  - "Cloudflare API"
impact: "Sites behind Cloudflare returned 502s worldwide and traffic fell by 80%. Customers could not reach Cloudflare's own dashboard or API."
cause: "WAF rule with a backtracking-prone regex was pushed to every edge server at once"
trigger: "A new WAF rule to detect XSS attacks was pushed to every edge server worldwide within seconds."
mechanism: "The rule's regular expression backtracked so heavily that it exhausted every CPU core handling web traffic. A protection that would have helped prevent this had been removed by mistake in a refactor weeks earlier."
fix: "Cloudflare switched off its web application firewall worldwide, and traffic and CPU use were back to normal within two minutes. It turned the firewall back on after testing a fix in one city."
lesson: "Config changes need the same staged rollout as code. \"It's just a rule\" is how a global outage starts."
timeline:
  - at: "2019-07-02 13:31"
    event: "An engineer merged the approved rule change."
  - at: "2019-07-02 13:37"
    event: "Automated tests passed. They did not check for runaway CPU use."
  - at: "2019-07-02 13:42"
    event: "The rule began deploying worldwide and CPU use climbed to nearly 100%."
    failure: true
  - at: "2019-07-02 13:45"
    event: "The first page went out, from a synthetic test of the WAF."
  - at: "2019-07-02 14:00"
    event: "The WAF was identified as the cause and an attack was ruled out."
  - at: "2019-07-02 14:02"
    event: "The team proposed disabling the WAF worldwide."
  - at: "2019-07-02 14:07"
    event: "The WAF was disabled worldwide, after delays getting into internal systems."
  - at: "2019-07-02 14:09"
    event: "Traffic and CPU returned to expected levels."
  - at: "2019-07-02 14:52"
    event: "The WAF was re-enabled worldwide with a fix in place."
detection: "A synthetic test that checks the WAF from outside Cloudflare paged three minutes after the deploy. Alerts for failing end-to-end tests, a global traffic drop and widespread 502 errors followed."
contributing_factors:
  - "The regular expression engine had no complexity guarantees."
  - "The test suite could not identify excessive CPU use."
  - "The procedure allowed a non-emergency rule change to go global without a staged rollout."
  - "The rollback plan needed two complete WAF builds, which took too long."
  - "The first alert for the global traffic drop took too long to fire."
  - "The outage blocked access to internal systems, and the bypass procedure was not well practised."
  - "Some reliability engineers had lost access because their credentials had timed out."
interview: "Roll out rules gradually, and stop the rollout automatically if CPU use or latency jumps."
source: "https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019/"
sourceLabel: "Cloudflare blog"
source_quote: ""
archive_url: "https://web.archive.org/web/20261205175820/https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019"
date_added: "2026-06-23"
verified: true
---
