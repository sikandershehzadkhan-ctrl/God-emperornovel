# ADR-0055: Synchronize chapter reading position across devices

- Status: Accepted
- Date: 2026-12-30
- Owners: Platform and reader experience

## Context

The reader previously stored scroll position only in browser local storage. That position could not follow a signed-in reader to another device. The existing account reading-history row already tracks the last chapter, but not the position within it.

## Decision

Add a bounded integer progress percentage to each account's reading-history row. Signed-in readers restore the saved percentage from their own authenticated history. The client sends debounced updates while reading and a best-effort keepalive update when leaving. Guest readers continue to use local storage only.

Only published chapters in published rights-cleared novels can be recorded. Saving a position for a locked chapter requires an existing unlock or administrator access. The worker derives the owner from the authenticated session and never accepts a user ID from the client. The value is constrained to 0 through 100.

## Consequences

A forward-only D1 migration adds the progress column with a zero default for existing rows. No chapter content is returned by the progress endpoint. Reading history remains account-private and is never exposed through public novel routes.
