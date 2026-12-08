# ADR-0013: Imperial Novel homepage refresh

- Status: Proposed
- Date: 2026-12-08
- Owners: Frontend Runtime and Assets; Architecture Contracts

## Context

The public homepage is the primary discovery and brand surface for Imperial Novel. The existing page already uses the production Worker APIs for trending and recently updated novels, but its hero area does not communicate the platform's visual identity as clearly as the product's current direction requires.

The repository also serves a version-stamped browser bundle from `public/index.html`. Browser source and the served bundle must remain synchronized, and regression tests must compare against the bundle actually referenced by the public entry point.

## Decision

Refresh the homepage presentation with an original, responsive Imperial Storyverse hero, accessible search form, genre shortcuts, and CSS-generated editorial book artwork. Retain existing homepage sections, route destinations, catalog API calls, story-card rendering, and trending/latest deduplication behavior.

Load the new presentation layer as a separate versioned stylesheet. Keep the homepage change isolated from Worker routes, D1 schema, authentication, authorization, payment processing, and chapter-unlock logic.

Update the browser bundle parity regression test to compare `public/app.js` with the currently served `public/app-17.24.0.js` asset.

## Constraints

- Do not add fabricated catalog entries, reader counts, ratings, or platform statistics.
- Do not copy third-party artwork or brand assets.
- Preserve mobile responsiveness, keyboard access, reduced-motion preferences, and the existing search form semantics.
- Preserve the live catalog API as the source of homepage novel data.
- Do not change production data or deploy from this decision.

## Validation

The pull request must pass the existing source validation, browser JavaScript syntax checks, application build, ownership governance, and architecture graph checks. Review the homepage at mobile and desktop widths before merge and production deployment.

## Consequences

The homepage gains a clearer brand-led entry point without introducing a second catalog implementation or changing backend contracts. The separate stylesheet allows the visual layer to be reviewed and rolled back independently.
