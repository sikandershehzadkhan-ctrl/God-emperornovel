# ADR-0038: Canonical migration foundation ported onto current main

- Status: Proposed
- Date: 2026-12-05
- Owners: Database and data-integrity owner; platform architecture and release owner
- Scope: Imperial Novel D1 migration sequence 0012–0050

## Context

The canonical migration work accumulated on PR #384 while the main branch continued to evolve. PR #384 is now materially diverged and overlaps current-main deployment, Worker, route, authorization, and ownership contracts. Merging that branch wholesale would risk replacing newer safeguards and architecture metadata.

The current main branch contains the baseline migrations through 0011. The canonical migration package adds user profile/preferences and identity history, chapter revision/publication support, media rights and storage integrity, payment review/refund controls, runtime integrity, account lifecycle workflows, ratings, atomic AI claims, rights-gated OmniPortal support, and the Imperial XP ledger.

## Decision

Port the SQL migrations 0012–0046 and 0048–0050 onto a clean branch created from the exact current main commit. Preserve migration 0047 as retired and never reuse it. Bind each new migration reservation to the pull request that introduces it. Keep existing mainline source, deployment workflows, package scripts, route registry, authorization registry, and shared-surface ownership registry unchanged in this first schema-only slice.

This decision does not approve runtime integration or production execution. Follow-up work must add migration-specific regression coverage, canonical checksum/reconciliation tooling, the production deployment hard-block, and runtime/source integration through separate reviewed changes that preserve current-main contracts.

## Invariants

1. Existing migrations and reservations are immutable. Corrections use new forward migrations.
2. Every new migration has one unique sequence and a matching reservation bound to the same pull request.
3. Migration 0047 remains retired.
4. Migration 0050 is an append-only XP ledger schema foundation. It does not award XP, expose rank APIs, grant administrative authority, or configure founder identity.
5. Production D1 remains untouched during this architecture work. No remote query, backup, restore, migration, or data mutation is authorized by this ADR.
6. Production release requires verified schema provenance and checksums, a successful backup/restore rehearsal, a production-shaped migration rehearsal, exact-head CI, and explicit owner approval.

## Consequences

The migration package can be reviewed against current main without importing the stale PR's unrelated history. The first port is intentionally incomplete as an application release: source integration, migration tests, audit/reconciliation scripts, deploy gate wiring, and package test commands remain separate required gates.