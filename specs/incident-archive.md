# Incident archive redesign
Kind: interface + data-format
Status: agreed

## Goal
Turn systemsfailed.dev from a landing page into a technical incident archive:
engineers scan, sort and filter every incident in one table, then read each one
as a postmortem.

Items marked [proposed] were Claude's calls, approved by the user with this spec.

## Homepage
- Colour band: site header, featured incidents, and a chart with one tower of blocks per
  incident, oldest to newest. Height is duration on a log scale. An unknown
  duration is one row of hollow blocks, never an invented height.
- Towers react calmly to the pointer: blocks shift slightly, the tower stretches
  a little, and both glide back without wobbling. Its incident takes the place of the caption, where it stays so the
  link can be reached. Clicking a tower opens it; on touch, sliding explores and
  the named link opens.
- "Start a cascade" knocks every tower down in turn; they rebuild themselves.
- Pointing at a table row raises its tower. Towers outside the filters fade.
- The chart is one tab stop with arrow keys. With reduced motion set, nothing
  moves. The canvas stops drawing when it is at rest.
- The band leads with one practice case: its question, its scene and a "Decide what
  to do" button. `CURRENT_CASE` in `src/lib/site.ts` chooses it by hand.
- The chart supports it at full height, with one small caption. The tower of the case's
  incident turns solid white and stretches, and its year is marked, unless the reader points at another tower
  or filters.
- Below: topics, filters, table, email follow box, failure classes, plain footer. No
  other CTAs, stats or cards.
- Every incident is in the prerendered HTML. No row cap, no virtualizer.
- Columns: date, incident (title, then cause), failure class, company, duration
  (with a small bar on the same log scale). The slug is on the incident page.
- All five columns sort, using buttons in the headers with `aria-sort`.
  Default: date, newest first.
- Filters: search, class, company, year. Different filters combine with AND.
- `?class=`, `?company=` and `?pattern=` links keep working, including old pattern names. An active pattern
  shows as a removable text filter.
- At 900px and below each row is a stacked entry with a sort dropdown; table
  semantics are kept for screen readers.

## Incident page
Colour band: a drawing of the first listed failure class, then a large title.
Every class has a drawing, also shown on its class page. A new class is not
complete without its own drawing; the typecheck fails until it has one.
Drawings react to the pointer, and clicking knocks them down.

A row of facts follows: date, duration, company and classes. Each section then
puts its heading in a left column and its content beside it, in this order:

| Section              | Source                                  |
|----------------------|-----------------------------------------|
| Summary              | `impact`                                |
| Timeline (UTC)       | `timeline` (new)                        |
| Detection            | `detection` (new)                       |
| Root cause           | `trigger`, then `mechanism`             |
| Contributing factors | `contributing_factors` (new)            |
| Lessons              | `lesson`                                |
| Patterns             | `patterns`                              |
| Sources              | `source`, `archive_url`, date the evidence was checked, ID |
| Failed the same way  | three most related incidents            |
| Learn from it        | topics that compare this incident; left out when none do |
| Interview prep       | its practice case, if any, and a link to `/interview?incident=<id>` |
| Follow               | email follow box                        |

The `interview` text appears only on the Interview prep page: an incident page is
about the incident, and ends with a link to its talking point. Trigger and mechanism sit side by side. Figures in the summary are red.
A new section with no data is left out, and one line under Sources names what is
missing: "Not recorded yet: timeline, detection."

## Learning pages
Incidents are the evidence. Topics and practice cases teach from them.

- `/learn/<topic>` (`content/topics.ts`) compares at least three incidents around one
  design question: short answer, what real systems did, options with their costs,
  practice, and two or three outside resources with a reason to read each.
- `/interview/<case>` (`content/cases.ts`) takes one incident step by step. What
  happened stays hidden until the reader has chosen. It ends with a redesign question,
  the real incident, resources and the next case.
- Topics can be about any kind of failure. There is no fixed list: a topic is added when
  enough incidents, old or new, have something to say about the same question.
- Facts match the incident's own record. Advice is this site's own, and the page says so.
- The build fails on a link to a missing incident or topic, or a step with no strong answer.
- Topics are linked from the homepage and incident pages. They join the header once
  there are three.

## Data format
All new fields start optional, so existing files stay valid.

| Field                  | Shape                                             |
|------------------------|---------------------------------------------------|
| `cause`                | one line, max 90 characters [proposed]            |
| `duration_minutes`     | positive number; omitted when the source is vague |
| `timeline`             | list of `at` (quoted, UTC, `YYYY-MM-DD HH:MM` or `YYYY-MM-DD`), `event`, optional `failure: true` |
| `detection`            | text                                              |
| `contributing_factors` | list of text                                      |

- `duration` remains the displayed text; `duration_minutes` only sorts.
- `cause` becomes required once all 41 are reviewed and ingest emits it.
  Until then a row without `cause` shows `trigger`.

- A timeline out of time order fails validation. The error names the file, the
  entry and the entry it conflicts with, so it can be fixed by hand.
- A day-only entry fits anywhere within its day; equal times are valid.
  [AI-picked]
- Sorting by failure class uses the first class listed in the file.

## Visual rules
- IBM Plex Mono: IDs, dates, durations and timestamps. Public Sans: everything
  read, at strongly different sizes.
- One cobalt band in both themes. Dark, on navy, is the default whatever the system
  setting. Light, on pale blue paper, is the reader's choice and is remembered.
  Switching fades the page colours together over half a second.
- One muted tone for secondary text and one tone for rules.
- `--failure` red marks failure class labels, duration meters, summary figures
  and `failure: true` timeline entries. Never focus, hover or ordinary links.
- Graphics are drawn from data or failure behaviour. No images.
- Link preview images (`scripts/og-cards.ts`) look like the page headers and take
  their colours from `global.css`. Raise `CARD_VERSION` when their design changes.
- No gradients, shadows, rounded corners, icons or logos.

## Invariants
- Never infer a timeline, detection or contributing factor. Each comes from the
  original postmortem, or it is listed as not recorded yet.
- Local times are converted to UTC only when the source states the timezone.
- Incidents without `duration_minutes` sort last in both directions.
- Existing URLs, search, RSS and sitemap keep working.
- Filters from the URL apply after mount, so prerendered HTML hydrates cleanly.
- Timelines and other detail-only fields stay out of the homepage bundle.

## Targets
- All 41 incidents present in the built `index.html`.
- No horizontal page scroll at 360px on home, incident, class and interview.
- Body text and red labels at least 4.5:1 contrast in both themes.
- No hydration errors loading a production `/?pattern=` link.

## Non-goals
- Taxonomy changes.
- Backfilling timelines, detection and contributing factors before launch.
- Removing npm packages; the user runs any uninstall.

## Approaches considered
- A. Existing data only: fastest, but no timeline, detection or factors.
- B. Optional fields, filled gradually: full layout now, some empty sections.
  **Picked by the user.**
- C. Backfill first: complete pages, but blocked on re-reading 41 sources.

## Steps (one PR each)
1. [edge] Add `npm run check` and a repo `CLAUDE.md` naming it.
2. [core] Schema fields and duration sorting, with tests.
3. [edge] Draft `cause` and `duration_minutes` for all 41; user reviews each.
4. [edge] New stylesheet, header and homepage table.
5. [edge] Incident page.
6. [edge] Class, interview and 404 pages; delete unused components.
7. [edge] Ingest prompts, scripts and docs emit the new fields.
8. [edge] Backfill from sources in small batches; user reviews each batch.

## Decisions
- 2026-12-25: the site teaches system design from real failures of any kind, not only
  reliability. A practice case replaces the rotating featured incidents on the homepage.
- 2026-12-25: patterns come from a fixed list, `content/patterns.ts`. The 137 free-form
  tags became 34, because most were used once and could not link similar incidents.
- 2026-12-24: one brand colour. Cobalt replaces vermilion, so both themes, the link
  previews and the icon match. The featured incident and the chart competed for
  attention, so the chart lost its own headline. Its towers keep their full height.
- 2026-12-24: the homepage gave a new visitor no place to start, and incident
  pages ended without a next step. The user approved a featured incident, a follow
  box and links to Interview prep, which the first version of this spec ruled out.
- 2026-12-22: the first build (two neutrals, slug-led table) felt lifeless. The
  user picked the outage-chart direction from mockups; it replaces those rules.
- The ID is the existing slug, not a short number such as `SF-0041`: it matches
  the URL and needs no new permanent field.
