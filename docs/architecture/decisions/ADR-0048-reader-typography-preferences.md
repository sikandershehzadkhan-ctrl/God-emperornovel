# ADR-0048: Reader Typography Preferences

- **Status:** Proposed
- **Date:** 2026-12-30
- **Decision owners:** Product and frontend maintainers

## Context

Imperial Novel's chapter reader already supports reader-scoped colour themes, font sizing, line height and text width. It does not yet expose a font-family or paragraph-spacing preference. Long-form reading benefits from these controls, but font delivery must remain lightweight and reliable on mobile devices and constrained networks.

## Decision

Add reader-only font-family and paragraph-spacing selectors using system font stacks and local preference persistence. The controls apply only to the chapter content element. No external font downloads, new dependencies, database changes or global typography changes are introduced.

The initial font options are Literary Serif, Classic Serif and Clean Sans. Legacy plain-text chapters are rendered into escaped paragraph elements, with blank lines separating paragraphs and single newlines retained as line breaks, so the paragraph-spacing preference applies consistently. The initial paragraph-spacing options are Compact, Comfortable and Spacious. Clean Sans remains the default to preserve the current reader's visual baseline; readers may select a serif stack explicitly.

## Consequences

- Preferences work without an account and survive reloads on the same browser.
- No third-party font request or font-hosting dependency is introduced.
- Preferences are not synchronized across devices in this slice.
- Arabic-script fallback families are included in each relevant system stack.
- The reader UI remains independently themed from the website shell.

## Validation

A focused regression test verifies selector options, local-storage keys, allowlisted values, CSS variable application, stylesheet scoping and source/served-bundle parity. The standard build runs this test.
