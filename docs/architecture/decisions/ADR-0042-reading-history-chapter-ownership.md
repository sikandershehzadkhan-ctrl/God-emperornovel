# ADR-0042: Validate reading-history chapter ownership

- Status: Accepted
- Date: 2026-12-08
- Owners: Worker Runtime; Reader Experience

## Context

The authenticated reading-history write endpoint previously validated the novel's publication and rights eligibility but accepted the caller-supplied chapter number without proving that the chapter was published and belonged to that novel. Malformed identifiers could also reach the persistence layer.

## Decision

- Accept only positive safe-integer novel and chapter identifiers.
- Normalize digit-only numeric strings for compatibility with JSON clients.
- Before writing history, verify that the novel is published and rights-eligible and that the chapter number identifies a published chapter belonging to that exact novel.
- Derive the history owner exclusively from the authenticated session.

## Security and data boundaries

- Reject null, arrays, booleans, fractions, zero, negative values, malformed strings, and unsafe integers.
- Return a client error for malformed identifiers and not-found responses for ineligible novels or chapters.
- Do not alter migrations, production records, payment behavior, or chapter entitlement rules.

## Validation

- Unit tests cover accepted numeric values and malformed identifiers.
- Cloudflare source validation, route validation, and migration governance must pass before merge.
