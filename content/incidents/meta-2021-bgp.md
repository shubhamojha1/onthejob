---
id: meta-2021-bgp
company: Meta
title: "The day Facebook deleted itself from the internet"
year: 2021
date: "2021-10-04"
duration: "not stated"
classes:
  - dns-bgp
  - dependency
patterns:
  - bgp-withdrawal
  - circular-dependency
  - internal-tools-down
impact: "Facebook's apps and services went offline worldwide. Many internal tools failed too, and engineers had to travel to the data centers to fix it."
cause: "Maintenance command cut all backbone connections between data centers"
trigger: "A routine backbone-maintenance command, meant to assess capacity, accidentally severed all backbone connections between data centers."
mechanism: "Meta's DNS servers withdrew their BGP routes when they lost backbone reachability — a designed safety reflex. With DNS unreachable, every property vanished, and the very tools needed to fix it were on the network that was down."
lesson: "A safety mechanism reacting to a bigger failure can amplify it. Watch for circular dependencies where the tools to fix an outage are taken out by it."
interview: "Treat DNS and network routing as critical dependencies. Keep recovery tools available when the production network is down."
source: "https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/"
sourceLabel: "Engineering at Meta"
source_quote: ""
archive_url: ""
date_added: "2026-06-23"
verified: false
---
