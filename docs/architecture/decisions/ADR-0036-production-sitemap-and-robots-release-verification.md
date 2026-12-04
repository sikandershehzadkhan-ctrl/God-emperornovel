# ADR-0036: Production sitemap and robots release verification

- **Date:** 2026-12-04
- **Status:** Proposed
- **Related:** ADR-0035, `IMPERIAL-ROUTE-REGISTRY-01N.json`, `src/sitemap.mjs`, `public/robots.txt`, and the production deployment workflow

## Context

The source repository serves a dynamic sitemap index at `/sitemap.xml`, a static URL set at `/sitemap-static.xml`, and rights-filtered novel and chapter sitemap pages. The canonical `robots.txt` advertises the sitemap and disallows API crawling. The production deployment workflow already checks application release assets and the rights-gated OmniPortal shutdown, but it did not verify the live sitemap and robots endpoints.

A live production audit found a legacy URL-set response at `/sitemap.xml` and an HTTP 404 at `/sitemap-static.xml`. This source/runtime drift can leave search engines with stale or incomplete discovery instructions and can undermine the intended private-route and rights-gated sitemap policy.

## Decision

1. Add a production post-deployment check that requires `/sitemap.xml` to return HTTP 200 and contain a sitemap index referencing the canonical `/sitemap-static.xml` child.
2. Require `/sitemap-static.xml` to return HTTP 200 and a URL set.
3. Fail verification if the static sitemap contains the disabled OmniPortal route or known private account/admin routes.
4. Require `/robots.txt` to return HTTP 200, advertise the canonical sitemap URL, and include the API crawl exclusion.
5. Extend `scripts/test-production-deploy-gates.mjs` so these live release assertions remain part of the source-level deployment safety contract.

## Consequences

- A deployment cannot be reported as fully verified when the production sitemap or robots policy still differs from source.
- Search-indexing and rights-boundary regressions become visible in the deployment run rather than waiting for a manual audit.
- These checks are read-only HTTP requests. They do not mutate production D1, change secrets, or enable OmniPortal.
- The checks do not certify the contents of dynamically generated novel/chapter pages beyond the source's existing rights-filtered query tests; live content-level verification remains a separate concern.

## Validation

The normal build runs the updated production deployment gate test. Cloudflare source validation performs the full build and a Wrangler dry run. The deployment workflow remains manually triggered and still requires explicit confirmation before production D1 migrations and Worker deployment.
