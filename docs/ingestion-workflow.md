# Incident ingestion workflow

How a public postmortem goes from a URL to a live page on systemsfailed.dev.

---

## Quick reference — standard process

This is the day-to-day workflow for adding a new postmortem using Claude Code as the LLM (no API key required).

```
1. npm run queue                              — see what the bot has surfaced
2. npm run queue -- --pick <n>               — print the full URL for entry #n
3. npm run ingest-prep -- <url>              — fetch page + fill prompt
4. Paste content/queue/.pending-extract.md   — into this Claude Code chat
   Claude extracts JSON → saves to content/queue/.pending-result.json automatically
5. npm run ingest-apply -- content/queue/.pending-result.json
                                             — validate, archive, write .md, open draft PR
6. Review the draft PR on GitHub → merge when satisfied
```

The discovery bot runs daily via GitHub Actions and keeps the queue topped up — you only ever do steps 3–6 manually.

---

## Overview

```
URL → fetch page text → LLM extraction with quotes → evidence and format checks → archive → draft PR → human review → merge
```

Every route runs the same checks, defined in `scripts/lib/evidence.ts`. A failure writes
nothing, opens no PR, and lists each field with its problem. The rules, limits and
accepted sources are in `specs/content-pipeline.md`.

| Command | What it does |
|---|---|
| `npm run check` | Checks every incident in the repo against its saved quotes. No network. |
| `npm run evidence -- <id>` | Confirms one incident's quotes against the live source again. |

If a source blocks downloads, save the page in a browser and pass it with `--main <file>`
to `ingest-prep`, `ingest-apply` or `evidence`.

There are two paths depending on whether you have an Anthropic API key:

| | Automated | Manual |
|---|---|---|
| LLM step | Claude API | Paste into Claude Code |
| Command | `npm run ingest -- <url>` | `ingest-prep` → Claude Code → `ingest-apply` |

---

## Finding candidates

The discovery bot runs daily and appends new postmortem URLs to `content/queue/candidates.json`.
It also watches official OpenAI, Google, and Google DeepMind feeds for production-failure
language; the Ubuntu worker polls OpenAI and Anthropic status pages directly. Candidates
still pass the same primary-source and production-impact gates as conventional incidents.

```bash
# See what's in the queue
npm run queue

# Run the discovery bot manually (also runs automatically via GitHub Actions)
npm run discover

# Preview a one-time curated-list backlog without writing candidates.json
npm run discover:backfill:dry

# Import that backlog into a manual-review holding state
npm run discover:backfill
npm run queue -- --status review
```

Backfilled list entries are never consumed automatically: they remain `review`
until a human confirms that the linked page is an attributable primary source.
Run `npm run ingest -- <url>` directly for an approved review entry; successful
ingestion marks it `done`. Pick ordinary discovered URLs with `status: "new"`
from the queue output.

---

## Path A — Automated (requires `ANTHROPIC_API_KEY`)

### 1. Set your API key

```powershell
$env:ANTHROPIC_API_KEY = "sk-ant-..."
```

Get a key at [console.anthropic.com/settings/api-keys](https://console.anthropic.com/settings/api-keys). Cost per extraction: ~$0.01–0.03.

### 2. Run ingest

```bash
npm run ingest -- <url>
```

The script will:
1. Fetch the postmortem page and extract readable text
2. Send it to Claude with the prompt in `prompts/extract-incident.md`
3. Check the output: schema, quotes, figures, names and format. A failed attempt is sent back once, then blocked
4. Save the source URL to the Internet Archive
5. Write `content/incidents/<id>.md` with `verified: false`, and its quotes in `content/evidence/<id>.json`
6. Create a git branch, commit, push, and open a **draft PR**
7. Mark the URL as `done` in the queue

### 3. Review the draft PR

Open the PR link printed by the script. The PR body shows:
- All extracted fields
- Every fact beside the quote that supports it
- Confidence score (🟢 high / 🟡 medium / 🔴 low)

Low-confidence PRs get a `needs-review` label automatically.

Check the extracted fields against the original postmortem. Merge when satisfied.

---

## Path B — Manual (no API key needed)

Uses Claude Code as the LLM step.

### 1. Prep — fetch the page and fill the prompt

```bash
npm run ingest-prep -- <url>
```

This fetches the postmortem page, fills the extraction prompt template, and saves it to `content/queue/.pending-extract.md`. The terminal will print next steps.

### 2. Extract — paste into Claude Code

Open `content/queue/.pending-extract.md` and paste its full contents into this Claude Code session.

Claude will extract the JSON and write it directly to `content/queue/.pending-result.json` — no manual copy-paste needed.

### 3. Apply — validate, archive, write, and PR

```bash
npm run ingest-apply -- content/queue/.pending-result.json
```

This does everything from step 3 onward in Path A: the checks, Internet Archive, writing the `.md` file, and opening a draft PR.

### 5. Review the draft PR

Same as Path A — check the PR body against the original, merge when satisfied.

---

## After merging

The archive workflow (`.github/workflows/archive.yml`) runs automatically on merge and fills a blank `archive_url` with the Internet Archive's newest copy. If the archive has no copy, the job fails and prints a link for making one by hand.

To run `npm run prebuild` (or `npm run dev`) to regenerate the JSON index and confirm the new incident appears on the home page.

---

## Tuning extraction quality

The LLM prompt lives at `prompts/extract-incident.md` and is versioned with the repo. Edit it to improve extraction — changes take effect on the next `ingest` run without touching any script code.

Key things to tune:
- **Field descriptions** — make them more specific if a field keeps coming out wrong
- **`classes[]` examples** — the allowed list is already exhaustive; do not add values here
- **`confidence` thresholds** — adjust the scoring criteria if you're getting too many low/high ratings

---

## Schema reference

All fields are defined in `src/schema/incident.ts`. The `classes[]` field must use values from `content/taxonomy.ts` exactly — the validation step will reject anything else.

| Field | Required | Notes |
|---|---|---|
| `id` | ✓ | lowercase kebab-case, e.g. `github-2024-mysql-failover` |
| `company` | ✓ | |
| `title` | ✓ | 4–10 words |
| `year` | ✓ | Integer |
| `date` | ✓ | YYYY-MM-DD |
| `duration` | ✓ | Generated from `duration_minutes`, e.g. `2 h 48 min` |
| `kind` | — | `incident` when nothing was down or slow; leave out for an outage |
| `duration_minutes` | — | Omitted if the source supports none |
| `cause` | ✓ | One line, up to 90 characters |
| `timeline`, `detection`, `contributing_factors` | — | Only what the source states |
| `second_source` | — | Added by hand, from an approved publisher |
| `classes` | ✓ | 1–3 values from taxonomy |
| `patterns` | ✓ | 1–5, from `content/patterns.ts` |
| `summary` | ✓ | Two or three sentences that restate the page |
| `affected` | ✓ | Products or features, e.g. `Facebook`, `WhatsApp` |
| `fix` | — | What ended the incident, if the source says |
| `impact` | ✓ | One or two sentences |
| `trigger` | ✓ | |
| `mechanism` | ✓ | |
| `lesson` | ✓ | |
| `interview` | ✓ | |
| `source` | ✓ | Valid URL |
| `sourceLabel` | ✓ | |
| `source_quote` | — | One verbatim sentence from the postmortem |
| `archive_url` | — | Populated by `npm run archive` |
| `date_added` | ✓ | Set automatically by ingest scripts |
| `verified` | ✓ | Always `false` on ingestion; set to `true` manually after verification |
