---
id: basecamp-2014-ddos-extortion
company: Basecamp
title: Extortion DDoS took Basecamp down for 45 minutes
year: 2014
date: '2014-03-24'
duration: "2 h 36 min"
duration_minutes: 156
classes:
  - resource-exhaustion
  - dependency
patterns:
  - no-ddos-mitigation-vendor
  - slow-incident-communication
  - status-page-shared-fate
summary: "Attackers flooded Basecamp's network with junk traffic in March 2014 and demanded money to stop. Basecamp and the company's other services were completely down for 45 minutes, and slow or unreliable for the rest of the attack."
affected:
  - "Basecamp"
  - "the company's other services"
impact: "Basecamp and the company's other services were completely down for 45 minutes. They were slow or unreliable for the rest of the attack, and some users were cut off for almost an hour longer."
cause: "Attackers flooded the network with more than 20 Gbps of junk traffic"
trigger: "Criminals launched a denial-of-service attack and demanded money to stop it."
mechanism: "The attack combined four methods of flooding a network. Basecamp filtered traffic through a single provider and worked with it to remove the junk. Other providers had also put Basecamp in network quarantine, so some users could not get back in until after the attack ended."
fix: "Basecamp filtered its traffic through a single provider, which helped remove the junk. Some users stayed cut off for longer, because other providers had quarantined its network."
lesson: "Load-test your status page for the traffic an outage brings, and tell customers within minutes of finding a problem."
timeline:
  - at: "2014-03-24 13:32"
    event: "The attack began."
    failure: true
  - at: "2014-03-24 15:12"
    event: "The main attack ended (approximate time)."
  - at: "2014-03-24 16:08"
    event: "Access was restored for everyone."
contributing_factors:
  - "Customers were not told until 20 minutes after the attack was discovered."
  - "The status page also had problems under record traffic."
interview: "Status pages must handle the traffic an outage creates. Load-test them before an incident."
source: 'https://signalvnoise.com/posts/3729-basecamp-network-attack-postmortem'
sourceLabel: Signal v. Noise (Basecamp blog)
second_source:
  url: "https://signalvnoise.com/posts/3728-basecamp-was-under-network-attack-this-morning"
  label: "Basecamp blog"
  note: "the same-day post; it says the attackers demanded money"
source_quote: >-
  Although we were successful at posting information to our status site (which
  is hosted off site), the site received more traffic than ever in the past, and
  it too had availability problems.
archive_url: "https://web.archive.org/web/20260305044913/https://signalvnoise.com/posts/3729-basecamp-network-attack-postmortem"
date_added: '2026-06-25'
verified: true
---
