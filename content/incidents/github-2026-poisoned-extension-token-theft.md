---
id: github-2026-poisoned-extension-token-theft
company: GitHub
title: Poisoned IDE extension exposes GitHub internal repositories
year: 2026
date: '2026-05-18'
duration: ~5 days to containment
classes:
  - dependency
patterns:
  - supply-chain-compromise
  - credential-reuse
  - audit-log-tampering
impact: >-
  About 4,300 private internal GitHub repositories were copied and secrets from
  11 internal repositories were extracted, but no evidence showed access to
  customer enterprises, organizations, or their repositories.
trigger: >-
  A malicious update to a popular VS Code extension auto-installed on an
  employee's laptop and harvested the employee's GitHub CLI login token.
mechanism: >-
  The stolen token let the attacker push workflows that printed internal
  secrets, then delete the run logs; reused bot, automation, and Slack tokens
  extended access to internal APIs and Slack until canary tokens raised an
  alert.
lesson: >-
  Editor extensions run with the developer's own access, so they need the same
  vetting, version pinning, and scrutiny as code dependencies.
interview: >-
  Developer tools run with the same access as the person using them, so treat
  them like code dependencies. Pin versions and allow only approved extensions.
source: >-
  https://blog.github.com/security/update-on-the-may-2026-github-security-incident/
sourceLabel: GitHub Blog
source_quote: >-
  On May 18, 2026, an attacker stole a GitHub CLI OAuth token from a GitHub
  employee's laptop through a malicious release of a widely used third-party
  Visual Studio Code extension, Nx Console (nrwl.angular-console v18.95.0).
archive_url: ''
date_added: '2026-12-18'
last_verified: '2026-12-18'
verified: false
---
