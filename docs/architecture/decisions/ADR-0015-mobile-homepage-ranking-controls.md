# ADR-0015: Mobile homepage ranking controls

- **Status:** Accepted
- **Date:** 2026-12-30
- **Owners:** Product experience and design system

## Context

The homepage ranking period controls are used on narrow phone screens. The desktop-friendly flex layout can leave three pill controls with uneven widths and small touch targets when space is constrained.

## Decision

At viewport widths up to 520px, render the three existing ranking period controls in an equal-width three-column grid. Give each control a minimum height of 44px, preserve the existing labels and selected state, and reduce horizontal padding and font size only within this breakpoint.

## Constraints

- Do not change ranking behavior, API requests, period labels, or accessibility semantics.
- Keep the existing desktop and tablet presentation unchanged.
- Do not introduce JavaScript, dependencies, or new data.
- Respect the existing focus-visible styling and reduced-motion behavior.

## Verification

The Cloudflare source validation and migration governance workflows must pass. Review the mobile breakpoint against narrow viewport widths to ensure all three labels remain visible without horizontal overflow.
