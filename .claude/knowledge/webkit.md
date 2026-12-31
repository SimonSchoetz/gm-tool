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

## In WKWebView on macOS 27.2.1, `<audio>` plays and seeks WAV, AAC, FLAC and MP3 files served by a custom URL scheme that answers `Range` with 206, under `media-src asset: http://asset.localhost`

**Verified at:** macOS 27.2.1, 2026-12-26
**Citation:** [architect_1: ran a Swift script hosting a WKWebView, page from a custom `tauri` scheme with that `media-src`, files from a custom `asset` scheme answering 206 as tauri 2.13.1 `protocol/asset.rs` does, on a 60 s WAV, AAC in M4A and in ADTS, FLAC, MP3 and a WAV labelled `text/html` — observed for each `seeked` at 80 % of the duration, `play()` resolved and `currentTime` advancing]

The WAV labelled `text/html` played like the others. The script stands in for Tauri's asset protocol, so OGG and the Tauri app itself are not covered.

## In WKWebView on macOS 27.2.1, a `default-src 'self'` policy without `media-src` blocks an `<audio>` load from a custom URL scheme

**Verified at:** macOS 27.2.1, 2026-12-26
**Citation:** [architect_2: ran a Swift script hosting a WKWebView with `default-src 'self'` and no `media-src`, loading audio from a custom `asset` scheme — observed a `securitypolicyviolation` for `media-src`, media error code 4 and `play()` rejected with `NotSupportedError`]

With `media-src` missing the load fails as a media error, not only as a policy report.

## WKWebView on macOS 27.2.1 keeps playing and seeking WAV audio when a 206 answer is shorter than the range it asked for

**Verified at:** macOS 27.2.1, 2026-12-26
**Citation:** [architect_3: ran a Swift script hosting a WKWebView whose custom `asset` scheme capped every 206 at 65,536 bytes — observed 9 answers shorter than requested (WAV files up to 5.3 MB), with `seeked` and advancing `currentTime`]

The shortened answers were for WAV files up to 5.3 MB.

## In WKWebView on macOS 27.2.1, a 3 s 8-bit 1000 Hz PCM WAV reads `ended === true` with `paused === false` at its end and fires `pause` and `ended` only about 7 s later

**Verified at:** macOS 27.2.1, 2026-12-31
**Citation:** [architect_4: ran a Swift script hosting a WKWebView with files from a custom `asset` scheme, playing 8-bit mono 1000 Hz WAV files of 3 s and 10 s — observed for the 3 s file `ended` true and `paused` false 3 s after its end with no events; the 10 s file stalled at 6.48 s for about 6 s, then ended with `paused` true and both events] [playlists-followups_1: ran `node scripts/webview-probe.ts` with a script playing the 3 s file at `volume` 0 in an off-screen page — observed `ended` true and `paused` false from 4.05 s, both events at 9.88 s and 9.89 s in two runs, and `paused` true after them]

An 8000 Hz file of the same length fired both events at 3.29 s in the same page.

## In WKWebView on macOS 27.2.1, an ADTS AAC file can fire `ended` twice after a seek near its end

**Verified at:** macOS 27.2.1, 2026-12-26
**Citation:** [architect_5: ran a Swift script hosting a WKWebView with files from a custom `asset` scheme, seeking a 40 s ADTS AAC and a 40 s M4A AAC file to 39.5 s, three times each — observed two `ended` events about 150 ms apart with `duration` differing far behind the decimal point for ADTS in all three, one `ended` for M4A in all three]

An `ended` handler has to be safe to run twice.

## In WKWebView on macOS 27.2.1, a page in an off-screen window that plays silent audio keeps receiving media events and can start the next file

**Verified at:** macOS 27.2.1, 2026-12-26
**Citation:** [architect_6: ran a Swift script hosting a WKWebView in a window at x = -20000, files from a custom `asset` scheme, chaining five silent 8 s WAV and M4A files (the M4A started past its end) on `ended` — observed `visibilityState` `hidden`, all five chained over 34 s, `timeupdate` gaps at most 420 ms]

Audible audio, longer spans and a minimised Tauri window are not covered.

## In WKWebView on macOS 27.2.1, `currentTime` of a playing `<audio>` can change between two reads in one task

**Verified at:** macOS 27.2.1, 2026-12-26
**Citation:** [fix_1: ran a Swift script hosting a WKWebView that plays a silent 30 s WAV from a custom `asset` scheme and reads `currentTime` twice, 3 ms apart, in one task — observed the second read differing in 37 of 50 tries]

A value read straight from the element can therefore differ between two calls of one getter with no media event in between; the probe was a bare `WKWebView`, not the Tauri app.

## In WKWebView on macOS 27.2.1, `setPointerCapture` on a range input keeps its thumb in drag mode after the release, so hovering over the thumb moves it, and a drag does not move the value

**Verified at:** macOS 27.2.1, 2026-12-26
**Citation:** [fix_2: ran a Swift script driving a WKWebView with mouse `NSEvent`s and `_simulateMouseMove:` against an `input type=range` with and without a capture taken on `pointerdown` — observed with it no `change` event, a value unmoved by the drag and changed by a later hover over the thumb, without it `pointerup` and `change` on the input after a release outside it] [fix_3: web fetch `https://raw.githubusercontent.com/WebKit/WebKit/main/Source/WebCore/html/shadow/SliderThumbElement.cpp` — `startDragging` on `mousedown`, `change` and `stopDragging` on `mouseup`, the value set from `mousemove` while in drag mode] [fix_4: web fetch `https://bugs.webkit.org/show_bug.cgi?id=219636` — "setPointerCapture breaks range inputs"]

The thumb starts its drag on `mousedown` and ends it in its own `mouseup` handler (WebKit `Source/WebCore/html/shadow/SliderThumbElement.cpp`), which a capture on the input bypasses (WebKit bug 219636); without a capture the input still gets `pointerup` when the button is released outside it.

## In WKWebView on macOS 27.2.1 with `mediaTypesRequiringUserActionForPlayback = []`, two `<audio>` elements play at once and the second can be started from a `setTimeout` callback

**Verified at:** macOS 27.2.1, 2026-12-30
**Citation:** [architect_1: ran a Swift script hosting an off-screen WKWebView with that setting, page `visibilityState` `hidden`, files from a custom `asset` scheme, calling `play()` on a second `<audio>` after a `setTimeout` of 1 s that followed the start of a volume ramp on the first — observed `currentTime` +1.00 and +0.72 within the next second and both `paused` false]

The tones were near-silent, so audible mixing was not checked.

## In WKWebView on macOS 27.2.1, an off-screen page reading `hidden` that plays audio unmuted leaves gaps of up to 1 s between the ticks of a 20 ms `setInterval`, while a dedicated worker's 20 ms interval leaves gaps under 30 ms

**Verified at:** macOS 27.2.1, 2026-12-30
**Citation:** [architect_6: ran a Swift script hosting an off-screen WKWebView playing one unmuted element, timing a page interval and a same-origin worker's interval under `script-src 'self'` over the same 3 s — observed `visibilityState` `hidden`, 8 page ticks with a largest gap of 1000 ms, and 127 worker messages with a largest gap of 29 ms]

Of these two clocks, only the worker's can step a fade every 20 ms in that state. A minimised window, a hidden app and other ways of driving a ramp were not tried.

## In WKWebView on macOS 27.2.1, an off-screen page reading `hidden` that plays one element muted or at volume 0 gets no `timeupdate` after about 7 s, while the element keeps playing

**Verified at:** macOS 27.2.1, 2026-12-30
**Citation:** [architect_7: ran a Swift script hosting an off-screen WKWebView playing a 40 s file, muted in one run and at `volume` 0 in another, read by the host 30 s after load — observed `visibilityState` `hidden`, `paused` false, `currentTime` 31.00 and 30.94, and the last `timeupdate` at 7.0 s and 6.9 s; an unmuted control still received them at 31 s]

An unmuted control still received the events.

## In WKWebView on macOS 27.2.1, an off-screen page playing muted or at volume 0 had not started the next file from `ended` before the host ran script in it

**Verified at:** macOS 27.2.1, 2026-12-30
**Citation:** [architect_8: ran a Swift script hosting an off-screen WKWebView chaining 8 s files from `ended`, muted in one run and at `volume` 0 in another, with a 20 ms worker interval — observed at 30 s the first file `ended` true with no `ended` handler run and the last worker message at 7.1 s; the next file started at 31 s, after the host's read; an unmuted control had started its fourth file by 25 s]

The worker's messages stop with the media events, so a worker clock does not prevent this. Only a script call from the host was tried as a way to run the page again; showing the window and a media key were not tried.

## WKWebView on macOS 27.2.1 paints `oklch(from rgb(…) max(l, …) c h)` in an SVG image's stroke and gradient stop

**Verified at:** macOS 27.2.1, 2026-12-30
**Citation:** [architect_10: ran a Swift script hosting a WKWebView, reading that expression for `rgb(20, 20, 90)` with `max(l, 0.76)` from a registered custom property, putting the string into an SVG image as `stroke`, inside `color-mix()` and as `stop-color`, and drawing the decoded image to a canvas — observed pixels 153,171,254 for stroke and stop and 20,20,90 for the unlifted control]

An SVG image can be handed the string as read from a registered custom property, without computing an rgb value first.

## WKWebView on macOS 27.2.1 paints `oklch(from rgb(…) max(l, …) c h)` as an `OffscreenCanvas` fill

**Verified at:** macOS 27.2.1, 2026-12-30
**Citation:** [architect_5: ran a Swift script hosting a WKWebView, filling an `OffscreenCanvas` with that expression at `max(l, 0.72)` read from a registered custom property — observed pixels 140,159,240]

The value came from a registered custom property.
