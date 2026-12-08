# ADR-0044: Searchable chapter archive and explicit batch unlock

- Status: Accepted
- Date: 2026-12-08
- Owners: Reader Experience; Frontend Runtime

## Context

The chapter archive exposed a bare list and used a browser prompt to ask for batch size. Readers could not search chapter titles or numbers, filter by access type, or choose ordering without manually scanning a long list. The batch action did not explain the server-side cost and eligibility checks before submission.

## Decision

- Render published chapter totals, free-to-read totals, and ticketed chapter totals from the existing novel detail API.
- Add in-page search by chapter number or title, access-type filters, and oldest/newest ordering.
- Provide explicit 10, 25, 50, and 100 chapter batch-size choices and a confirmation step before calling the existing batch-unlock endpoint.
- Keep the Worker endpoint authoritative for published-novel eligibility, chapter selection, Crown pricing, balance checks, atomic debit, and unlock records.
- Show progress and errors in an accessible live status region; disable the action while a request is in flight.
- Preserve a useful empty state when no published chapters exist or when filters match no chapters.
- Keep the editable browser source and versioned served bundle byte-for-byte synchronized.

## Security and data boundaries

- No new route, schema, or payment logic is introduced.
- No unlock occurs merely by opening the archive; a reader must choose a batch size, confirm, and pass the existing authenticated server checks.
- Client controls are convenience UI only. The Worker remains authoritative for every charge and unlock.

## Validation

- Regression tests cover search, access filters, ordering, empty states, batch-size choices, confirmation, disabled/in-flight behavior, server endpoint usage, and source/bundle parity.
- The chapter archive styles are responsive and preserve touch-friendly control sizing.
