# Rights-gated feature controls

## OmniPortal

OmniPortal is globally disabled until the required rights approval is documented. This is a product-level hold, not merely a connector filter.

The disabled state is enforced at four layers:

1. **Page dispatch:** `/omniportal` is not present in the runtime route registry. The Worker returns HTTP 404 with noindex behavior.
2. **Navigation:** no desktop, drawer, account, or feature-card links expose the route.
3. **Sitemap:** the route is absent from the static sitemap source list.
4. **API:** every `/api/omni/*` request returns HTTP 404 before schema bootstrap and session lookup.

Administrative connector governance endpoints are distinct from the public OmniPortal feature and remain subject to their existing administrator authorization. This gate does not delete connector records or import history.

## Re-enablement gate

Do not re-enable by changing only a client flag. A separate reviewed change must record rights approval, reintroduce the route and navigation intentionally, decide whether indexing is appropriate, and pass API authorization, connector authorization, user-ownership, and sitemap regression tests. Any chapter-content ingestion remains prohibited unless separately approved and rights-cleared.
