# ADR-0041: Fail-closed production schema provenance gate

- Status: Proposed
- Date: 2026-12-05
- Decision owners: platform operations and database governance

## Context

The read-only production audit found that the live D1 database has no standard `d1_migrations` ledger, reports a legacy `core_schema_version` marker, and is missing the `media_assets` table required by the audited release baseline. A marker alone does not establish which migrations were actually applied or whether their contents match the repository.

## Decision

The production deployment workflow must stop before any D1 migration or Worker publication unless all of the following are true:

1. An operator has explicitly set the repository variable `IMPERIAL_PRODUCTION_SCHEMA_RELEASE_APPROVED=true` after reviewing the complete schema provenance, checksum reconciliation, production-shaped rehearsal, and verified backup/restore rehearsal.
2. The commit contains `docs/operations/production-schema-release-attestation.json`, marked `releaseStatus: approved` only after review. `IMPERIAL_PRODUCTION_SCHEMA_EVIDENCE_SHA256` contains the 64-character SHA-256 digest of that exact file, and the workflow recomputes and compares the digest before accessing production D1.
3. The live database has a populated `d1_migrations` ledger.
4. The live database contains the audited `media_assets` table.

The workflow checks these conditions using read-only SQL before any migration application. Missing or unreadable evidence fails closed. The deployment workflow must never invent or backfill migration history merely to satisfy this gate.

## Consequences

- The current audited production database is expected to remain blocked until its migration provenance is reconstructed from trustworthy evidence and reconciled.
- The approval variable is a deliberate release attestation, not a substitute for the evidence itself.
- The evidence digest is checked against the exact committed JSON artifact, so a syntactically valid but unrelated digest cannot pass.
- The gate does not perform a migration, restore, or deployment and does not itself prove that a restore rehearsal occurred.
- Any later schema changes must update the evidence bundle and undergo a new review.

## Bootstrap and recovery sequencing

The current production audit found both prerequisites in items 3 and 4 absent. Because this gate runs before the deployment workflow's first D1 mutation, the ordinary deployment workflow cannot create either prerequisite while the gate is active. This is an intentional fail-closed stop, but it is also a bootstrap sequencing gap that must be resolved before a future release can proceed.

A separate, narrowly scoped baseline-recovery design is required. It must:

1. Establish the exact live schema through a fresh read-only inventory and compare tables, columns, indexes, constraints, and relevant defaults against a production-shaped fixture.
2. Reconstruct historical execution only from trustworthy deployment artifacts and reviewed evidence. A schema marker, matching table names, or a guessed migration list is not proof that a historical migration ran.
3. Define a truthful first-ledger/baseline strategy that records only the baseline operation actually performed. Never insert guessed historical rows into `d1_migrations` to make the release gate pass.
4. Add the missing `media_assets` and any dependent objects only through a separately reviewed, idempotent, forward-only operation after backup and rehearsal requirements are satisfied.
5. Test interruption, retry, pre-existing-object, constraint, and data-preservation behavior against a disposable production-shaped fixture before any owner-authorized production execution.

Until that separate procedure exists, is rehearsed, and receives explicit owner approval, the production release remains blocked. Do not weaken or bypass this gate to make the normal deploy workflow reach its migration step.

## Deployment workflow ledger and media-migration gap

A source inspection of `.github/workflows/deploy.yml` identifies two additional sequencing constraints that must be addressed by the recovery design:

- The current workflow applies migrations `0009`, `0010`, and `0011` using Wrangler's `d1 execute --remote --file=...` command. Those commands execute SQL files; they are not the Wrangler D1 migrations runner and do not establish a trustworthy native `d1_migrations` history for the files. Therefore, simply allowing this workflow past the new ledger preflight would not make the applied history complete or checksum-verifiable.
- The current deploy workflow does not apply `0018_media_asset_registry.sql` or `0019_media_publication_gates.sql`. Those files are present in the separate canonical migration package PR #407, not in the PR #410 source branch inspected for this decision. The current workflow's preflight requires `media_assets` before its migration step, but the step shown does not create it. PR integration and an explicitly reviewed media-schema rollout are therefore prerequisites, not assumptions.

The recovery design must distinguish three concepts rather than conflating them: (a) a truthful baseline record for the schema as observed at the time of recovery, (b) historical migration execution evidence, which must remain unknown unless independently proven, and (c) future migration tracking performed through a supported, repeatable migration mechanism. A baseline record must never claim that old SQL files were executed merely because their resulting objects happen to exist.

Before release approval, the deploy workflow must be revised and tested so that its ledger verification matches the actual migration mechanism, and so that every required schema change is applied before any gate requires the resulting objects. The complete sequence must be rehearsed against a disposable production-shaped database. No workflow or production changes are authorized by this ADR amendment.

## Safety

This change adds a fail-closed workflow gate, static regression assertions, and documentation only. It does not access production credentials, query production D1, write data, apply migrations, restore backups, or publish the Worker.


## Verified Wrangler migration-ledger semantics

The official Cloudflare D1 migrations documentation was reviewed on 2026-12-07: https://developers.cloudflare.com/d1/reference/migrations/ . Wrangler's migration workflow records each applied migration's name in the configured migrations table (by default, `d1_migrations`). The documented ledger is an execution-name record; it does not document a SQL-content digest or checksum column. Therefore:

- A native ledger row can support evidence that Wrangler recorded a migration name as applied, but it cannot by itself prove which exact SQL bytes were executed.
- A repository SHA-256 manifest proves the bytes currently present in the reviewed repository package. It does not retroactively prove that those bytes were the bytes executed against production.
- Historical SQL-content identity must remain **unverified** unless independent, trustworthy execution artifacts or deployment records establish it. Do not relabel repository hashes as production-applied checksums.
- `wrangler d1 execute --remote --file=...` executes SQL but is not the documented `wrangler d1 migrations apply` workflow and must not be represented as having populated Wrangler's migration ledger.
- `wrangler d1 migrations apply` applies the unapplied migration files discovered in the configured migration directory. It must not be pointed at the full historical directory on the audited production database until every pending file has been individually reconciled against the observed schema and data, and the complete result has passed a disposable production-shaped rehearsal.

The recovery design must explicitly specify the configured migration directory and ledger table for the baseline and for all future releases. If a separate baseline directory or ledger is proposed, document how subsequent releases will use it without accidentally replaying historical files or creating competing migration histories. Do not implement a baseline by inserting guessed rows, changing the production ledger manually, or invoking the normal migration runner against an unreviewed backlog.

This documentation update records verified tool semantics only. It does not authorize D1 queries, writes, migration execution, backup restoration, or deployment.


## Recovery plan reference

The proposed operational sequence, evidence boundaries, candidate forward-migration-stream design, disposable rehearsal requirements, and explicit non-authorization boundary are detailed in [PRODUCTION-D1-BASELINE-RECOVERY-PLAN.md](../../operations/PRODUCTION-D1-BASELINE-RECOVERY-PLAN.md). The plan is proposed for review only and does not authorize production operations.
