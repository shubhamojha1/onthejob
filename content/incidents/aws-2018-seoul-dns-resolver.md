---
id: aws-2018-seoul-dns-resolver
company: AWS
title: Config change killed Seoul region DNS for 84 minutes
year: 2018
date: '2018-11-22'
duration: "1 h 24 min"
duration_minutes: 84
classes:
  - config-change
  - dns-bgp
patterns:
  - missing-config-validation
  - no-minimum-capacity-guardrail
  - missing-removal-throttle
  - regional-blast-radius
summary: "EC2 instances in the AWS Seoul region could not reliably look up DNS names for 84 minutes in November 2018. A configuration update had removed the setting for the minimum number of healthy DNS servers, so too few were left to answer."
affected:
  - "DNS lookups from EC2 instances in Seoul"
impact: "EC2 instances in the Seoul region could not reliably look up DNS names for 84 minutes. Network connections and DNS lookups outside EC2 were not affected."
cause: "Config update removed the minimum number of healthy DNS servers"
trigger: "A configuration update wrongly removed the setting for the minimum number of healthy hosts in the DNS fleet that serves EC2."
mechanism: "Without the setting, the system used a very low default, so fewer healthy hosts stayed in service. With less capacity, DNS queries from EC2 instances began to fail. Engineers first stopped more hosts being removed, then restored capacity, which took most of the recovery time."
fix: "Engineers stopped any more healthy servers from being removed, then brought the DNS fleet back to its previous size."
lesson: "Check that a config change makes sense before applying it. If a minimum capacity setting goes missing, stop the change instead of falling back to a very low default."
timeline:
  - at: "2018-11-21 23:19"
    event: "DNS lookups on EC2 instances began to have problems."
    failure: true
  - at: "2018-11-21 23:21"
    event: "Engineers were alerted."
  - at: "2018-11-21 23:48"
    event: "Engineers found the root cause."
  - at: "2018-11-22 00:43"
    event: "DNS queries from EC2 instances fully recovered."
detection: "Engineers were alerted two minutes after the problem began."
contributing_factors:
  - "Configuration updates were not checked for whether they made sense."
  - "Nothing limited how much healthy capacity could be removed each hour."
interview: "Reject unsafe configuration changes. If a minimum capacity setting is removed, do not silently replace it with a dangerous default."
source: 'https://aws.amazon.com/message/74876-2/'
sourceLabel: AWS Post-Event Summary
source_quote: >-
  The root cause of DNS resolution issues was a configuration update which
  incorrectly removed the setting that specifies the minimum healthy hosts for
  the EC2 DNS resolver fleet in the AP-NORTHEAST-2 Region.
archive_url: "https://web.archive.org/web/20260716060634/https://aws.amazon.com/message/74876-2/"
date_added: '2026-06-27'
verified: true
---
