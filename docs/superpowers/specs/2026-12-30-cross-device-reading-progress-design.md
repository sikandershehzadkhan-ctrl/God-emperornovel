# Cross-Device Reading Progress

- **Date:** 2026-12-30
- **Status:** Proposed implementation design
- **Product area:** Chapter reader, reading history and personal library

## Intent

Let a signed-in reader resume the same published chapter at approximately the same vertical reading position on another device. The existing reader stores the chapter number on the account but stores its scroll percentage only in the current browser.

## Existing behavior

- `POST /api/history` validates a published chapter belonging to an eligible novel and derives the owner from the session.
- `GET /api/history` returns the last chapter for each eligible novel.
- The reader stores a chapter-scoped percentage in localStorage and restores it only on that browser.
- The production deploy workflow manually applies and verifies migrations 0009–0011.
- Migration numbers 0012–0050 are reserved by open PR #407. This feature uses forward allocation 0051.

## Goals

1. Store a normalized integer scroll percentage (0–100) per authenticated user, novel and current chapter.
2. Return the saved percentage with reading history without returning chapter content.
3. Restore server progress when the saved chapter matches the chapter being opened; otherwise retain the current local fallback.
4. Save signed-in progress with a debounce while preserving immediate local guest progress.
5. Validate session ownership, novel eligibility, published chapter ownership and locked-chapter entitlement.
6. Keep progress writes bounded and lightweight for mobile networks.
7. Apply migration 0051 before a future manually approved Worker deployment and verify the resulting schema.
8. Add regression tests to the normal build.

## Non-goals

- Pixel-perfect cross-device scroll restoration. A percentage is used because viewport and font dimensions differ between devices.
- Syncing reader themes, font choices, bookmarks, or offline downloads.
- Syncing guest progress to a server.
- Storing chapter text or reader telemetry beyond the latest position.
- Running production D1 migrations or deploying this change in this task.

## Approaches

1. **Add columns to the existing history row.** Smallest schema, but couples chapter history to a growing set of reader-state fields and makes future per-chapter state awkward.
2. **Separate `reading_progress` table (recommended).** One latest-position row per user and novel, with chapter ID/number, normalized percentage and timestamp. Keeps the existing history contract stable and makes progress ownership explicit.
3. **Client-only sync via browser storage.** No server migration, but cannot meet cross-device resume.

Use approach 2. The existing history row remains the library/discovery summary; the new table is the source of the exact latest reader position.

## Data and API

- Table: `reading_progress(user_id, novel_id, chapter_id, chapter_number, progress_percent, updated_at)`.
- Primary key: `(user_id, novel_id)`; foreign keys reference users, novels and chapters with cascade deletion.
- `progress_percent` is an integer constrained to 0–100.
- `GET /api/history` adds `progress_percent` and `progress_chapter_id` using a left join; legacy history rows default to zero.
- `POST /api/history` accepts the existing `novel_id` and `chapter_number` fields plus an optional `progress_percent`; when supplied, it returns only `{ok:true}`. Older history clients that omit the percentage remain compatible.
- A progress-bearing history write requires a session. The novel must be published and rights-eligible. The chapter must be published and belong to that novel. A locked chapter requires an existing unlock, unless the user is an administrator.
- The owner ID always comes from the authenticated session.
- A progress-bearing write updates history and reading_progress in one D1 batch; a legacy history write without a percentage preserves its existing behavior. It never returns chapter content.

## Reader behavior

- Guest readers continue using the existing localStorage keys.
- Signed-in reader initialization loads the matching novel's history record. If its chapter matches, the server percentage takes precedence; otherwise the local percentage is used.
- Scroll changes update the progress bar and localStorage immediately. Server writes are debounced (about 1.5 seconds) and only occur for signed-in readers.
- A final best-effort keepalive write is sent on page hide. Failed sync never blocks reading.
- Progress writes are skipped for locked chapters.

## Deployment and safety

- Add idempotent migration 0051 creating the progress table.
- Extend the existing manual deploy workflow with preflight detection for an absent or complete progress table, migration application before Worker publication, and postflight column/index verification.
- No automatic deploy trigger, production D1 mutation, or deployment approval is introduced.
- Do not change payment, entitlement, rights, content or session behavior.

## Acceptance criteria

- Invalid IDs and percentages (negative, fractional, unsafe, non-numeric, or above 100) are rejected.
- Cross-user writes are impossible because the owner is session-derived.
- Cross-novel chapter IDs, unpublished content, ineligible novels and locked/unowned chapters are rejected.
- The progress endpoint never returns chapter bodies.
- GET history returns progress only for the signed-in owner and remains backward compatible.
- Server progress is restored only for the same chapter.
- Guests retain current local-only behavior.
- Source and version-stamped browser bundles remain byte-identical.
- Focused tests, full build, Worker dry-run, migration SQLite validation, migration governance, route and production-deploy gate tests pass.
