# ADR-0040: Manual-only production schema preflight

- Status: Proposed
- Date: 2026-12-05
- Decision owners: platform operations and database governance

## Context

The production schema preflight uses Cloudflare credentials to inspect the live Worker and production D1 schema. Its previous workflow definition included a `push` trigger scoped to changes to the workflow file and treated that push event as sufficient authorization. A normal repository change could therefore initiate a production infrastructure read without an operator deliberately requesting it.

The manual-only boundary established for the production D1 audit in ADR-0039 must apply consistently to every workflow that accesses production D1, including read-only diagnostics.

## Decision

The production schema preflight is manual-only:
- `workflow_dispatch` is its sole trigger.
- The required `confirm_read_only_preflight` input defaults to `no`.
- The job runs only when the event is `workflow_dispatch` and the operator explicitly selects `yes`.
- Pushes, pull requests, and schedules are not authorization.

The workflow remains read-only. It may use SELECT and PRAGMA statements to inspect production. It must not apply migrations, mutate data, restore backups, or deploy the Worker.

## Consequences

- Commits and pull requests cannot automatically access production through this preflight.
- Operators must deliberately dispatch and confirm the read-only operation.
- A successful preflight is evidence only, not production release approval.
- CI statically enforces the trigger and confirmation boundary.

## Safety

This change modifies workflow policy, tests, and documentation only. It does not dispatch the workflow, access Cloudflare credentials, query production D1, apply migrations, restore data, or deploy the Worker.
