# ADR-0040: Homepage hero release verification consistency

- **Status:** Accepted
- **Date:** 2026-12-08
- **Decision owners:** Homepage experience and release engineering
- **Related release:** 17.24.0
- **Related pull request:** #414

## Context

The 8 December 2026 production deployment successfully published the Cloudflare Worker, applied and verified database migrations, and passed the live Worker health check. The post-deployment homepage verification then failed while inspecting the deployed versioned JavaScript bundle.

The source entry point `public/app.js` and the release artifact `public/app-17.24.0.js` were identical before this change, but neither contained the redesigned homepage hero copy required by the release verification step. The deployment gate therefore exposed a real source-to-release acceptance mismatch rather than a Worker health or database migration failure.

## Decision

1. The homepage hero uses the approved Imperial Novel headline: **“Open a world. Shape an empire.”**
2. The unversioned source entry point and the currently active versioned application bundle must remain synchronized when a source change is intended for the active release.
3. Production verification must continue to inspect the versioned asset actually referenced by the live HTML, not merely the unversioned source file.
4. A successful HTTP response for a JavaScript asset is not sufficient evidence of a correct release. The live bundle must also satisfy the release's explicit content and compatibility assertions.
5. The homepage change must pass source validation, build validation, and the live post-deployment verification before it is considered production-complete.

## Consequences

- The homepage headline is consistent with the approved Imperial Novel brand direction.
- The release gate detects a missing or stale deployed homepage implementation.
- Future homepage source changes must update or regenerate the active versioned bundle through the release process.
- This change does not alter routes, APIs, database schema, user data, payment behaviour, or content rights.

## Verification

- Confirm both source and active versioned bundle contain the approved headline.
- Run the repository source and build checks.
- Confirm the production HTML references the expected release bundle.
- Confirm the live JavaScript bundle contains the approved headline and passes the remaining release assertions.
