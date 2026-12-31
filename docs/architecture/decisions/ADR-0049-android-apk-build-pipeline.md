# ADR-0049: Android APK build pipeline

- **Status:** Proposed
- **Date:** 2026-12-31
- **Decision owners:** Imperial Novel engineering

## Context

Imperial Novel is a Cloudflare-hosted web application. An Android package is useful for testing an installable mobile entry point without changing the production Worker or D1 database. The repository already defines the Android application identity and production HTTPS origin in capacitor.config.json. The pipeline must preserve those settings.

## Decision

Use Capacitor 7 to package the existing hosted web experience in an Android application with the existing application ID com.imperialnovel.reader and the public asset directory. Build a debug APK in GitHub Actions using Node.js 22, Java 21, and explicitly selected Android SDK platform packages. Keep the initial build online-connected and retain the APK as a short-lived CI artifact.

Include the Capacitor Splash Screen plugin in the generated Android project. Configure an obsidian launch background, no spinner, and automatic dismissal after approximately one second. Preserve the HTTPS-only server configuration and disallow mixed content.

## Boundaries

- This is a debug/testing APK, not a Play Store release.
- The application depends on the live website and network connectivity.
- The launch screen is native; the rest of the experience is the hosted website.
- Native offline chapter storage, background downloads, push notifications, and native account integrations are not included in this initial wrapper.
- Do not add production Worker, D1, secrets, or signing-key changes as part of this pipeline.
- Release signing and store publication require a separate reviewed decision and explicit release credentials.

## Consequences

The project gains a repeatable Android packaging path without maintaining a separate native product implementation. The wrapper must still be tested on real devices, and its web experience must continue to meet the platform's accessibility, security, and reader-rights requirements.
