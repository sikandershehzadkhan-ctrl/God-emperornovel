# Imperial Novel production D1 baseline recovery plan

- Status: Proposed for review; not approved for execution
- Date: 2026-12-07
- Target: `god-emperornovel-db`
- Related: ADR-0041, PR #410, PR #407, read-only audit run 47519476109

## Executive finding

The audited production database has 44/44 required core runtime tables and 48 application/system tables, but no standard `d1_migrations` ledger and no `media_assets` table. Its schema marker is `16.64.0`. The audit was read-only. It did not establish the complete object definitions, historical SQL execution sequence, or a tested restore.

The current deploy workflow has an unsatisfiable ordering for this observed baseline:

1. Before its first D1 mutation, it requires a populated `d1_migrations` ledger and `media_assets`.
2. The migration step later uses `wrangler d1 execute --remote --file` for migrations 0009-0011. This executes SQL but does not use Wrangler's tracked D1 migration runner.
3. That step does not create `media_assets`; canonical definitions 0018 and 0019 are in the separate migration-package PR #407.
4. Therefore, the current workflow cannot establish the missing prerequisites it demands, and simply bypassing the gate would still leave the migration history untracked and the media schema absent.

Do not weaken the gate to get past this deadlock.

## Evidence boundaries

Keep these records separate:

- **Observed schema baseline:** exact tables, columns, indexes, triggers, foreign keys, constraints, defaults, and relevant row/data invariants captured by a fresh read-only audit.
- **Historical execution evidence:** which old migration files actually ran. This remains unknown unless trustworthy deployment records establish it.
- **Repository content manifest:** hashes of SQL files currently reviewed in Git. This proves repository bytes, not historical production execution.
- **Forward migration ledger:** records future migrations applied through Wrangler's supported migration mechanism.

Cloudflare's documented D1 migration ledger records migration names and timestamps, not SQL-content checksums. Never claim the native ledger alone proves historical SQL bytes.

## Proposed recovery sequence

### Gate 0: Freeze and preserve

- Keep production deployment blocked.
- Do not write guessed rows into `d1_migrations`.
- Do not point `wrangler d1 migrations apply` at the full historical `migrations/` directory on production.
- Retain the current production backup/recovery bookmark and arrange a verified restore rehearsal before release approval.

### Gate 1: Complete read-only inventory

Run a newly reviewed read-only audit that exports canonical definitions and metadata for every production table, index, trigger, view, foreign key, and column. Include row counts and targeted invariants for tables affected by the proposed migration. Record the exact audit workflow run, job, date, target database, and artifact digest.

The earlier 44/44 table count is useful evidence, but is not a substitute for this full schema snapshot. Do not infer missing DDL from table names or the schema marker.

### Gate 2: Choose one permanent forward migration stream

A candidate architecture is to preserve the existing numbered historical SQL package unchanged as an archive/reference and introduce a separately named, permanent forward-only migration directory for the adopted production baseline and all future schema changes. The exact directory and Wrangler configuration must be selected and tested before implementation.

If this approach is accepted, the first tracked migration must be an explicitly named **adoption/baseline event**, not a fabricated list of historical migrations. It must not claim that migrations 0001-0050 ran. Its SQL and execution semantics must be verified with Wrangler on a disposable database; a comment-only/no-op baseline is only a candidate until proven to be accepted and recorded correctly by the pinned Wrangler version.

All subsequent production schema changes must use this same configured directory and the same native ledger. Do not alternate migration directories or create competing ledgers. Keep original historical files and their immutable reservations intact.

### Gate 3: Reconcile and add media schema

After the full schema snapshot is reviewed, prepare the media schema as a forward migration using the reviewed definitions from PR #407:

- Create `media_assets` and its owner/status and rights/status indexes.
- Create `comic_chapter_pages` and its chapter-order and asset indexes.
- Apply publication guard triggers only after the referenced tables exist.
- Verify the existing `users` and `chapters` parent structures and foreign-key behavior first.

The current 0018 SQL creates the media registry and comic-page table; 0019 adds publication guard triggers. Preserve the rights invariant: an asset is publishable only when it is both `ready` and rights-approved. Upload metadata alone must never enable publication.

Do not assume these files are already present in the PR #410 branch or already applied in production. Integrate/re-sequence only through reviewed source changes and immutable migration governance.

### Gate 4: Disposable rehearsal

Build a disposable fixture from the reviewed production schema snapshot with anonymized/minimal representative rows. Rehearse the exact intended Wrangler version, config, migration directory, and complete workflow sequence.

Test at minimum:

- Fresh fixture adoption and ledger creation.
- Re-run/idempotency behavior where intended.
- Existing object and partially initialized object detection.
- Foreign-key and trigger behavior.
- Preservation of all pre-existing rows and identifiers.
- Interruption between migrations and safe retry.
- A failed migration leaves a clear, recoverable state.
- Post-migration schema matches the reviewed expected schema.
- A restore rehearsal from the selected backup/recovery point succeeds and passes integrity and application-level checks.

A local SQLite test is useful but does not replace an environment-specific D1/Wrangler rehearsal. Do not create paid resources or incur charges without explicit owner approval.

### Gate 5: Rebuild the deployment workflow

Only after the recovery mechanism is proven, revise deployment ordering so that:

1. Source validation and exact attestation verification run first.
2. A fresh read-only preflight confirms the target database and expected baseline.
3. Backup/recovery prerequisites and explicit approval are verified.
4. The approved forward migration runner applies only the reviewed forward migration stream.
5. Post-migration checks verify all expected schema objects and invariants.
6. Worker deployment occurs only after database verification.
7. Post-deploy route, API, sitemap, asset, and health checks run.

Remove raw `d1 execute --file` use for tracked migrations. Reserve direct SQL execution for explicitly documented one-off operations that have their own approval, audit, and recovery procedure.

The workflow must not require `media_assets` before the approved migration that creates it. It must also not treat a newly created baseline ledger as proof of historical migration execution.

## Approval requirements

This plan is documentation only. It does not authorize:

- Production D1 writes or schema changes.
- Manual creation or modification of `d1_migrations`.
- Migration execution or backup restoration.
- Creation of remote Cloudflare resources.
- Worker deployment or release-gate bypass.

Any production execution requires a separate, explicit owner approval after the complete inventory, reviewed migration package, disposable rehearsal, backup restore rehearsal, and exact release artifact are available.

## Current status

| Work item | Status |
|---|---|
| Read-only production audit | Completed |
| Exact full schema snapshot | Not yet established |
| Historical migration execution provenance | Unknown |
| Permanent forward migration stream design | Proposed |
| Media schema source definitions | Available in PR #407; not proven in production |
| Disposable D1/Wrangler rehearsal | Not run |
| Backup restore rehearsal | Not run |
| Deploy workflow sequencing correction | Not implemented |
| Production release approval | Blocked |
