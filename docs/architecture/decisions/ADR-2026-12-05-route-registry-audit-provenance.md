# ADR-2026-12-05: Route registry audit provenance and ownership references

- **Date:** 2026-12-05
- **Status:** Proposed
- **Related:** ADR-0030, ADR-0035, ADR-0036, `IMPERIAL-ROUTE-REGISTRY-01N.json`, `IMPERIAL-ROUTE-OWNER-CATALOG-01N.json`, and `SHARED-SURFACE-OWNERSHIP.json`

## Context

The route registry manifest is a shared architecture contract. It records the public page-shell routes, dynamic route patterns, canonical URL behavior, access-policy evidence, locale and RTL behavior, navigation exposure, lifecycle state, and sitemap eligibility. It also pins the source blobs from which those claims were audited.

Two maintenance defects were found during the 2026-12-05 foundation review:

1. The manifest still identified a 2026-11-20 audit and an earlier mainline source commit even though the pinned source blobs remained unchanged and matched the current mainline tree.
2. The route-registry change procedure referred to the removed schema-v1 `IMPERIAL-ROOT-OWNERSHIP-REGISTRY-01N.json`. The repository now has two deliberately separate contracts: `SHARED-SURFACE-OWNERSHIP.json` is the sole canonical schema-v2 registry for tracked repository paths and import direction; `IMPERIAL-ROUTE-OWNER-CATALOG-01N.json` assigns route-domain accountability.

Stale audit metadata makes it harder to establish which source snapshot supports a route claim. Conflating route accountability with repository path ownership also directs contributors to a non-existent governance file.

## Decision

1. Refresh `auditDate` and `sourceCommit` whenever the route manifest is reviewed against a new mainline source snapshot.
2. Keep source-blob pins for the Worker dispatcher, sitemap renderer, runtime route registry, canonical URL helper, and API authorization registry. Verify each pin against the tracked Git tree during the review; do not update a pin merely to make it appear current.
3. Keep route-domain ownership in `IMPERIAL-ROUTE-OWNER-CATALOG-01N.json`.
4. Keep tracked-file ownership, allowed contents, shared-surface rules, and import direction exclusively in `SHARED-SURFACE-OWNERSHIP.json`.
5. Do not represent a source audit as live production verification. Live HTTP behavior, deployed assets, sitemap output, cache behavior, and production D1 state require separate runtime evidence.
6. Use a date-based ADR identifier for this narrowly scoped decision to avoid reusing a numbered ADR identifier while divergent integration branches contain competing ADR sequences.

## Consequences

- The route manifest's audit date and source commit identify the exact reviewed mainline snapshot.
- Source pins provide independently checkable blob-level provenance.
- Contributors are directed to the correct registry for route accountability and repository path ownership.
- Source-level route-registry validation and production release verification remain separate acceptance gates.
- This decision does not authorize production deployment, database mutation, new third-party content ingestion, or enabling rights-gated integrations.

## Validation

For the 2026-12-05 refresh, the five pinned source blobs were compared against the Git tree at main commit `a265bd7c9708bb6d076c5cd71d95ee0590a4f6b0`; all five hashes matched. The route registry validation workflow is required on the exact pull-request head. No production deployment or D1 mutation was performed.
