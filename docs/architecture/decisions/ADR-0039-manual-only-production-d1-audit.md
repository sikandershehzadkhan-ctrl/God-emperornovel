# ADR-0039: Manual-only approval boundary for production D1 audits

- Status: Proposed
- Date: 2026-12-05
- Decision owners: platform operations and database governance

## Context

The production D1 audit workflow reads production database schema and aggregate operational evidence using Cloudflare credentials. Although the audit is designed to be read-only, a repository push must not be sufficient authorization to access production infrastructure. The previous workflow included a `push` trigger scoped to its own workflow file and a job condition that treated a push as authorization. That made ordinary repository changes capable of initiating production reads without a deliberate operator action.

## Decision

The production D1 audit workflow is manual-only. It may run only through `workflow_dispatch`, and its required confirmation input must default to `no`. The audit job must require the workflow-dispatch event and an explicit `yes` confirmation. Pushes, pull requests, and schedules are not authorization.

The audit statements remain read-only. They may inspect SQLite metadata, D1 migration history, schema markers, and approved aggregate counts. They must not contain DML, DDL, migration application, restore, or deployment operations.

## Consequences

- Ordinary commits and pull requests cannot trigger production D1 access through this workflow.
- An operator must deliberately dispatch the workflow and affirm the read-only audit.
- The audit result is evidence, not deployment approval.
- Production migration and Worker deployment remain governed by separate release gates and explicit approval.
- CI must statically enforce the trigger, default confirmation, explicit condition, and read-only statement boundary.

## Safety

This decision changes workflow policy and tests only. It does not execute the audit, access Cloudflare credentials, read production D1, apply migrations, restore data, or deploy the Worker.
