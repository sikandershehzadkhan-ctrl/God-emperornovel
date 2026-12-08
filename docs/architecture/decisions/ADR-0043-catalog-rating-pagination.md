# ADR-0043: Accurate catalog rating filters and pagination

- Status: Accepted
- Date: 2026-12-08
- Owners: Catalog Experience; Worker Runtime

## Context

The public catalog supports a 1–10 rating scale, but the minimum-rating query silently capped thresholds at 5. The catalog response also returned a page of results without an exact filtered total or a reliable total-page boundary. The browser inferred whether a next page existed from the current page being full, which can produce an unnecessary empty page and cannot report an accurate result range.

## Decision

- Normalize minimum-rating thresholds to the supported 0–10 range; never cap a valid threshold at 5.
- Build the result query and count query from the same published, rights-cleared catalog predicate and the same bound filter arguments.
- Return the exact filtered total, total page count, and explicit previous/next flags from the existing catalog API.
- Clamp requested page numbers to the last valid page, retain the existing maximum page size of 50, and use a default page size of 24 when omitted or malformed.
- Render the exact result range and navigate only when the API reports a previous or next page.
- Keep the editable browser source and versioned served bundle byte-for-byte synchronized.

## Security and data boundaries

- Both count and result queries retain the existing publication-status and rights-status allowlist.
- No new API route, user data, schema, or production D1 mutation is introduced.
- The count query uses the same filter arguments as the result query and does not expose private or draft catalog records.

## Validation

- Unit tests cover rating normalization, empty result sets, page boundaries, omitted/invalid limits, oversized pages, and page-size caps.
- Build validation checks that the Worker uses the shared predicate for count and results, that the browser consumes API pagination metadata, and that the served bundle matches the editable source.
- API authorization and route-registry source fingerprints are refreshed after the Worker change.
