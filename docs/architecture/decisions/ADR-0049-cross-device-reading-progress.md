# ADR-0049: Separate cross-device reader progress from reading history

- **Status:** Proposed
- **Date:** 2026-12-30
- **Owners:** Worker Runtime; Reader Experience; Database Schema

## Context

The current reading-history row records the latest chapter per user and novel. The reader's vertical scroll percentage exists only in browser localStorage, so it cannot follow an authenticated reader to another device. Expanding the history row would couple a summary/history concept to detailed reader state.

## Decision

Create a separate `reading_progress` table with one latest position per authenticated user and novel. Store the chapter ID and number, normalized integer scroll percentage (0–100), and update timestamp. Keep `history` as the existing latest-chapter summary and expose progress as an optional left-joined projection.

Extend the existing authenticated `POST /api/history` endpoint with an optional progress percentage, preserving compatibility for callers that omit it. Derive ownership from the session; validate novel eligibility, published chapter ownership, and chapter entitlement; update history and progress atomically. The endpoint returns no chapter body. A legacy history request without a percentage does not erase a previously saved percentage.

The reader continues updating localStorage immediately. Signed-in readers also debounce progress writes to the server and restore server progress only when the saved chapter matches the opened chapter. Guest progress remains local.

Use forward-only migration 0051, reserved in the same PR. Extend the manual deployment workflow to preflight, apply and verify this migration before publishing Worker code. Do not execute production deployment or mutate production D1 as part of feature implementation.

## Consequences

- Existing history readers remain compatible.
- Progress can be resumed across devices for signed-in accounts, approximately by normalized scroll percentage.
- Guest progress remains device-local.
- The new table stores only the latest per-novel position, not a scroll-event history.
- Production deployment remains an explicit manual action and is not triggered by merge.

## Validation

Focused tests cover validation, session ownership, chapter ownership, publication and rights eligibility, locked entitlement, percentage bounds, legacy history fallback, reader synchronization and deployment migration gates. Full Cloudflare source validation and dry-run must pass before merge.
