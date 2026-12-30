# ADR-0053: Keep chapter-reader controls at 44px on mobile

- Status: Accepted
- Date: 2026-12-30
- Owners: Frontend platform owner

## Context

The chapter reader toolbar previously reduced its tap targets to 40px on narrow screens and 36px on very narrow screens. This made essential reading controls harder to activate on touch devices and fell below the platform's 44px target.

## Decision

Keep reader toolbar controls at a minimum width and height of 44px at every viewport width. Do not shrink them at mobile breakpoints. Allow the toolbar layout to wrap or scroll according to its existing responsive layout rather than reducing touch target size.

## Scope

This updates the reader-scoped comfort stylesheet and its regression test. It does not change the site-wide theme, chapter content, unlock rules, or reader preferences. No database migration or production data change is required.
