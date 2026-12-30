# ADR-0014: Homepage ranking periods

- **Status:** Proposed
- **Date:** 2026-12-30
- **Owners:** Product experience and application runtime
- **Supersedes:** None

## Context

The homepage currently previews the public novel leaderboard using the all-time period only. Readers need a simple way to compare current activity with longer-term popularity without introducing a second ranking implementation or synthetic metrics.

The existing `GET /api/leaderboard?period=weekly|monthly|all` endpoint already supports period-aware novel rankings. It limits the unlock-count signal to the selected time window and keeps views and ratings as tie-breakers. Its author aggregate is currently all-time regardless of the requested period.

## Decision

Add three explicit period controls to the homepage's existing top-story ranking preview:

- **7 days** requests `period=weekly`.
- **30 days** requests `period=monthly`.
- **All time** requests `period=all` and is the initial selection.

The preview must render only the novel rows returned by the existing rights-cleared public leaderboard API. It must not calculate ranks or activity counts in the browser.

The selected period applies to the novel ranking preview only. The separate author activity shelf remains all-time and must say so in its explanatory copy until the backend provides a genuinely period-aware author activity measure.

## Interaction and accessibility

- Use native buttons with an accessible group label.
- Expose the selected period with `aria-pressed`.
- Expose the ranking result loading state with `aria-busy`.
- Prevent overlapping period requests while one is in flight, then re-enable controls on both success and failure.
- Preserve the existing unavailable and empty states.
- Keep controls responsive, keyboard-focusable, compatible with dark mode, and respectful of reduced-motion preferences.

## Scope and constraints

- No new Worker route, D1 schema, migration, table, index, payment behavior, external dependency, or production data change.
- The existing leaderboard API remains authoritative for rights eligibility and ranking signals.
- Keep `public/app.js` byte-for-byte identical to the served `public/app-17.24.0.js` asset.
- Do not deploy this change as part of the pull request.

## Verification

The homepage regression test must assert:

1. All three periods are present and the all-time default is exposed accessibly.
2. Selecting a period calls the existing leaderboard API with the selected value.
3. Loading, selected, disabled, and re-enabled states are represented in the client behavior.
4. The backend's existing period contract maps weekly and monthly to 7-day and 30-day unlock windows and uses actual unlock timestamps.
5. The author shelf clearly identifies its all-time scope.
6. Editable and served browser bundles remain byte-for-byte identical.

The pull request must pass the repository's Cloudflare source validation, application build, migration governance, and architecture graph checks before merge. Production verification is a separate release step.
