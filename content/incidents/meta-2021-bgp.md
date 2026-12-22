---
id: meta-2021-bgp
company: Meta
title: "The day Facebook deleted itself from the internet"
year: 2021
date: "2021-10-04"
duration: "~5 h 30 min"
duration_minutes: 330
classes:
  - dns-bgp
  - dependency
patterns:
  - bgp-withdrawal
  - circular-dependency
  - internal-tools-down
summary: "Facebook, WhatsApp and Instagram went offline worldwide for about 5 hours 30 minutes in October 2021. A routine maintenance command had accidentally cut every connection between Meta's data centers."
affected:
  - "Facebook"
  - "WhatsApp"
  - "Instagram"
impact: "Facebook, WhatsApp and Instagram went offline worldwide. Many internal tools failed too, and engineers had to travel to the data centers to fix it."
cause: "Maintenance command cut all backbone connections between data centers"
trigger: "A routine backbone-maintenance command, meant to assess capacity, accidentally severed all backbone connections between data centers."
mechanism: "Meta's DNS servers withdrew their BGP routes when they lost backbone reachability — a designed safety reflex. With DNS unreachable, every property vanished, and the very tools needed to fix it were on the network that was down."
fix: "Remote access was down, so engineers went to the data centers in person and brought the backbone network back. They then raised the load carefully, because a sudden surge of traffic could have caused new crashes."
lesson: "A safety mechanism reacting to a bigger failure can amplify it. Watch for circular dependencies where the tools to fix an outage are taken out by it."
timeline:
  - at: "2021-10-04 15:40"
    event: "Cloudflare saw a peak of routing changes from Facebook (approximate time)."
  - at: "2021-10-04 15:50"
    event: "The facebook.com name stopped resolving on Cloudflare's DNS resolver (approximate time)."
    failure: true
  - at: "2021-10-04 15:58"
    event: "Cloudflare noticed that Facebook had stopped announcing the routes to its DNS servers."
  - at: "2021-10-04 21:00"
    event: "Routing activity from Facebook's network resumed (approximate time)."
  - at: "2021-10-04 21:20"
    event: "The facebook.com name resolved again. Services needed longer to return fully."
contributing_factors:
  - "A bug in the audit tool let the faulty command through."
  - "Both primary and backup network access were down, so engineers had to go to the data centers."
  - "Losing DNS broke many of the internal tools used to investigate outages."
  - "Physical security made it slow to reach and modify the hardware."
  - "Services had to return gradually, because a sudden surge could have caused new crashes."
interview: "Treat DNS and network routing as critical dependencies. Keep recovery tools available when the production network is down."
source: "https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/"
sourceLabel: "Engineering at Meta"
second_source:
  url: "https://blog.cloudflare.com/october-2021-facebook-outage/"
  label: "Cloudflare blog"
  note: "first-hand network measurements; the duration is how long facebook.com could not be found"
source_quote: ""
archive_url: "https://web.archive.org/web/20261214041545/https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/"
date_added: "2026-06-23"
verified: true
---
