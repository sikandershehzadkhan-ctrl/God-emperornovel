# ADR-0040: Homepage deployment smoke-test contract

- Status: Proposed
- Date: 2026-12-08
- Owners: Repository Automation; Frontend Runtime and Assets

## Context

The production deployment workflow performs a post-deployment homepage smoke test by checking for stable, user-visible hero copy. The homepage browser bundle was refreshed, but the deployment workflow retained assertions for the previous hero wording. As a result, a deployment could complete Worker publication, D1 migration verification, and the live Worker health check, then be reported as failed because the smoke test searched for obsolete copy.

A smoke test must validate the currently served homepage contract rather than stale presentation text. At the same time, it must remain meaningful and must not be weakened into a generic HTTP-success-only check.

## Decision

Update the homepage smoke-test assertions in `.github/workflows/deploy.yml` to match the current production homepage hero copy:

- `Every world has`
- `Find the story that keeps you turning pages.`

Keep both checks as explicit content assertions. Do not remove the homepage content check, bypass deployment gates, change deployment triggers, or alter production secrets and permissions.

## Constraints

- This is a CI verification-contract correction only.
- Do not change application source, browser assets, D1 schema or data, authentication, authorization, payment processing, or content rights.
- Do not deploy to production as part of this change.
- If homepage hero copy changes in a future release, update the smoke-test contract in the same pull request and preserve assertions that verify meaningful homepage content.

## Validation

The pull request must pass Cloudflare source validation, migration governance, and the repository's other applicable required checks. The deployment workflow itself must retain its build, migration, deployment, health, and homepage-content verification steps.

## Consequences

The deployment smoke test checks the homepage copy that the current application actually serves. This removes a false-negative deployment failure without reducing the test to a superficial availability check.
