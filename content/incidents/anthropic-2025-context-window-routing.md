---
id: anthropic-2025-context-window-routing
company: Anthropic
title: "Claude requests routed to the wrong context servers"
year: 2025
date: "2025-08-05"
duration: "44 days"
kind: incident
duration_minutes: 63360
classes:
  - bad-deploy
  - config-change
patterns:
  - routing-change
  - sticky-routing
  - missing-production-quality-monitoring
summary: "From August 2025, a routing bug sent some Claude Sonnet 4 requests to servers set up for much longer inputs, and they gave worse answers. A routine load-balancing change later raised the share from 0.8% of requests to 16% in the worst hour."
affected:
  - "Claude Sonnet 4"
  - "Claude Code"
impact: "Some Claude Sonnet 4 requests got worse answers, rising from 0.8% of requests to 16% in the worst hour. About 30% of active Claude Code users had at least one message sent to the wrong servers."
cause: "Routing bug sent requests to servers set up for much longer inputs"
trigger: "A routing bug introduced on August 5 sent some requests to servers set up for an upcoming feature. A routine load-balancing change on August 29 then sent many more the same way."
mechanism: "Requests with short inputs went to servers configured for inputs of up to a million tokens, which gave worse answers. Routing was sticky, so follow-up messages tended to go back to the same wrong server. Two other bugs overlapped with this one, so user reports seemed to contradict each other."
fix: "Anthropic corrected the routing so that short and long requests went to the right servers. The fix went out on September 4 and reached every platform by September 18."
lesson: "A successful request can still give a bad answer. Test answer quality continuously on the real production system, and link spikes in complaints to recent infrastructure changes."
timeline:
  - at: "2025-08-05"
    event: "The routing bug was introduced."
    failure: true
  - at: "2025-08-29"
    event: "A load-balancing change sent many more requests to the wrong servers."
  - at: "2025-08-31"
    event: "In the worst hour, 16% of Sonnet 4 requests were affected."
  - at: "2025-09-04"
    event: "The fix began rolling out."
  - at: "2025-09-18"
    event: "The fix reached the last platform, AWS Bedrock."
detection: "Users began reporting worse answers in early August, but the reports looked like normal variation. More frequent reports led to an investigation in late August."
contributing_factors:
  - "The company's own tests did not show the problem users were reporting."
  - "Privacy controls limited which conversations engineers could examine."
  - "A spike in complaints was not linked at first to the load-balancing change."
interview: "A successful request does not mean the model answered well. Test every serving path and record the route without storing user content."
source: "https://www.anthropic.com/engineering/a-postmortem-of-three-recent-issues"
sourceLabel: "Anthropic engineering postmortem"
source_quote: "We relied too heavily on noisy evaluations."
archive_url: "https://web.archive.org/web/20261020141707/https://www.anthropic.com/engineering/a-postmortem-of-three-recent-issues"
date_added: "2026-08-08"
verified: true
---
