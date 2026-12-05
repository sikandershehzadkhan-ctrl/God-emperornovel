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

## Safety

This change adds a fail-closed workflow gate, static regression assertions, and documentation only. It does not access production credentials, query production D1, write data, apply migrations, restore backups, or publish the Worker.
