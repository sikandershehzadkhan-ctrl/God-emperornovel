# ADR-0041: Validate reading-history chapter ownership

- Status: Proposed
- Date: 2026-12-08
- Owners: Worker Runtime; Engineering Tooling

## Context

The authenticated `POST /api/history` handler currently verifies that a novel is published and rights-eligible, but it writes the caller-supplied chapter number without validating that it is a positive safe integer or that the chapter belongs to the selected novel and is published. This permits malformed or unrelated chapter identifiers to pollute a reader's history record.

The browser reader submits the current novel ID and chapter number after a chapter is available to the reader. The server must treat both values as untrusted input and independently verify their relationship against D1.

## Decision

- Introduce a pure reading-history input policy that accepts only positive safe-integer novel and chapter identifiers.
- Normalize valid numeric strings to integers for compatibility with JSON clients.
- In the Worker, reject malformed identifiers with HTTP 400.
- Verify that the novel is published and has an eligible rights status before writing history.
- Verify that the submitted chapter number identifies a published chapter belonging to that exact novel before writing history.
- Persist only the normalized identifiers and the authenticated session user's ID.

## Constraints

- Do not trust a client-supplied user ID.
- Do not accept fractional, zero, negative, non-finite, unsafe, boolean, or malformed identifiers.
- Do not expose unpublished chapters or bypass existing chapter entitlement checks.
- Do not modify production data, D1 migrations, payment logic, or deployment configuration.

## Validation

Extend the existing rights-gated feature test entry point with deterministic policy tests covering valid numeric inputs and malformed identifiers. The standard application build runs this test entry point. Cloudflare source validation and migration governance must also pass.

## Consequences

Reading history can no longer be updated with an invalid chapter number or a chapter number that belongs to a different novel. The API continues to use the authenticated user's session as the ownership boundary and the existing published/right-eligible novel policy.
