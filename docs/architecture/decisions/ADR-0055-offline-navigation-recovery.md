# ADR-0055: Offline document navigation recovery

- **Status:** Accepted
- **Date:** 2026-12-30
- **Decision owners:** Frontend platform owner and release owner

## Context

The service worker previously attempted a network request and returned a matching cached response on failure. A document route that had never been cached could therefore fail with a browser network error, leaving no branded recovery path.

## Decision

Precache a small, self-contained `/offline.html` page and return it only when a GET document navigation fails and no exact cached response exists. Keep API requests and all non-GET requests outside this fallback. The page is noindex, explains the offline state, offers a retry action, and links back to the application.

Include the existing reader-comfort stylesheet in the core precache list so the cached application shell retains its reader styling.

Keep the service-worker cache key aligned with the current application release identifier. A changed service-worker script installs a new worker; its install step refreshes the core entries in the existing named cache with `cache.addAll`. This preserves the repository's release-version consistency check without falsely labeling this source-only patch as a new application release.

## Validation and release

- Add a regression test for cache key alignment, precache membership, navigation fallback, API/non-GET exclusion, noindex metadata, and retry behavior.
- Run the full build and ownership/governance checks before merge.
- This change does not claim that chapter bodies are available offline unless they were separately downloaded under the Offline Library feature.
- Production behavior must be verified after a separately approved deployment and on a physical device.
