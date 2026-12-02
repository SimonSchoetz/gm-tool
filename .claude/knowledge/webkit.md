# WebKit

## Safari 18.2 aligned WebKit's `autocorrect` attribute with the standardized version: not supported on email, url and password fields, and an empty string is not special

**Verified at:** Safari 18.2 Release Notes (macOS 15.2, macOS Sonoma, macOS Ventura), fetched 2026-12-02; a note on Safari, not on the WKWebView that a given macOS ships
**Citation:** [architect_15: https://developer.apple.com/documentation/safari-release-notes/safari-18_2-release-notes — Editing, Resolved Issues: "Fixed aligning with the standardized version of the `autocorrect` attribute, which does not support Email, URL, and Password fields and does not treat the empty string value in a special way."]

The note says the attribute was aligned, so an `autocorrect` handling existed before 18.2. Whether the system WebKit behind a Tauri app on a given macOS carries the 18.2 change follows that macOS's WebKit version, which `tauri.md` does not record.
