# Reader Typography Settings Design

**Date:** 2026-12-30  
**Product:** Imperial Novel  
**Scope:** Reader-only typography controls for long-form chapters.

## Intent

Improve the chapter-reading experience by letting readers choose a comfortable typeface and paragraph spacing without changing the website's global appearance. This is the next focused reader-first slice of the Imperial Novel MVP.

## Goals

- Add a font-family selector to the existing chapter settings drawer.
- Add a paragraph-spacing selector to the same drawer.
- Render legacy plain-text chapter bodies as escaped paragraph elements, preserving single line breaks, so paragraph spacing works for both legacy and structured rich-text chapters.
- Persist both preferences locally using stable, reader-specific keys.
- Apply preferences only inside `.readerPage #readerContent`.
- Support multilingual fallback stacks, including Arabic-script system fonts where installed.
- Keep the default appearance consistent with the current reader.
- Keep `public/app.js` and the served `public/app-17.24.0.js` byte-identical.
- Add a focused automated regression test to the normal build.

## Non-goals

- No site-wide font changes.
- No external font downloads, CDNs, paid font services or new dependencies.
- No database migration or account-level synchronization in this slice.
- No changes to chapter content, rights checks, payments, reading progress or bookmarks.
- No redesign of the settings drawer.

## Approaches considered

1. **External hosted fonts:** broad typographic choice, but adds third-party requests, privacy/performance costs, and network failure modes. Rejected for the zero-budget, constrained-network product.
2. **System font stacks with reader-local persistence:** immediate, resilient, no external requests, and consistent with the existing local reader-preference architecture. **Recommended and selected** for this implementation.
3. **Account-synced typography preferences:** useful across devices, but requires authenticated preference APIs and schema/authorization work. Deferred until the account preference contract is designed.

## Design decisions

- Add three choices: Literary Serif, Classic Serif, and Clean Sans.
- Use system stacks only; include Arabic-script fallback families before generic fallback.
- Add three paragraph-spacing choices: Compact, Comfortable, and Spacious.
- Default to Clean Sans and Comfortable spacing to preserve the current reader's visual baseline; readers may select either serif stack.
- Persist under `imperial_reader_font_family` and `imperial_reader_paragraph_spacing`.
- Validate saved values against explicit allowlists before applying them.
- Apply typography with CSS custom properties on the reader content element; never mutate global `body` or root typography.

## Constraints

- Existing stack: vanilla JavaScript Worker-served application with versioned served assets.
- Zero-budget operation; no paid APIs or new runtime dependencies.
- Mobile-first, accessible controls with clear labels and keyboard support.
- Preserve independent website appearance and chapter-reader theme settings.

## Acceptance criteria

1. The reader settings drawer exposes both selectors with accessible labels.
2. Selecting a font changes only chapter content typography.
3. Selecting paragraph spacing changes spacing between chapter paragraphs.
4. Preferences survive reloads on the same browser.
5. Invalid or unknown stored values fall back safely to defaults.
6. Legacy plain-text chapters and structured rich-text chapters both respond to paragraph-spacing preferences; untrusted plain text remains HTML-escaped.
7. Website navigation, homepage, novel pages and author tools are unaffected.
8. Source and served browser bundles remain byte-for-byte identical.
9. The new regression test is included in `npm run build`.
