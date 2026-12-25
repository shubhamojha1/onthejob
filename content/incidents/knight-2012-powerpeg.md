---
id: knight-2012-powerpeg
company: Knight Capital
title: "$460M in 45 minutes"
year: 2012
date: "2012-08-01"
duration: "45 min"
kind: incident
duration_minutes: 45
classes:
  - bad-deploy
  - automation-misfire
patterns:
  - incomplete-rollout
  - dead-code-reactivated
  - missing-safeguard
summary: "Knight Capital sent millions of unintended stock orders into the market over 45 minutes in August 2012, and lost over $460 million. New code had not been copied to one of its eight servers, so an old trading function ran there instead."
affected:
  - "stock orders sent to the market"
impact: "Knight Capital sent millions of unintended stock orders into the market over 45 minutes. It lost over $460 million on the positions it was left holding."
cause: "Deploy missed one of eight servers, where a reused flag triggered old trading code"
trigger: "A technician did not copy new code to one of eight servers. On August 1, orders carrying a reused flag reached that server and triggered an old function called Power Peg."
mechanism: "Power Peg no longer counted how many shares had already been bought or sold. The missed server therefore kept sending new orders for customer orders that were already filled. Another part of the system knew they were filled, but that information never reached the order router."
lesson: "Check that every server received a deploy. Don't reuse flags, delete dead code, and keep a tested way to stop anything that touches money."
timeline:
  - at: "2012-07-27"
    event: "Knight began placing the new code on its servers in stages."
  - at: "2012-08-01"
    event: "The missed server ran the old code and sent millions of orders over 45 minutes."
    failure: true
contributing_factors:
  - "No second technician reviewed the deployment, and no written procedure required it."
  - "The old Power Peg code was left on production servers from 2003."
  - "The old code was not retested after part of it was moved in 2005."
  - "Automated reject messages were not built into system monitoring."
  - "Staff had no clear guidance on when to disconnect a malfunctioning system."
interview: "Detect partial deployments and make repeated deploys safe. Never let an outdated node run different business logic."
source: "https://www.sec.gov/litigation/admin/2013/34-70694.pdf"
sourceLabel: "SEC order (34-70694)"
source_quote: ""
archive_url: "https://web.archive.org/web/20240622204845/https://sec.gov/litigation/admin/2013/34-70694.pdf"
date_added: "2026-06-23"
verified: true
---
