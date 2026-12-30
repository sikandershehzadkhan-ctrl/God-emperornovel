# ADR-0049: Server-rendered public novel discovery pages

- **Date:** 2026-12-30
- **Status:** Proposed
- **Owners:** Discovery Experience; Worker Platform
- **Related:** ADR-0027, ADR-0046, `API-AUTHORIZATION-REGISTRY-01N.json`

## Context

Public novel detail routes currently depend on the browser application to populate the main content region. The Worker already resolves public route shells and applies canonical metadata, but crawlers and readers with JavaScript disabled receive only the boot fallback. This weakens crawlability, link previews, and resilient first rendering for the platform's primary public content.

## Decision

1. For the canonical `/novel/:id` route, the Worker will query only a published novel whose rights status is one of `original`, `public_domain`, `licensed`, or `authorized`.
2. The Worker will query only published chapters belonging to that eligible novel and render a bounded chapter list into the initial HTML response.
3. The server-rendered projection is intentionally limited to public discovery fields: title, author, synopsis, cover, status, format, language, and published chapter titles/numbers/lock indicators. It will not render chapter bodies, private author data, user-specific library state, or unpublished content.
4. All database-controlled text and image URLs are escaped/validated before HTML insertion. Existing canonical URL and route robots policies remain authoritative.
5. The browser application remains responsible for the interactive novel experience after hydration; this change provides a meaningful HTML baseline rather than replacing the existing client renderer.
6. No new API endpoint, database migration, fabricated catalogue record, or production data mutation is introduced.

## Validation

A build-gated unit test covers HTML escaping, unsafe cover URL rejection, published chapter links, lock indicators, and empty novel states. Existing route, rights-eligibility, API authorization, and production-safety checks remain required. The deployed response must be checked after a separately approved release.

## Evidence boundary

This ADR records the implementation decision and source-level test scope. It does not claim that the change is deployed or that search engines have indexed the resulting pages.
