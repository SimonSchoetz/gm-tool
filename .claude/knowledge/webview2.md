# WebView2

## Chromium 148 makes the Windows touch keyboard honour `autocorrect="off"`; the Blink-dev thread states that for physical keyboards neither browser it discusses has autocorrected behavior

**Verified at:** Chromium Intent to Ship thread (Blink-dev), fetched 2026-12-02; the thread states a Chromium milestone, not a WebView2 runtime version
**Citation:** [architect_6: https://groups.google.com/a/chromium.org/g/blink-dev/c/pIecMZqlWA8 — Windows touch keyboard honours `autocorrect="off"` from Chromium 148 on desktop; "for physical keyboards, neither browser has autocorrected behavior"] [architect_14: https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/versioning — the Runtime's four-part version carries a leading number the page's examples show as 86 and 94; the page states no equivalence to a Chromium milestone]

Which WebView2 Runtime version carries Chromium 148 is not recorded; treat "a runtime of that milestone or later" as an assumption until the Runtime's version is read on a Windows device.

## In Chrome 159, swapping a new SVG image into `border-image-source` every frame piles up thousands of documents, and memory and main-thread time climb with them

**Verified at:** Chrome 159, 2026-12-25
**Citation:** [fix_1: ran headless Chrome over the seeded `/adventures` for 40 s with the cursor circling, about 115 blob SVGs a second — observed `Performance.getMetrics` `Documents` rise from 2 to between 1467 and 3236, `TaskDuration` from 265 to about 700 ms per second and the renderer from 294 to 1290 MB; with uncompressed BMP blobs in their place `Documents` stayed at 1, `TaskDuration` at about 250 ms per second and the renderer levelled off at 461 MB]

WebView2 on Windows was not measured. The blob URLs were revoked 100 ms after each swap.

## Chromium paints nothing for a CSS `paint()` image on an element inside a link with an `href`

**Verified at:** Chrome 159, 2026-12-25
**Citation:** [fix_2: ran a page with one paint worklet on three boxes in headless Chrome — observed the box in a `div` and the one in an `<a>` without `href` painted, and the one in `<a href>` empty] [fix_6: ran the app's build with `paint()` borders in headless Chrome — observed no border on a card inside a link although its computed `border-image-source` read `paint(border-fx)`, no message in the page's console, and the border on a copy of the card appended to `body`]

Neither the computed style nor the console shows that the image was refused.
