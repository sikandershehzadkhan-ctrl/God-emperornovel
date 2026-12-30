# ADR-0054: Expose accurate chapter reading position

- Status: Accepted
- Date: 2026-12-30
- Owners: Frontend platform owner

## Context

The reader's progress bar previously used the chapter's ordinal position in the novel as a fallback when no scroll position had been saved. This could display a nonzero chapter-progress value before the reader had moved through the chapter. The indicator also lacked progressbar semantics for assistive technology.

## Decision

The visual and accessible progress value represents the current chapter's scroll position only. A chapter with no saved position starts at zero; locked chapters remain at zero. The separate text continues to show the chapter's ordinal position within the novel. On scroll, the visual width, visible percentage, and aria-valuenow update together.

## Scope

Reader-only client markup and progress updates, the served browser bundle, a build-gated regression test, and this decision record. No chapter body, entitlement, account, database, or global theme changes.
