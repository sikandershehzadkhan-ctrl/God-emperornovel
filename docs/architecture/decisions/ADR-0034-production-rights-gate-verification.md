# ADR-0034: Production verification for rights-gated OmniPortal shutdown

- **Date:** 2026-12-01
- **Status:** Proposed
- **Related:** ADR-0033, `scripts/test-rights-gated-features.mjs`, and `.github/workflows/deploy.yml`

## Context

OmniPortal is intentionally disabled pending rights approval. The current Worker source and source-level regression test require the `/omniportal` page to return HTTP 404 and every `/api/omni/*` request to return the explicit disabled response.

A live production inspection on 2026-12-01 observed the OmniPortal page returning HTTP 200 and `GET /api/omni/search` returning HTTP 200, while the health endpoint reported release 17.23.0 and the reviewed repository source was release 17.24.0. This is evidence of production/source version drift and an incomplete post-deployment feature-gate check, not proof that the currently reviewed source enables OmniPortal.

The production deployment workflow already requires manual dispatch and an explicit `confirm_production_deploy=true` input. Its post-deployment checks verified release health, assets, and selected routes, but did not verify the disabled OmniPortal boundary.

## Decision

Keep OmniPortal disabled until the required rights approval is complete. Extend the existing manual production deployment workflow with post-deployment smoke checks that require:

1. `GET /omniportal` to return HTTP 404.
2. The disabled page response to include `noindex,nofollow`.
3. Every existing OmniPortal API route, including `GET /api/omni/status`, `GET /api/omni/search`, `GET /api/omni/resolve`, `GET /api/omni/jobs`, `GET /api/omni/smart-unlock`, and `POST /api/omni/import`, to return HTTP 404 with the explicit message `OmniPortal is disabled pending rights approval.`.

Extend the production deployment gate test so these checks cannot silently disappear from the workflow.

These checks are release verification only. They do not enable the feature, alter Worker authorization, mutate D1, or trigger production deployment. The existing manual deployment confirmation remains mandatory.

## Consequences

- A deployment cannot be reported successful if the rights-gated page or checked APIs are unexpectedly active.
- A release that is still serving an older Worker version will fail the existing version check before the new rights-gate checks can pass.
- The source-level rights-gate test remains the primary fast regression test; production smoke checks provide a separate deployed-behavior signal.
- OmniPortal activation requires a separate rights review and an explicitly approved implementation decision.

## Validation

The normal source-validation workflow runs the updated production-deploy-gate test. The manual production workflow runs the HTTP checks only after a user explicitly confirms a production deployment.

No production deployment or D1 mutation is authorized by this ADR or its implementation PR.

## Evidence boundary

The observed production responses were fetched live on 2026-12-01. The discrepancy should be rechecked after a separately authorized deployment. This ADR does not claim the new production smoke checks have already run against a newly deployed release.
