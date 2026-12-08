# ADR-0041: Imperial Novel six-theme site appearance system

- Status: Proposed
- Date: 2026-12-08
- Owners: Frontend Runtime and Assets; Design System
- Scope: Public site appearance, theme preference persistence, stylesheet delivery and regression governance

## Context

Imperial Novel's visual direction defines six site-wide appearance themes: Light, Dark, Midnight, Sepia, Imperial and Cosmic. The existing application exposed only a binary Light/Dark site theme, even though the reader already has an independent multi-theme canvas preference.

A theme choice must be consistent across public discovery pages, novel details, account surfaces, dashboards and publishing interfaces. It must also preserve compatibility with existing CSS that currently branches on `data-theme=light|dark`.

## Decision

Introduce a six-value site appearance preference represented by `data-imperial-theme`. Keep the existing `data-theme` attribute as a compatibility mode: Light and Sepia map to the legacy light family; Dark, Midnight, Imperial and Cosmic map to the legacy dark family.

Define semantic palette tokens for background, surfaces, text, muted text, borders, accents and shadows in a dedicated stylesheet. Expose all six choices in Settings and cycle them from the navigation appearance control. Persist the selected value in the existing local preference key, `imperial_theme`.

Load the stylesheet from the public HTML entry point and precache it through the service worker. Gate the theme contract with a regression test in the normal application build.

## Constraints

- Site appearance and chapter-reader canvas preferences remain independent.
- Preserve existing light/dark CSS compatibility while the legacy stylesheet is incrementally migrated.
- Do not change Worker routes, authentication, authorization, D1 schema, payments or production records.
- Do not add third-party artwork, fabricated content or remote font dependencies.
- Respect reduced-motion preferences and visible keyboard focus.

## Validation

The pull request must pass the normal Cloudflare source validation, migration/ownership governance and Graphify workflows. The new regression test verifies all six theme definitions, selector options, runtime parity, stylesheet delivery, compatibility mapping and reader-theme independence.

Visual QA must cover desktop and narrow Android layouts, all six themes, navigation, settings, account surfaces and reader canvas independence before production release.

## Consequences

Readers can select a coherent site-wide appearance without losing their separate reading-canvas preference. The compatibility attribute avoids a risky all-at-once rewrite of legacy styles. The semantic tokens provide a migration path for future components to consume the same design system.

This decision does not certify every legacy component as fully theme-adapted; page-by-page visual QA and incremental token adoption remain required.
