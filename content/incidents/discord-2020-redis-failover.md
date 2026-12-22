---
id: discord-redis-failover
company: Discord
title: "A cloud migration tipped over Redis"
year: 2017
date: "2017-10-13"
duration: "2 h 51 min"
duration_minutes: 171
classes:
  - cascade
  - automation-misfire
patterns:
  - provider-automation
  - failover-bug
  - cascade
summary: "Some Discord servers appeared offline in October 2017, and then every user was disconnected for a full restart. Google's cloud platform had automatically moved a Redis node, which exposed a failover bug Discord already knew about."
affected:
  - "Discord servers"
  - "Discord API"
  - "real-time messaging system"
impact: "Some Discord servers appeared offline, then every user was disconnected for a full restart. Millions of clients reconnected over 20 minutes."
cause: "Automatic cloud migration took a Redis primary offline and exposed a known failover bug"
trigger: "Google's cloud platform automatically migrated a Redis node acting as the primary for Discord's API services, and the node dropped offline."
mechanism: "A known bug made Discord's API handle the Redis failover badly. The API recovered within the hour, but nodes in other services had begun to misbehave, ran out of memory and failed. That spread through the real-time system until engineers restarted everything. Discord did not establish exactly why it spread."
fix: "Restarting the API servers cleared the first problems. Discord then restarted the whole service, which disconnected everyone, and corrected a setting that was meant to let users reconnect quickly."
lesson: "Your cloud provider's routine automation, such as migrating a machine, is an event your failover code must survive. Test failover against real triggers, not just clean kills."
timeline:
  - at: "2017-10-13 21:01"
    event: "The Redis primary was migrated automatically and dropped offline (approximate time)."
    failure: true
  - at: "2017-10-13 21:15"
    event: "A rolling restart of the API finished, but delays continued."
  - at: "2017-10-13 21:57"
    event: "The API was back to normal, after fixes to a caching rule and a failed Cassandra cluster."
  - at: "2017-10-13 22:41"
    event: "Monitoring showed a new anomaly."
  - at: "2017-10-13 22:46"
    event: "A misbehaving node was found to be making some Discord servers appear offline."
  - at: "2017-10-13 22:55"
    event: "Nodes in another cluster were found to be misbehaving too."
  - at: "2017-10-13 23:07"
    event: "Engineers decided to restart the whole service, forcing every user to reconnect."
  - at: "2017-10-13 23:33"
    event: "Service slowly began to recover."
  - at: "2017-10-13 23:52"
    event: "Service was fully restored."
detection: "Real-time metrics and monitoring alerted engineers in the same minute as the migration."
contributing_factors:
  - "The failover bug was already known and was due to be fixed in the next few weeks."
  - "A misconfigured caching rule made clients call an expensive API route aggressively."
  - "Those requests overloaded a Cassandra cluster."
  - "A setting that helps users reconnect quickly and safely was wrong because of human error."
  - "Monitoring did not cover some early signs of the wider failure."
interview: "Test failover with the events your cloud provider can actually trigger, not only clean shutdowns."
source: "https://status.discordapp.com/incidents/qk9cdgnqnhcn"
sourceLabel: "Discord status"
source_quote: ""
archive_url: "https://web.archive.org/web/20191208211931/https://status.discordapp.com/incidents/qk9cdgnqnhcn"
date_added: "2026-06-23"
verified: true
---
