# ADR-0047: Reading-history regression test integration

- Status: Accepted
- Date: 2026-12-11
- Decision owners: Reader API and platform build maintainers

## Context

The reading-history POST route already validates positive safe-integer novel and chapter identifiers, requires an authenticated session, checks that the selected chapter is published and belongs to the requested novel, and derives the history owner from the session. These security boundaries need durable regression coverage.

## Decision

Add a focused Node.js regression test for accepted and rejected identifier inputs and for the route's authentication, chapter-ownership, publication, and session-owner contracts. Run this test at the beginning of the existing `npm run build` sequence so the standard validation path cannot omit it.

The test is intentionally test-only. It does not change the Worker handler, database schema, migration history, payment behavior, or deployment configuration.

## Consequences

- Invalid identifier shapes and unsafe numeric values are covered by automated assertions.
- The route's ownership and publication safeguards receive source-contract regression coverage.
- A future change that violates these tested contracts fails the build.
- The test must be updated alongside any intentional change to the reading-history contract.
