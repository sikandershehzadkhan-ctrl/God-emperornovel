# ADR-0013: Imperial Novel homepage refresh

- Status: Proposed
- Date: 2026-12-08
- Owners: Frontend Runtime and Assets; Architecture Contracts

## Context

The public homepage is the primary discovery and brand surface for Imperial Novel. The existing page already uses the production Worker APIs for trending and recently updated novels, but its hero area does not communicate the platform's visual identity as clearly as the product's current direction requires.

The repository also serves a version-stamped browser bundle from `public/index.html`. Browser source and the served bundle must remain synchronized, and regression tests must compare against the bundle actually referenced by the public entry point.

## Decision

Refresh the homepage presentation with an original, responsive Imperial Storyverse hero, accessible search form, format shortcuts, live catalog shelves, genre discovery, and a personalized reading desk. The reading desk uses the authenticated session's `/api/me` and `/api/history` responses, renders only the current user's recent reading records, and gives guests sign-in and registration routes. Retain existing homepage sections, route destinations, catalog API calls, story-card rendering, and trending/latest deduplication behavior.

Load the new presentation layer as a separate versioned stylesheet. Keep the homepage change isolated from Worker routes, D1 schema, authentication, authorization, payment processing, and chapter-unlock logic.

Keep `public/app.js` byte-for-byte synchronized with the served `public/app-17.24.0.js` bundle. Update the deployment smoke checks to assert the actual hero, format shelf, live catalog shelves, and Library navigation rather than obsolete copy.

## Constraints

- Do not add fabricated catalog entries, reader counts, ratings, or platform statistics.
- Do not copy third-party artwork or brand assets.
- Preserve mobile responsiveness, keyboard access, reduced-motion preferences, and the existing search form semantics. Keep personalized reading history scoped to the authenticated account; do not expose it to guests or other users.
- Preserve the live catalog API as the source of homepage novel data.

- Add a homepage rankings preview backed by the existing `GET /api/leaderboard?period=weekly|monthly|all` endpoint. Display only API-returned published, rights-cleared novels and author aggregates; provide period controls and a link to the full leaderboard. Do not synthesize rank entries or scores.
- Add reader-rated discovery and new-release homepage shelves using the existing `GET /api/novels?sort=rating` and `GET /api/novels?sort=newest` catalog query contracts. The Worker catalog endpoint remains the source of truth and applies its published-status and rights filters. Its minimum-rating filter must respect the platform's 1–10 rating scale, including thresholds above 5. Do not label rating-sorted stories as staff/editorial picks or invent release dates.
- Do not change production data or deploy from this decision.

## Validation

The pull request must pass the existing source validation, browser JavaScript syntax checks, application build, ownership governance, architecture graph checks, and the browser-bundle parity regression test. Review the homepage at mobile and desktop widths before merge and production deployment.

## Consequences

The homepage gains a clearer brand-led entry point without introducing a second catalog implementation or changing backend contracts. The separate stylesheet allows the visual layer to be reviewed and rolled back independently.

- Improve catalog filtering with database-backed genre and tag autocomplete suggestions from the existing `/api/genres` and `/api/tags` endpoints. Keep free-text entry available when suggestions fail or a user needs a custom slug; do not introduce a duplicate taxonomy source.
- Return a database-counted total and explicit previous/next pagination flags from `GET /api/novels`, applying the exact same published and rights-cleared filters as the result query. Show the actual result range and page count in the catalog; never infer another page merely because the current page is full.


- Enrich homepage story cards with API-provided genre labels, content format, and publication status alongside the existing rating and chapter metadata. Escape all displayed labels, encode novel IDs in card links, and omit unavailable genre labels rather than inventing them. Keep the metadata compact and responsive on mobile.

- Improve the public novel detail page using only the existing rights-cleared detail API: link displayed genre and tag metadata to the corresponding catalog filters, use the platform's format label, retain the authenticated reading-resume destination, and show the 20 most recent published chapters in reverse chronological order. Keep the full chapter archive available as a separate destination; show a truthful empty state when a story has no published chapters. No new data source or invented reader metrics are introduced.

- Upgrade the public chapter archive from a bare chapter list to a searchable, filterable archive. Use the existing published-chapter payload to show the real chapter count and free/ticketed breakdown; support chapter-number/title search, access-type filtering, and ascending/descending order. Replace the prompt-only batch action with an explicit 10/25/50/100 chapter choice and confirmation; submit to the existing server-side batch-unlock endpoint, which remains authoritative for eligibility, pricing, balance validation, and charging. Keep reader links and empty states accessible on mobile.

- Improve reader bookmark correctness: resolve the authenticated session when opening a chapter, toggle saved state rather than always writing a bookmark, and use the server's supported chapter_number=0 behavior to clear a signed-in user's bookmark. Guests retain a local bookmark. Add non-blocking accessible feedback and allow Escape to close the chapter drawer. Keep reading progress and display preferences local to the device; server-side chapter history/bookmarks remain account-synced.

- Separate reading history from manual bookmarks: opening an unlocked chapter records `/api/history` only. Do not silently overwrite `/api/bookmark` on chapter load; explicit bookmark controls own bookmark creation and removal. This preserves a user's deliberate removal while keeping account reading history current.

- Improve reader navigation semantics: expose the chapter drawer relationship with `aria-controls`, name the chapter navigation landmark, and make the initial bookmark button's accessible name reflect its saved state.
