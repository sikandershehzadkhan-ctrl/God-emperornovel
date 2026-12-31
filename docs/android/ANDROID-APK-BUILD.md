# Imperial Novel Android app

The Android wrapper is built with Capacitor and loads the production Imperial Novel
website over HTTPS. The website remains the shared application, so reader accounts,
catalogue data and server-backed features continue to use the existing Cloudflare
backend rather than a separate native database.

## Current launch experience

The native launch screen uses a restrained obsidian background (#080A12), hides
the default spinner, and auto-hides after approximately one second. This is a
native launch-screen polish pass, not a replacement for the website's own loading
state. The splash-screen plugin is included in the reproducible CI build.

## Build a test APK

1. Open GitHub, then Actions, then Build Imperial Novel Android APK.
2. Select Run workflow on the mainline integration branch while testing.
3. Wait for the Build installable debug APK job to finish.
4. Open the workflow run's Artifacts section and download
   imperial-novel-android-debug.
5. Extract the ZIP and install app-debug.apk on an Android device. Android may
   ask you to allow installation from the browser or file manager used to open it.

The debug APK is signed with Android's automatically generated debug key. It is
for device testing only, not a Play Store release.

## Release requirements

A Play Store or public release needs a separately managed release keystore,
secure GitHub Actions secrets, a stable versioning policy, branded Android
launcher assets, privacy/data-safety declarations, and a release-signing workflow.
Never commit a keystore or passwords to the repository.

## Important product boundary

This first wrapper is a remote-web app shell. It requires an internet connection
for the live platform and does not claim native offline chapter storage,
background downloads, push notifications, or Play Store readiness. Those require
separate implementation and device testing.
