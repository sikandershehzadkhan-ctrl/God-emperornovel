# ADR-0040: Account-aware personal Library shelf on the homepage

- Status: Proposed
- Date: 2026-12-08
- Owners: Frontend Runtime and Assets; Web Experience
- Related: ADR-0013

## Context

The homepage currently exposes public discovery shelves and creator entry points, while the authenticated Library experience already owns the user's reading history, saved novels, and bookmarks. Readers should be able to resume a story or reach saved works without navigating away from the homepage first.

The browser entry point serves a version-stamped runtime. The editable source and served runtime must remain byte-for-byte synchronized, and the homepage visual layer is maintained in the existing homepage redesign stylesheet.

## Decision

Add a personal Library shelf to the homepage that reuses the existing same-origin account APIs:

- `GET /api/me` determines whether a reader is signed in.
- Signed-in readers load `GET /api/history` and `GET /api/library`.
- The shelf displays up to three recent reading positions and up to three saved novels, linking to the existing reader, history, and Library routes.
- Signed-out readers receive explicit sign-in and account-creation links.
- API failures produce a clear fallback with a link to the existing Library page.

Use the existing `public/homepage-redesign-17.25.css` stylesheet for responsive presentation in light and dark themes. Keep `public/app.js` and the versioned runtime referenced by the public entry point synchronized.

## Security and product constraints

- Do not embed or cache one user's reading history in public HTML.
- Do not introduce sample stories, fabricated counts, ratings, or progress.
- Keep requests same-origin and rely on the existing authenticated API authorization.
- Do not change Library API contracts, database schema, authentication, payments, chapter entitlements, or production data.
- Escape all user-controlled text before rendering and use numeric identifiers in internal route construction.
- Respect mobile layouts and reduced-motion preferences.

## Validation

- Browser JavaScript syntax checks must pass.
- Existing source validation and application build must pass.
- Source/served-runtime parity must pass.
- Ownership governance and architecture graph checks must pass.
- Production deployment and visual review remain separate gates; a passing build is not proof of a live release.

## Consequences

Readers gain a direct homepage path back into their personal reading journey. The existing Library remains the source of truth, so the homepage adds a convenient entry point rather than a parallel library implementation.
