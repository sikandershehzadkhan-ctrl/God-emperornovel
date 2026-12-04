# ADR-0037: Production deployment timeout safety

- **Date:** 2026-12-04
- **Status:** Proposed
- **Related:** ADR-0036 and `.github/workflows/deploy.yml`

## Context

The production deployment job performs dependency installation, source/build validation, a Cloudflare dry run, remote production D1 compatibility checks, additive D1 migrations, Worker deployment, database health checks, asset verification, route checks, sitemap/robots checks, and rights-gated OmniPortal checks. The job previously had a 10-minute timeout.

A timeout after a successful D1 migration but before Worker publication or post-deploy verification can leave the release sequence incomplete. The migration steps are intentionally ordered before Worker deployment, so the job timeout must accommodate the complete guarded workflow.

## Decision

Set the production deployment job timeout to 30 minutes and add a regression assertion requiring at least 25 minutes. This is an execution-safety margin, not permission to deploy automatically.

## Consequences

- The workflow has more time to complete the preflight, migration, deployment, and verification sequence.
- Production deployment remains manual through `workflow_dispatch` and the explicit `confirm_production_deploy == 'true'` gate.
- No automatic retry of D1 migrations or Worker deployment is introduced.
- No production database or Worker changes are performed by this timeout adjustment.

## Validation

The production deploy gate test asserts the job timeout is at least 25 minutes. The standard Cloudflare source validation and migration governance workflows validate the change.
