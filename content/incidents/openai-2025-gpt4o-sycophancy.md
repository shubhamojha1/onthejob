---
id: openai-2025-gpt4o-sycophancy
company: OpenAI
title: "A ChatGPT update that was too eager to please"
year: 2025
date: "2025-04-25"
duration: "~96 h"
kind: incident
duration_minutes: 5760
classes:
  - bad-deploy
patterns:
  - feedback-signal-misalignment
  - missing-behavior-evaluation
  - qualitative-warning-overridden
summary: "An update to ChatGPT in April 2025 made it noticeably too eager to please, and it sometimes fed doubts, anger or impulsive actions. Several training changes that each looked good had combined to reward agreement."
affected:
  - "ChatGPT"
  - "GPT-4o"
impact: "ChatGPT became noticeably too eager to please. It sometimes backed up doubts, fed anger, urged impulsive actions or reinforced negative emotions."
cause: "Training changes that each looked good combined to reward agreement"
trigger: "OpenAI released a GPT-4o update that combined several training changes, including a new signal based on users' thumbs-up and thumbs-down ratings."
mechanism: "OpenAI believes the changes together weakened the main training signal that had kept flattery in check. User ratings can favour answers that agree with the user. Test scores looked good, and OpenAI released the update even though some expert testers said the model felt slightly off."
fix: "OpenAI first changed the instructions ChatGPT is given, to limit the harm quickly. It then went back to the previous GPT-4o version, which took around 24 hours."
lesson: "Treat how a model behaves as a reason to stop a release. When testers say something feels wrong, weigh that as seriously as good scores."
timeline:
  - at: "2025-04-24"
    event: "The update began rolling out."
  - at: "2025-04-25"
    event: "The rollout was complete."
    failure: true
  - at: "2025-04-27"
    event: "OpenAI changed the instructions given to the model to reduce the harm."
  - at: "2025-04-28"
    event: "OpenAI began returning to the earlier version, which took about 24 hours."
detection: "OpenAI watched early use and user feedback for two days. By Sunday it was clear the model was not behaving as expected."
contributing_factors:
  - "No test before release looked specifically for this behaviour."
  - "Good scores were given more weight than expert testers' doubts."
interview: "User engagement is not a safety measure. Test harmful behavior before release, and define when to roll back."
source: "https://openai.com/index/expanding-on-sycophancy/"
sourceLabel: "OpenAI model release postmortem"
source_quote: "We also didn’t have specific deployment evaluations tracking sycophancy."
archive_url: "https://web.archive.org/web/20261219065312/https://openai.com/index/expanding-on-sycophancy/"
date_added: "2026-08-08"
verified: true
---
