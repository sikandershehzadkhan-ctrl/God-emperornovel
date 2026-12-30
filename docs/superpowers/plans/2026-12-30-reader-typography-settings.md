# Reader Typography Settings Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add reader-scoped font-family and paragraph-spacing controls that persist locally and improve long-form reading comfort.

**Architecture:** Extend the existing vanilla-JavaScript reader settings drawer. Persist validated preference IDs in localStorage, map them to fixed CSS values, and apply CSS custom properties only to the chapter content element. Keep the editable and served JavaScript bundles identical.

**Tech Stack:** Vanilla JavaScript, CSS custom properties, Node.js assertion-based regression tests.

**Spec:** `docs/superpowers/specs/2026-12-30-reader-typography-settings-design.md`

## Global Constraints

- Preserve the existing Cloudflare Workers + D1 architecture.
- No production D1 mutation or deployment in this change.
- No new dependencies, paid services, external font downloads or runtime CDNs.
- Reader preferences must not change website-wide appearance.
- Keep `public/app.js` and `public/app-17.24.0.js` byte-for-byte identical.
- Keep changes on a focused feature branch and open a reviewable PR against `main`.

## Review Focus

- Invalid localStorage values: must fall back to the documented defaults.
- RTL Arabic/Urdu/Persian content: font stacks must include script-appropriate system fallbacks.
- Locked chapters: controls may appear, but typography must not alter lock/paywall UI outside chapter content.
- Mobile drawer: selectors must remain usable with existing reader controls and touch targets.
- Website-wide styles: new selectors must remain scoped under `.readerPage`.

---

### Task 1: Add typography preference regression coverage

**Files:**
- Create: `scripts/test-reader-typography-settings.mjs`
- Modify: `package.json`

**Interfaces:**
- Test contract: the reader renderer must contain both labeled selectors, validated preference allowlists, persistence keys, and CSS variable application.
- Build contract: `npm run build` must execute the new regression test.

- [ ] **Step 1: Write the failing test** asserting both selector IDs and labels, three font options, three paragraph-spacing options, both storage keys, default fallbacks, reader-scoped CSS variables, and inclusion in the build script.
- [ ] **Step 2: Run `node scripts/test-reader-typography-settings.mjs`** and confirm it fails because the controls and preference logic do not exist.
- [ ] **Step 3: Add the test to the `build` script** in `package.json`.
- [ ] **Step 4: Register `docs/superpowers/` in the ownership registry** and add ADR-0048 because the registry itself is a decision-required shared surface.
- [ ] **Step 5: Run the test again** and confirm it still fails for the missing reader implementation.

### Task 2: Implement reader-scoped font and paragraph controls

**Files:**
- Modify: `public/app.js`
- Modify: `public/app-17.24.0.js`
- Modify: `public/reader-comfort.css`
- Modify: `docs/architecture/SHARED-SURFACE-OWNERSHIP.json`
- Create: `docs/architecture/decisions/ADR-0048-reader-typography-preferences.md`
- Test: `scripts/test-reader-typography-settings.mjs`

**Interfaces:**
- Font preference key: `imperial_reader_font_family`.
- Paragraph spacing key: `imperial_reader_paragraph_spacing`.
- Font IDs: `literary-serif`, `classic-serif`, `clean-sans`.
- Spacing IDs: `compact`, `comfortable`, `spacious`.
- CSS variables: `--reader-font-family`, `--reader-paragraph-gap`.

- [ ] **Step 1: Add the two selectors** to the existing `readerPrefs` drawer with explicit labels and the specified option IDs.
- [ ] **Step 2: Add allowlisted preference maps** in `reader()`; use Clean Sans and Comfortable as defaults and reject unknown stored values.
- [ ] **Step 3: Apply and persist preferences** through `content.style.setProperty`, and update them on selector changes.
- [ ] **Step 4: Convert legacy plain-text chapters into escaped paragraph elements**, splitting on blank lines and preserving single newlines as `<br>` so paragraph spacing works for both legacy and rich-text chapters.
- [ ] **Step 5: Add reader-scoped CSS** for the content font and paragraph spacing, including Arabic-script fallbacks; do not target global page elements.
- [ ] **Step 6: Copy the canonical `public/app.js` content exactly** into `public/app-17.24.0.js`.
- [ ] **Step 7: Run the focused test** and confirm it passes.

### Task 3: Verify the complete repository contract

**Files:** No additional source changes expected.

- [ ] **Step 1: Run `npm run build`** and inspect the full output.
- [ ] **Step 2: Run `npm run check:cloudflare-readiness`**.
- [ ] **Step 3: Run `npm run build:cloudflare`** if the local environment and dependencies are available; otherwise rely on the exact CI dry-run result and report the limitation.
- [ ] **Step 4: Review the diff** for reader-only CSS scope, no unrelated changes, and exact bundle parity.
- [ ] **Step 5: Open a PR against `main`** with no production deployment or database mutation.
