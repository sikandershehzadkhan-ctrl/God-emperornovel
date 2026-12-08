# ADR-0045: Accessible reader bookmarks and explicit user intent

- Status: Accepted
- Date: 2026-12-08
- Owners: Reader Experience; Accessibility

## Context

The reader previously wrote a bookmark automatically whenever an unlocked chapter opened. This made the bookmark control behave inconsistently: the initial state could change after navigation, guests could not remove their local bookmark, and signed-in users had no clear remove action. The control also did not announce its saved state or result to assistive technology, and the chapter drawer lacked complete control/navigation semantics.

## Decision

- Resolve the current account on reader entry and use account-backed bookmarks for signed-in readers and device-local bookmarks for guests.
- Make the bookmark button an explicit toggle. Signed-in users submit chapter number 0 to clear the current bookmark using the existing API contract; guests remove the local bookmark key.
- Update the button's accessible label and announce success/failure in a non-blocking live status region.
- Do not create bookmarks automatically when a chapter opens. Reading history remains automatic for unlocked chapters.
- Associate the chapter drawer button with its controlled region, give chapter navigation a named landmark, and support Escape to close the drawer.
- Preserve reader-only themes, typography preferences, and device-local scroll restoration.
- Keep the editable browser source and versioned served bundle byte-for-byte synchronized.

## Security and data boundaries

- No new API route, schema, or cross-account data access is introduced.
- The existing authenticated bookmark API continues to derive ownership from the session, rejects omitted, null, boolean, fractional, and malformed chapter identifiers, accepts positive integers or digit-only strings, and physically deletes the account-scoped row only when an explicit numeric zero is submitted.
- Guest bookmarks remain on the current device and are not presented as account-synced.

## Validation

- Regression tests cover signed-in/guest toggle paths, physical row deletion, missing-identifier rejection, session-derived ownership, accessible labels/status, drawer navigation semantics, Escape handling, reader preference persistence, absence of automatic bookmark writes, and browser bundle parity.
- Reader focus indicators and non-blocking status feedback are styled in the existing reader visual layer.
