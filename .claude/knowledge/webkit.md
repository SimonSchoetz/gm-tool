# WebKit

## Safari 18.2 aligned WebKit's `autocorrect` attribute with the standardized version: not supported on email, url and password fields, and an empty string is not special

**Verified at:** Safari 18.2 Release Notes (macOS 15.2, macOS Sonoma, macOS Ventura), fetched 2026-12-02; a note on Safari, not on the WKWebView that a given macOS ships
**Citation:** [architect_15: https://developer.apple.com/documentation/safari-release-notes/safari-18_2-release-notes — Editing, Resolved Issues: "Fixed aligning with the standardized version of the `autocorrect` attribute, which does not support Email, URL, and Password fields and does not treat the empty string value in a special way."]

The note says the attribute was aligned, so an `autocorrect` handling existed before 18.2. Whether the system WebKit behind a Tauri app on a given macOS carries the 18.2 change follows that macOS's WebKit version, which `tauri.md` does not record.

## In the system WKWebView, a `width: fit-content` box around a scroll container can be sized without the width of the scroller's `::-webkit-scrollbar` until a later layout

**Verified at:** system WebKit on macOS 27.2 (user agent `AppleWebKit/605.1.15`), 2026-12-02
**Citation:** [implement_7: ran an offscreen `WKWebView` over the seeded web app's `/settings`, reached by in-app navigation — observed the panel 542 px with the scroller's client width 500 until a forced layout made it 550; with `scrollbar-gutter: stable` or `width: max-content` still 542 on that visit; with `overflow-y: scroll` 550 on every visit]

It appeared on a later visit that rendered at once, not on the first load, and Chromium in the browser pane did not show it. `overflow-y: scroll` on the scroller keeps the width the same on every visit.
