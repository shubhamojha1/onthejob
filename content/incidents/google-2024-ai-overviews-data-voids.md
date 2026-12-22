---
id: google-2024-ai-overviews-data-voids
company: Google
title: "AI Overviews grounded answers in satire and trolls"
year: 2024
date: "2024-05-14"
duration: "~16 days"
kind: incident
duration_minutes: 23040
classes:
  - bad-deploy
patterns:
  - data-void-grounding
  - untrusted-content-grounding
  - workload-profile-blind-spot
summary: "Some Google searches in the U.S. showed AI answers that were odd, wrong or unhelpful in May 2024, such as advice to use glue on pizza. The answers had relied on joke pages and forum posts when good sources were scarce."
affected:
  - "AI Overviews in Google Search"
impact: "Some Google searches in the U.S. showed AI answers that were odd, wrong or unhelpful, such as advice to use glue on pizza. Answers that broke Google's content rules were rare."
cause: "AI answers relied on joke pages and forum posts when good sources were scarce"
trigger: "Google released AI Overviews to everyone in the U.S. Millions of people then tried searches that testing had not covered."
mechanism: "AI Overviews write answers from the top web results. For an unusual question, one of the only pages could be a joke that another site had republished, and the answer repeated it. Other wrong answers came from sarcastic forum posts or from misreading a page."
fix: "Google made more than a dozen changes. It limited AI Overviews for nonsense questions, used less satire, and relied less on user-written posts where they could mislead."
lesson: "An AI answer is only as good as the page behind it. When good sources are scarce, show ordinary search results instead of a written answer."
timeline:
  - at: "2024-05-14"
    event: "AI Overviews began rolling out to everyone in the U.S."
    failure: true
  - at: "2024-05-30"
    event: "Google explained the errors and said it had made more than a dozen improvements."
detection: "People shared odd and wrong answers on social media."
contributing_factors:
  - "The system was not good enough at spotting nonsense questions and jokes."
  - "Forum posts could be used for advice even when they were misleading."
interview: "AI answers depend on the sources they retrieve. Show citations and use normal search when those sources are weak."
source: "https://blog.google/products-and-platforms/products/search/ai-overviews-update-may-2024/"
sourceLabel: "Google product incident explanation"
second_source:
  url: "https://blog.google/products-and-platforms/products/search/generative-ai-google-search-may-2024/"
  label: "Google launch post"
  note: "gives the date AI Overviews began rolling out"
source_quote: "But some odd, inaccurate or unhelpful AI Overviews certainly did show up."
archive_url: "https://web.archive.org/web/20261215121212/https://blog.google/products-and-platforms/products/search/ai-overviews-update-may-2024/"
date_added: "2026-08-08"
verified: true
---
