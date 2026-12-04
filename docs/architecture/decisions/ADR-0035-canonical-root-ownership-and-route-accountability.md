# ADR-0035: Canonical root ownership and route-accountability separation

- **Date:** 2026-12-04
- **Status:** Proposed
- **Related:** ADR-0032, ADR-0021, `SHARED-SURFACE-OWNERSHIP.json`, and `IMPERIAL-ROUTE-REGISTRY-01N.json`

## Context

The repository had two overlapping root-ownership models. The schema-v2 `SHARED-SURFACE-OWNERSHIP.json` registry already provides fail-closed ownership for every tracked path, accountable roles, allowed contents, dependency direction, shared-surface policy, ADR requirements, and relative-import validation. The older schema-v1 `IMPERIAL-ROOT-OWNERSHIP-REGISTRY-01N.json` was still invoked by the normal build and was also being used as an indirect source of route-domain owner identifiers.

Repository path ownership and route accountability are related but distinct contracts. A route owner identifies the product/engineering domain accountable for a route; it is not a declaration that the same identifier owns every repository file in that domain.

## Decision

1. Treat `SHARED-SURFACE-OWNERSHIP.json` schema v2 as the sole canonical repository path-ownership registry, consistent with ADR-0032.
2. Run the v2 ownership-governance self-tests as part of the normal `npm run build` and expose them through `npm run check:root-ownership`.
3. Keep full tracked-path, changed-path, and relative-import enforcement in the migration-governance pull-request workflow, where the base commit is available.
4. Move route accountability identifiers into the dedicated `IMPERIAL-ROUTE-OWNER-CATALOG-01N.json`. Route registry tests validate route owners against this catalog, not against repository path ownership.
5. Remove the superseded schema-v1 root ownership registry and its validator so there is one authoritative path-ownership model.

## Consequences

- The normal build now exercises the canonical v2 ownership policy's self-tests.
- Pull-request governance continues to validate the complete tracked inventory, changed paths, and allowed import direction.
- Route accountability remains explicit without conflating page-domain ownership with file-system ownership.
- New route owner identifiers require an explicit catalog entry and route-registry regression coverage.

## Validation

The updated build invokes the v2 governance self-tests. The route-registry regression test validates catalog shape, unique route-owner identifiers, route-owner coverage, route lifecycle, shell parity, canonical metadata, access-policy coverage, and sitemap eligibility. Migration governance remains responsible for full-repository path/import enforcement.

No production deployment, production D1 mutation, or production secret change is included.
