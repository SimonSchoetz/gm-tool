# WebKit

## Safari 18.2 aligned WebKit's `autocorrect` attribute with the standardized version: not supported on email, url and password fields, and an empty string is not special

**Verified at:** Safari 18.2 Release Notes (macOS 15.2, macOS Sonoma, macOS Ventura), fetched 2026-12-02; a note on Safari, not on the WKWebView that a given macOS ships
**Citation:** [architect_15: https://developer.apple.com/documentation/safari-release-notes/safari-18_2-release-notes — Editing, Resolved Issues: "Fixed aligning with the standardized version of the `autocorrect` attribute, which does not support Email, URL, and Password fields and does not treat the empty string value in a special way."]

The note says the attribute was aligned, so an `autocorrect` handling existed before 18.2. Whether the system WebKit behind a Tauri app on a given macOS carries the 18.2 change follows that macOS's WebKit version.

## In the system WKWebView, a `width: fit-content` box around a scroll container can be sized without the width of the scroller's `::-webkit-scrollbar` until a later layout

**Verified at:** system WebKit on macOS 27.2 (user agent `AppleWebKit/605.1.15`), 2026-12-02
**Citation:** [implement_7: ran an offscreen `WKWebView` over the seeded web app's `/settings`, reached by in-app navigation — observed the panel 542 px with the scroller's client width 500 until a forced layout made it 550; with `scrollbar-gutter: stable` or `width: max-content` still 542 on that visit; with `overflow-y: scroll` 550 on every visit]

It appeared on a later visit that rendered at once, not on the first load, and Chromium in the browser pane did not show it. `overflow-y: scroll` on the scroller keeps the width the same on every visit.

## The system WKWebView cross-fades a changed `border-image-source` on an element whose `transition-property` is `all`, and a swap through `none` starts no transition

**Verified at:** system WebKit on macOS 27.2.1, 2026-12-20
**Citation:** [implement_20: ran an offscreen `WKWebView` over the seeded web app — `getAnimations()` listed a running `border-image-source` transition on hosts with `transition-property: all` and a non-zero duration (`/adventures`, `/settings`) and on none with `box-shadow` or `transform`] [fix_1: ran a `swiftc` `WKWebView` over 10 `transition: all .2s` boxes whose blob SVG was swapped every frame for 8 s — observed `document.getAnimations().length` 0 when each swap set `none`, read `getComputedStyle`, then set the image, and 10 with a plain swap]

Each new image starts a cross-fade, and the adventure card's ring did not show while the cursor moved. A plain swap between two images interpolates, while `none` to an image or an image to `none` does not.

## In the system WKWebView, calling `getAnimations()` on an element whose `border-image-source` is swapped every frame keeps every replaced SVG image's document alive

**Verified at:** system WebKit on macOS 27.2.1, 2026-12-20
**Citation:** [fix_1: ran `heap` on the WebContent process of the user's running Tauri dev app — observed 5.0 GB footprint, 16676 `SVGDocument`, 16858 `CSSTransition` and 16692 `CachedImage`; ran a `swiftc` `WKWebView` over 10 boxes swapping a blob SVG every frame for 30 s — observed 12040 `SVGDocument` and 2.2 GB with `getAnimations()` then `finish()`, 12190 with `cancel()`, 8450 with `getAnimations()` alone, 110 to 140 and 120 MB with no call or with the swap through `none`]

The leak is the JS wrappers of the transitions, which hold the images until a garbage collection that native memory growth does not trigger. Without the call the live count stayed near 2000 documents in the real app under a cursor circling for 98 s.

## WebKit on macOS 27.2 has no `filter` on `CanvasRenderingContext2D` or `OffscreenCanvasRenderingContext2D`

**Verified at:** system WebKit on macOS 27.2.1, 2026-12-25
**Citation:** [fix_3: ran `'filter' in` both prototypes in a `swiftc`-built `WKWebView` — observed `false` for each]

Code that blurs on a canvas needs another way there.

## In WKWebView on macOS 27.2, an SVG image's `stroke` attribute takes `color-mix()`

**Verified at:** system WebKit on macOS 27.2.1, 2026-12-25
**Citation:** [fix_4: ran the production build of the app in a `swiftc`-built `WKWebView` and read a `takeSnapshot` — observed the border line, stroked with `color-mix(in srgb, #f8fbfb <n>%, #399cbb)`, blend from the primary colour to near white at the cursor]

The SVG was a decoded blob set as `border-image-source`.

## In WKWebView on macOS 27.2.1 an auto-repeated Enter keydown activates a focused button again

**Verified at:** WKWebView, macOS 27.2.1
**Citation:** [architect_6: ran a Swift probe sending `NSEvent` key events to an offscreen `WKWebView` — observed one click on a focused `<button>` after one Enter, three after two further keydowns with `isARepeat`, and none when such a keydown arrived while a `tabindex="-1"` container had focus]

A dialog that moves focus to a button while the Enter that opened it is still held gets that button activated. A container that has focus instead is not activated.

## In WKWebView on macOS 27.2.1 with the system's keyboard navigation off, Tab and a mouse click focus a button that has `tabindex="0"` and neither focuses one without it

**Verified at:** WKWebView, macOS 27.2.1
**Citation:** [architect_7: ran a Swift probe sending `NSEvent` Tab and mouse events to an offscreen `WKWebView` holding one `<button>` with and one without `tabindex="0"`, `AppleKeyboardUIMode` unset — observed Tab skip the plain button, and a click on it move focus to its `tabindex="-1"` parent]

The probe was a bare `WKWebView`, not the Tauri app.
