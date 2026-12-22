# Content pipeline
Kind: data-format + interface
Status: agreed

## Goal
Every incident, old or new, passes the same extraction, evidence and format
checks, so readers can trust each fact and the text reads as one archive.

Items marked [proposed] were Claude's calls, approved by the user with this spec.

## Why
- The first 15 incidents have no supporting quote; the first ten checked needed
  corrections to durations, figures or wording in nine cases.
- Ingest checks the date, clock times, trigger and mechanism. It never checks the
  summary, its figures or the duration.
- `npm run ingest-apply`, used by `/ingest`, runs no source checks. On the other
  routes a failed check only adds a label to the pull request.
- `verified: true` is set by hand, with nothing behind it.

## Flow
extract with quotes, check evidence, check format, write files, open a draft
pull request, user approves.

All three routes (`ingest`, `ingest-apply`, `statuspage-worker`) call one shared
function for the two checks. A failure writes nothing and opens no pull request;
it prints the field, the value and the reason, so it can be fixed by hand.

## Evidence
- One file per incident: `content/evidence/<id>.json` [proposed]. It maps each
  field to its quotes. It is kept apart so incident files stay readable.
- Fields that need a quote: `date`, `duration_minutes`, `impact`, `cause`,
  `trigger`, `mechanism`, `fix`, `affected`, `detection`, each `timeline` entry and each
  `contributing_factors` entry.
- `title`, `lesson` and `interview` are our own words and need none [proposed].
- `summary` only restates the page. Its numbers and names must already be in
  another field's quotes, or be the incident's own month, year or duration.
- At ingest: every quote must be word for word in the fetched source.
- In `npm run check`, without a network: every number in a value must be in
  one of its quotes, and so must every name. Otherwise the evidence file states
  how it was derived, such as a timezone conversion or two times subtracted.
- Each evidence file records the date its quotes were last confirmed.
  `npm run evidence -- <id>` confirms them again, so a changed source is noticed.
- If a source blocks automated downloads, the user saves it in a browser and the
  same command checks that copy (`--main` or `--second`). The page still links to
  the original.
- Quotes stay short, at most two sentences each [proposed]. The source page
  itself is never stored.

## Sources
- `source` stays the main one: the postmortem or statement from the organisation
  that had the incident.
- An incident may cite a second source for facts the main one leaves out. It must
  be authentic, meaning one of these [proposed]:
  1. another publication by the organisation itself;
  2. an official record: a regulator, court or government body;
  3. an organisation that observed or measured the incident first-hand, writing
     about its own data.
- Not accepted: news reports, encyclopedias, forums, social media posts by third
  parties, and AI summaries. They can lead us to an authentic source.
- Each quote names the source it came from. The page lists both sources and says
  what the second one is.
- If the two disagree, the main source wins and the difference goes to the user.
- A script can check that a source is on an approved list of publishers, not that
  it is authentic. Adding a publisher to that list needs the user's approval.

## Format
| Field | Rule |
|---|---|
| `duration` | Generated from `duration_minutes`, such as `2 h 48 min`. Hours up to 100, so `73 h`, then days, so `14 days`. A "~" marks an approximate source. No minutes reads "Not stated". |
| `cause` | One line, at most 90 characters, no final full stop. |
| `impact` | One or two sentences, at most 200 characters [proposed]. |
| `summary` | Two or three sentences, at most 350 characters. The first says what broke and when. Month and year only, and no month when the date is an estimate. |
| `affected` | One to eight products or features, by the names people use. Every capitalised word must be in its quote. |
| `fix` | What ended the incident, at most 300 characters. No plans for later. Left out when the source does not say. |
| `trigger` | At most 200 characters [proposed]. |
| `mechanism` | At most 400 characters [proposed]. |
| `lesson` | At most 250 characters [proposed]. |
| `title` | At most 60 characters. |
| `interview` | At most 200 characters. |
| `detection` | At most 250 characters. |
| `contributing_factors` | One sentence each, at most 120 characters. |
| `timeline` events | One or two sentences, past tense, UTC. |

- Plain words, no dramatic phrasing such as "the gut-punch". Known phrases go in
  a small banned list; the rest is for review [proposed].

## Verified
`verified` is true only when an evidence file exists, both checks pass and the
user has approved the pull request. The page says "Checked against the source"
only then.

## Invariants
- No fact is published without a quote from one of its linked sources.
- A missing fact is left out, never estimated.
- A failed check blocks; it never only warns.
- `npm run check` needs no network and spends no API tokens.

## Targets
- All 41 incidents have evidence files that pass.
- The new offline checks add under 2 seconds to `npm run check`.

## Non-goals
- Judging whether wording is fair. That stays with the user's review.
- Changing failure classes or adding fields readers can see.

## Rollout
1. Shared check functions with tests, and the evidence format.
2. All three ingest routes use them; the extraction prompt asks for quotes.
3. Evidence files for the ten incidents already reviewed.
4. The remaining 31 in batches of five, each reviewed by the user.
5. The checks are required for every incident in `npm run check`, with no
   exceptions. Done 2026-12-22.

Step 2 edits `scripts/ingest-core.ts`, so the user's open changes there must be
committed first.
