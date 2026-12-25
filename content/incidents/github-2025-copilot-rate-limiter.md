---
id: github-2025-copilot-rate-limiter
company: GitHub
title: "A feature flag blocked every Copilot request"
year: 2025
date: "2025-09-15"
duration: "25 min"
duration_minutes: 25
classes:
  - config-change
  - bad-deploy
patterns:
  - incomplete-rollout
  - missing-change-validation
  - unbounded-blast-radius
summary: "Most GitHub Copilot features were degraded for 25 minutes in September 2025. A partly released feature flag put a global rate limiter into an invalid state, and it refused every request with a 403 error."
affected:
  - "GitHub Copilot"
impact: "Most Copilot features were degraded for 25 minutes, as a rate limiter answered requests with 403 errors."
cause: "Partly released flag put the global rate limiter in an invalid state"
trigger: "A feature flag meant to loosen limits for some users was partly released to a global rate limiter."
mechanism: "The flag hit a case nobody had noticed in the rate limiting logic and left its configuration invalid. Instead of loosening limits for some users, the limiter blocked 100% of requests. Undoing the flag fixed it immediately."
fix: "GitHub undid the feature flag change, and Copilot recovered immediately."
lesson: "Test every state a feature flag can put a system in, including partly released ones. Try changes to shared controls on a small share of traffic first."
timeline:
  - at: "2025-09-15 17:55"
    event: "Copilot began refusing requests."
    failure: true
  - at: "2025-09-15 18:20"
    event: "Copilot recovered after the flag was undone."
contributing_factors:
  - "Tests before release did not cover this rate limiting case."
interview: "Activate only complete rate-limit configurations, and test each one on a small traffic slice before wider release."
source: "https://github.blog/news-insights/company-news/github-availability-report-september-2025/"
sourceLabel: "GitHub availability report"
source_quote: "The flag triggered behavior that unintentionally limited 100% of requests."
archive_url: "https://web.archive.org/web/20261115132039/https://github.blog/news-insights/company-news/github-availability-report-september-2025/"
date_added: "2026-08-08"
verified: true
---
