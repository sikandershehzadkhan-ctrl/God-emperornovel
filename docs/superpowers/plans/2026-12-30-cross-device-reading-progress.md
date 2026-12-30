# Cross-Device Reading Progress Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Persist the latest signed-in chapter reading percentage in D1 and restore it on another device.

**Architecture:** Keep `history` as the existing latest-chapter summary and add a separate `reading_progress` table for the latest per-novel position. An authenticated Worker endpoint validates ownership and entitlement, while the reader debounces writes and retains local guest behavior.

**Tech Stack:** Cloudflare Workers, D1 SQLite, vanilla JavaScript, Node.js regression tests.

**Spec:** `docs/superpowers/specs/2026-12-30-cross-device-reading-progress-design.md`

## Global Constraints

- Preserve current routes and chapter entitlement rules.
- Progress is an integer percentage from 0 through 100.
- Session identity, never request payload, determines the data owner.
- Never return chapter body content from progress endpoints.
- Keep guest progress local-only.
- Migration 0051 is forward-only and idempotent.
- Do not deploy or mutate production D1.

## Review Focus

- Cross-novel chapter ID: reject before writing.
- Locked chapter without entitlement: reject.
- Out-of-range or fractional percentage: reject.
- Old history rows without a progress row: return zero.
- Slow/offline mobile connection: reader remains usable and local progress remains available.

---

### Task 1: Define and test progress input policy

**Files:**
- Create: `src/reading-progress-policy.mjs`
- Create: `scripts/test-reading-progress-sync.mjs`
- Modify: `package.json`

**Interfaces:**
- Produces `validateReadingProgressInput(input)`, returning normalized positive `novelId`, `chapterNumber`, and integer `progressPercent`, or `{ok:false}`.

- [x] **Step 1:** Add tests for valid numeric and digit-string IDs, 0 and 100 percent, and invalid arrays, missing fields, fractions, negatives, booleans, unsafe integers and percentages above 100.
- [x] **Step 2:** Run the focused test and confirm it fails because the policy module/contract is absent.
- [x] **Step 3:** Implement the minimal validator.
- [x] **Step 4:** Extend the focused test with Worker route assertions for authentication, session-derived owner, chapter/novel ownership, locked entitlement, history join, and absence of chapter content in the progress response.
- [x] **Step 5:** Run the focused test and confirm it passes.

### Task 2: Add the schema and authenticated Worker endpoint

**Files:**
- Create: `migrations/0051_reader_progress.sql`
- Create: `migrations/.reservations/0051.json` (bound to this PR number)
- Modify: `src/index.js`
- Modify: `scripts/test-reading-progress-sync.mjs`

**Interfaces:**
- Extend `POST /api/history` with optional `progress_percent`; keep the existing endpoint and API authorization inventory unchanged.
- `GET /api/history` returns `progress_percent` and `progress_chapter_id`.
- Progress writes atomically upsert the history summary and the latest progress row.

- [x] **Step 1:** Add migration 0051 with the table, constraints, indexes and foreign keys.
- [x] **Step 2:** Extend the test to assert eligibility, chapter ownership, published status, locked entitlement, session ownership and atomic upsert behavior.
- [x] **Step 3:** Implement the endpoint and history projection.
- [x] **Step 4:** Verify all migrations apply to fresh SQLite and the new table constraints reject invalid percentages.

### Task 3: Sync the reader without blocking reading

**Files:**
- Modify: `public/app.js`
- Modify: `public/app-17.24.0.js`
- Modify: `scripts/test-reading-progress-sync.mjs`

- [x] **Step 1:** Test server progress precedence for a matching chapter, local fallback for guests and nonmatching chapters, debounced writes, and keepalive flush.
- [x] **Step 2:** Confirm the UI contract fails before implementation.
- [x] **Step 3:** Fetch the current novel's history row for signed-in readers and restore its matching percentage.
- [x] **Step 4:** Debounce signed-in progress writes; keep localStorage updates immediate and failures non-blocking.
- [x] **Step 5:** Keep the served version-stamped bundle byte-identical to the canonical source and run the focused test.

### Task 4: Gate the manual production deployment

**Files:**
- Modify: `.github/workflows/deploy.yml`
- Modify: `scripts/test-production-deploy-gates.mjs`

- [x] **Step 1:** Add assertions that migration 0051 is preflighted, applied before Worker publication, and verified afterward.
- [x] **Step 2:** Confirm the new deployment assertions fail before workflow changes.
- [x] **Step 3:** Extend preflight to block partial/unrecognized progress-table schemas, apply the idempotent migration and verify required columns.
- [x] **Step 4:** Run the production-deploy gate regression test.

### Task 5: Full verification and review

- [x] Run `npm ci`, `npm run build`, `node --check src/index.js`, `node --check public/app.js`, and `npx --yes wrangler@4 deploy --dry-run`.
- [x] Confirm migration governance, route registry, ownership registry and all production safety checks pass.
- [x] Review the complete diff and verify no production deployment or D1 mutation occurred.
