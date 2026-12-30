# ADR-0051: Server-rendered public homepage shelves

- **Date:** 2026-12-30
- **Status:** Proposed
- **Owners:** Discovery Experience; Worker Platform
- **Related:** ADR-0049, ADR-0050, `API-AUTHORIZATION-REGISTRY-01N.json`

## Context

The public homepage previously depended on client hydration to expose discovery content. The catalogue and novel detail routes now have server-rendered public baselines. The homepage needs a similarly useful initial response for search crawlers, link previews, assistive technology, and readers on constrained devices.

## Decision

1. The Worker queries three bounded homepage shelves from D1: recently updated, popular by stored view count, and top rated by the stored rating field.
2. Every shelf uses the same published and rights-cleared predicate as the public catalogue: published work with original, public-domain, licensed, or authorized rights status.
3. Each query is bounded to eight novels. Published chapter counts are calculated from published chapters only. Top-rated excludes records with no positive rating.
4. Novel cards link to canonical public novel detail routes. Search submits to the existing catalogue route.
5. The homepage renders actual stored story metadata only. It does not synthesize titles, ratings, popularity, chapter counts, user activity, or inventory claims.
6. Empty shelves render an honest empty state. Existing client-side homepage behavior remains responsible for interactive hydration.

## Security and data boundaries

- Query predicates are applied server-side and all query values are fixed; no user input is interpolated into SQL.
- Displayed text is HTML-escaped and cover URLs pass through the existing safe URL validator.
- Private library state, user records, unpublished works, and chapter bodies are excluded.
- No schema migration or production data mutation is introduced.

## Validation

The build-gated regression test covers escaped text, unsafe cover URLs, crawlable story links, actual metadata, and empty shelves. Existing public-rights, public-projection, sitemap, route, authorization, and production deployment checks remain required.

## Evidence boundary

This ADR documents source changes and automated tests. It does not claim a production deployment, live search indexing, or growth in story inventory.
