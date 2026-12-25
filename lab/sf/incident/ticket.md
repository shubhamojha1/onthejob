SEV-1: customer jobs are not starting

You are on call for a hosted CI service. Customers push code and we run their jobs.

- Customers report that jobs stay "queued" and never start.
- New jobs are still being accepted, so the queue is growing.
- Support first noticed it shortly after 18:00 UTC.
- All pods show as Running and Ready.
- The infrastructure team was working on the production cluster today. Their
  notes are in ~/changes.log on the jumpbox.

Get jobs running again and make sure it stays fixed. Do not lose customer jobs.
