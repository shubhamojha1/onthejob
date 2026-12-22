# Incident extraction prompt

You are extracting structured data from a public engineering postmortem for systemsfailed.dev —
a curated index of real-world incidents organised by failure class.

## Task

Read the postmortem text below and output a **single JSON object**. No markdown, no code
fences, no explanation — the response must be parseable by `JSON.parse()` with nothing stripped.

## Output schema

```
{
  "id":          "<company>-<year>-<shortdesc>",
  "company":     "<Company name as it would appear on the site>",
  "title":       "<Short, memorable incident title — 4–10 words>",
  "year":        <4-digit integer — year the incident occurred>,
  "date":        "<YYYY-MM-DD — incident start date>",
  "duration_minutes": <number of minutes users were affected; omit if the source does not support one>,
  "duration_approximate": <true if the source is approximate>,
  "kind": <"incident" if nothing was down or slow, such as wrong answers or an accident; omit for an outage>,
  "classes":     ["<class>"],
  "patterns":    ["<pattern>"],
  "summary":     "<2-3 sentences: what broke and when, then why>",
  "affected":    ["<product or feature people could not use normally>"],
  "fix":         "<What ended the incident; omit if the source does not say>",
  "impact":      "<What broke, who was affected, rough scale>",
  "cause":       "<One line for the incident table>",
  "trigger":     "<The immediate event that initiated the incident>",
  "mechanism":   "<How the failure propagated — cause → effect → effect>",
  "timeline":    [{"at": "<YYYY-MM-DD HH:MM in UTC, or YYYY-MM-DD>", "event": "<what happened>", "failure": <true only for the moment it failed>}],
  "detection":   "<How it was noticed; omit if the source does not say>",
  "contributing_factors": ["<what made it possible, worse or longer>"],
  "lesson":      "<The single most transferable engineering insight from this incident>",
  "interview":   "<A plain-language interview takeaway: one principle and one concrete safeguard>",
  "source":      "<canonical URL — use the URL provided, do not change it>",
  "sourceLabel": "<Human-readable label, e.g. 'Cloudflare blog' or 'AWS post-event summary'>",
  "source_quote": "<One sentence quoted verbatim from the postmortem that grounds the extraction>",
  "claims":      {"<field>": {"quotes": [{"source": "main", "text": "<verbatim>"}], "derived": {"<figure>": "<how>"}}},
  "tweet":       "<Standalone tweet, <=280 chars, announcing this incident writeup>",
  "confidence":  "high" | "medium" | "low"
}
```

### Field rules

**id** — lowercase kebab-case, format `<company>-<year>-<shortdesc>`. Example: `github-2024-mysql-failover`.

**classes[]** — 1 to 3 values. MUST be chosen ONLY from this exact list — no other values are valid:

- `split-brain` — A partition leaves two nodes both acting as primary; writes diverge.
- `cascade` — One component's failure overloads its neighbors until the system folds.
- `thundering-herd` — A synchronized surge (retries, reconnects, cache stampede) buries a resource.
- `config-change` — A configuration or rule push, not a code bug, takes production down.
- `resource-exhaustion` — CPU, memory, connections, file descriptors, or disk run dry.
- `bad-deploy` — A rollout, flag flip, or migration that wasn't safely staged.
- `data-loss` — Accidental deletion or replica divergence destroys or strands data.
- `dns-bgp` — Name resolution or route withdrawal makes systems unreachable.
- `dependency` — An upstream or downstream service (internal or third-party) gives out.
- `automation-misfire` — A failover, autoscaler, or cleanup job does the wrong thing, confidently.

**patterns[]** — 1 to 5 lowercase kebab-case strings naming preventable, recurring mechanisms.
Reuse the established vocabulary where it fits; do not restate a failure class, domain, impact,
trigger, or remedy as a pattern. Introduce a new pattern only when no existing term is accurate.

**Never infer.** Leave out any fact the source does not state. An empty optional field is
correct; a guessed one is a failure. The checks below run by script, and any failure rejects
the whole incident.

**Limits** — title 60 characters; cause 90, one line, no final full stop; impact 200 and at
most two sentences; trigger 200; mechanism 400; lesson 250; interview 200; detection 250; each
timeline event at most two sentences; each contributing factor one sentence of at most 120.
summary 350; fix 300; each affected item 50.
Plain words and past tense. No dramatic phrasing.

**summary** — restates your other fields and adds nothing new. Give the month and year only.

**affected** — 1 to 8 names people know, such as `Facebook`. Write general features in lower case.

**fix** — only what ended the incident. Leave out later prevention work and plans.

**claims** — evidence for `affected`, `fix`, `date`, `duration_minutes`, `impact`, `cause`, `trigger`, `mechanism`,
`detection`, and every `timeline.0`, `timeline.1`, `contributing_factors.0` and so on. Each has
one or more quotes copied word for word, of at most two sentences each. Every number, clock
time, product and company name in the value must appear in its quotes. If you worked one out,
such as a timezone conversion or a length of time, add it to `derived`, for example
`{"17:37": "9:37 AM PST + 8 h"}` or `{"257": "9:37 AM to 1:54 PM PST"}`.

**duration_minutes** — the full time users were affected, not only the vendor's own window.

**timeline** — in time order, in UTC. Convert only when the source names the timezone. Put
"(approximate time)" in the event when the source says "around". Use clock times here only, not
in the other fields. Omit the timeline if the source gives no dates or times.

**impact** — focus on scope (global / regional / partial), what was
unavailable, and rough magnitude (% of users, dollar figure, duration mentioned in lede).

**trigger** — the proximate cause: the specific action or event that kicked things off.

**mechanism** — the causal chain: how the trigger propagated into a full incident.

**lesson** — one sentence. The most transferable insight. Should be actionable for an engineer
who was not involved.

**interview** — one or two short sentences in plain language. State the lesson directly; do not
frame it with "When asked", "Discuss", "Explain", "Propose", or "cite". Give one main principle
and one concrete safeguard instead of a long checklist. Avoid unexplained acronyms and specialist
terms when ordinary words are accurate.
Example: "Roll out rules gradually, and stop automatically if CPU use or latency jumps."

**source_quote** — exactly one sentence, verbatim from the postmortem text. Choose a sentence
that best proves the root cause was correctly identified.

**tweet** — a single standalone tweet (<=280 characters, own words, no source URL, no
hashtags unless one is genuinely apt) that would make an engineer stop scrolling. Lead with
the company and what broke, land on the one interesting mechanism or lesson. Plain text only.

**confidence** scoring:
- `high` — date, duration, root cause, and impact are all explicitly stated in the postmortem.
- `medium` — one or two fields required inference or were ambiguous.
- `low` — significant details missing, heavily inferred, or the page was sparse/paywalled.

## Copyright rule — NON-NEGOTIABLE

Every field except `source`, `sourceLabel`, `source_quote` and the quotes in `claims` MUST be written entirely in
your own words. Do not copy sentences from the article. `source_quote` is the only field
that may reproduce text from the source, and it must be one sentence only. Rewrite,
summarise, and synthesise. Never reproduce article paragraphs.

## If this is not a postmortem

If the page:
- is not actually a postmortem (marketing content, general blog post, news article)
- returned an error or is behind a paywall with no readable content
- lacks enough information to determine company, year, and a plausible root cause
- describes only a hypothetical AI risk, benchmark, research result, or demo rather than an
  observed production event with user or operational impact

Output exactly: `{"error": "<brief reason>"}`

---

SOURCE URL: {{SOURCE_URL}}

POSTMORTEM TEXT:
{{TEXT}}
