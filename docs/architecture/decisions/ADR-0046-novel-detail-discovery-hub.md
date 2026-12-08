# ADR-0046: Novel detail as a discovery and reading hub

- Status: Accepted
- Date: 2026-12-08
- Owners: Discovery Experience; Reader Experience

## Context

The novel detail page showed a small chapter list without clear taxonomy navigation or a strong path into the full archive. Readers could not easily move from a genre or tag on a novel into the matching catalog, and long-running works had no concise latest-chapter preview.

## Decision

- Use the existing novel API response as the source of truth for title, author, rights status, rating, genres, tags, saved chapter, and published chapters.
- Link genre and tag labels to the existing catalog filters using URL-encoded taxonomy slugs.
- Show the 20 latest published chapters in reverse chronological order and expose the full chapter archive when more chapters exist.
- Resume from the account-backed saved chapter when available, otherwise start at chapter 1.
- Keep non-readable formats clearly marked as catalog listings rather than implying playback is available.
- Preserve existing library, follow, share, ratings, reactions, and discussion actions.
- Keep novel detail styling responsive and preserve the existing source/versioned-bundle parity requirement.

## Security and data boundaries

- Do not synthesize views, ratings, release dates, chapter counts, or taxonomy values; display values from the existing API only.
- Continue to rely on the Worker novel endpoint for publication and rights eligibility.
- No new API route, schema, or production data mutation is introduced.

## Validation

- Build-gated regression tests cover taxonomy links, saved-chapter resume, latest-chapter ordering, empty chapter states, full-archive navigation, community actions, and source/bundle parity.
- Dedicated styles keep taxonomy and archive links touch-friendly and responsive.
