# ADR-0015: Android application packaging through Capacitor

- **Status:** Accepted
- **Date:** 2026-12-30
- **Decision owners:** Platform release owner and Android application packaging owner

## Context

Imperial Novel needs an installable Android application while the existing product is delivered as a Cloudflare-hosted web application. Maintaining a second native implementation immediately would duplicate reader, account, publishing, and security behavior before the web product has reached feature parity.

## Decision

Use Capacitor to package the existing production web application as the first Android delivery channel. The Android wrapper uses the stable HTTPS production origin and keeps application data, authentication, authorization, and business rules on the existing Worker and D1 backend.

The Android build runs in GitHub Actions and publishes a debug APK artifact for installation and device testing. This is a packaging milestone, not a claim of native feature parity or a signed public release.

## Security and release constraints

- The configured origin must remain HTTPS-only.
- No API keys, signing credentials, or server secrets may be embedded in the repository or APK.
- Android packaging must not modify or deploy the Cloudflare Worker or production D1 database.
- Debug APKs are for testing. A signed release APK requires a separately reviewed signing process and protected credentials.
- Validate the generated APK artifact and test it on physical Android devices before describing it as a release.
- Keep Android packaging ownership registered in `docs/architecture/SHARED-SURFACE-OWNERSHIP.json`.

## Consequences

- One web implementation serves browser and initial Android wrapper users.
- Website defects and missing capabilities also affect the Android wrapper.
- Native-only capabilities and offline-first behavior remain future work until implemented and tested explicitly.
- APK generation is repeatable through the repository workflow without requiring a local Android development machine.
