# ADR-0050: Server-rendered public catalogue discovery

- **Date:** 2026-12-30
- **Status:** Proposed
- **Owners:** Discovery Experience; Worker Platform
- **Related:** ADR-0046, ADR-0049, `API-AUTHORIZATION-REGISTRY-01N.json`

## Context

The catalogue route is publicly indexable, but its initial HTML is only a JavaScript boot shell. Public novel detail pages now have a server-rendered baseline. Catalogue discovery needs the same resilient baseline so search crawlers, link unfurlers, assistive technology, and readers on constrained devices can see actual published stories before client hydration.

## Decision

1. The Worker will server-render the canonical `/catalog` route using the same published and rights-cleared eligibility predicate as the public catalogue API.
2. Search, genre, tag, status, kind, language, author, minimum-rating, sort, and pagination inputs will be parameter-bound. Sort expressions remain selected from a fixed allowlist.
3. The response will contain only the existing public novel projection, actual published chapter counts, actual ratings when present, and actual genre labels. It will not synthesize titles, ratings, counts, views, or taxonomy.
4. Result pagination is bounded by the existing catalogue pagination normalizer. The page renders a GET filter form and crawlable novel detail links.
5. User-specific library state, private author information, unpublished works, and chapter bodies are excluded.
6. Existing client-side catalogue behavior remains responsible for interactive hydration. No schema migration or production data mutation is introduced.

## Security and data boundaries

- Every displayed database value is HTML-escaped; cover URLs use the existing safe URL validator.
- Rights and publication eligibility are enforced in the Worker query, not delegated to client filtering.
- Query values use prepared-statement bindings; sort selection is a fixed expression allowlist.
- Canonical and robots policies remain owned by the existing route registry.

## Validation

A build-gated regression test covers XSS escaping, unsafe image URLs, crawlable novel links, actual catalogue counts, selected filters, pagination URLs, and empty results. Existing catalogue query policy, public projection, rights eligibility, route registry, API authorization, and production deployment gates remain required.

## Evidence boundary

This ADR records the source-level implementation and test scope. It does not claim production deployment, search-engine indexing, or an increase in catalogue inventory.
