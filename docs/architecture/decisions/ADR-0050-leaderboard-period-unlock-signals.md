# ADR-0050: Period-accurate public leaderboard signals

- Status: Proposed
- Date: 2026-12-31
- Owners: Catalog discovery, Worker platform, frontend runtime

## Context

The leaderboard endpoint already counts chapter unlocks for weekly, monthly and all-time periods, but the public leaderboard page did not display that ranking signal. It showed only total views, ratings and chapter counts, making the period selector difficult to interpret. Author rankings are all-time even when the novel period changes.

## Decision

- Validate the requested period against weekly, monthly and all.
- Return the normalized period, its day window and the explicit `chapter_unlocks` ranking metric.
- Display actual period unlock counts on each ranked novel, with views and ratings clearly labelled as contextual totals.
- Explicitly label author rankings as all-time.
- Use accessible button controls with pressed state, loading feedback and a retry path.
- Add deterministic regression coverage to the normal build.

## Consequences

Readers can understand what the weekly and monthly rankings measure. Invalid period values no longer echo misleading labels. The feature uses existing D1 unlock records and does not add schema changes, sample activity, or fabricated content.

## Release boundary

This change does not modify production data or deploy the Worker. Production release remains subject to the existing manual deployment gate.
