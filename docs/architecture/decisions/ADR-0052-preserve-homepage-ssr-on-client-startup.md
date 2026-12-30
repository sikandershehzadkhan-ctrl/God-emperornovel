# ADR-0052: Preserve server-rendered homepage during client startup

- **Date:** 2026-12-30
- **Status:** Proposed
- **Related:** ADR-0051, ADR-0050

## Context

The public homepage now has a server-rendered, D1-backed discovery experience. The existing browser entrypoint bootstrapped by replacing the app root with a loading fallback, then the legacy home renderer replaced the root again. This erased the useful server response immediately after JavaScript loaded.

## Decision

1. The server-rendered homepage root carries the stable marker `data-public-home-server-rendered="true"`.
2. The browser boot sequence preserves existing homepage markup when that marker is present rather than replacing it with the generic loading fallback.
3. The home route detects the server-rendered root and leaves it intact. The page remains usable through ordinary links and the GET catalogue search form.
4. Other routes retain their existing boot and rendering behavior.
5. The build-gated homepage test checks both the marker and the two client-startup preservation guards.

## Consequences

- The server response remains visible after client startup, preventing a flash or regression to the legacy homepage.
- Homepage links and search are native HTML navigation, not dependent on a client-side data fetch to reveal discovery content.
- Personal account shelves and other interactive homepage modules are not added by this change; they remain separate product work.

## Validation boundary

This decision and its tests establish source-level preservation. Production deployment and browser verification must be reported separately.
