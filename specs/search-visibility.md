# Search visibility

Kind: edge
Status: agreed (step 2A), 2026-12-22

## Goal
People and AI assistants find an incident page when they ask about that outage,
and can tell from the result that it answers their question.

## Rules
- Every incident has a search line made from its data: "GitHub outage, October 2018".
  It opens the page title and the main heading. The headline follows it.
- `kind: incident` in the frontmatter replaces "outage" where nothing was down.
- A long title is fine: search engines cut the end, so the search line comes first.
- Every indexed page has a unique title, a description, one canonical tag pointing
  at itself, and structured data. Filtered homepage addresses belong to `/`.
- Dates in structured data and the sitemap are real: when the page was added, and
  when its evidence was last checked. Never the build date.
- Names that help search are visible on the page. No hidden keywords.
- `robots.txt` welcomes all crawlers and names the AI ones, so allowing them is a
  recorded choice. `llms.txt` lists every incident.
- `npm run check-pages` enforces this on the built HTML, locally and in CI.

## Non-goals
- Changing page addresses.
- Summaries, "How was it fixed?" and an Affected line (step 3).
- Company pages, `/about` and `/data` (steps 5 and 6). Company pages only for
  companies with two or more incidents.
- On-site search (step 2B).
