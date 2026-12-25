---
id: basecamp-2018-events-table-integer-overflow
company: Basecamp
title: "Basecamp ran out of ID numbers and went read-only"
year: 2018
date: "2018-11-08"
duration: "4 h 50 min"
duration_minutes: 290
classes:
  - resource-exhaustion
patterns:
  - latent-bug-at-threshold
  - known-risk-not-actioned
  - shared-failure-domain
summary: "Basecamp 3 was read-only for almost five hours in November 2018, so people could see their work but not add or change anything. A busy database table had run out of ID numbers at 2,147,483,647."
affected:
  - "Basecamp 3"
impact: "Basecamp 3 was read-only for almost five hours. People could see existing messages, to-do lists and files, but could not add or change anything."
cause: "A busy database table ran out of ID numbers at 2,147,483,647"
trigger: "The table that records almost every action in Basecamp reached the highest ID number its column could hold."
mechanism: "Posting a message or updating a to-do list also writes a row to this table. Once it could take no new rows, practically every change in Basecamp failed. The fix was to switch the column to a larger number type, which took hours because the table was very large."
fix: "The team changed the table's ID column to a type that holds far larger numbers, after testing the change on a staging database. Basecamp came back once all the data had been checked."
lesson: "Treat a table running out of ID numbers as urgent. Track how fast the remaining numbers are being used, not only whether a fix is in progress."
timeline:
  - at: "2018-11-08 13:21"
    event: "The table ran out of ID numbers and Basecamp became read-only."
    failure: true
  - at: "2018-11-08 13:29"
    event: "The team found the problem and began work on a fix."
  - at: "2018-11-08 13:52"
    event: "The tested fix began running on the live database."
  - at: "2018-11-08 16:56"
    event: "The database change finished, and checks on the data began."
  - at: "2018-11-08 18:11"
    event: "Read-only mode ended."
detection: "The team was alerted at the moment the table ran out of numbers."
contributing_factors:
  - "A fix was already under way, but the team misjudged how quickly numbers were running out."
  - "Rails had moved to a larger number type by default in 2017, but this table was never changed."
interview: "Use 64-bit IDs for fast-growing tables, and alert well before the available ID range runs out."
source: >-
  https://web.archive.org/web/20220529044310/https://m.signalvnoise.com/postmortem-on-the-read-only-outage-of-basecamp-on-november-9th-2018/
sourceLabel: 'Signal v. Noise (Basecamp blog, archived)'
second_source:
  url: "https://web.archive.org/web/20191224171106/https://m.signalvnoise.com/update-on-basecamp-3-being-stuck-in-read-only-as-of-nov-8-922am-cst/"
  label: "Basecamp's live updates"
  note: "written during the outage; they give the date as November 8, while the later postmortem says November 9"
source_quote: >-
  The root cause was that our database hit the ceiling of 2,147,483,647 on our
  very busy events table.
archive_url: ""
date_added: '2026-07-04'
verified: true
---
