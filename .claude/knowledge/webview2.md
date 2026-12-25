# WebView2

## Chromium 148 makes the Windows touch keyboard honour `autocorrect="off"`; the Blink-dev thread states that for physical keyboards neither browser it discusses has autocorrected behavior

**Verified at:** Chromium Intent to Ship thread (Blink-dev), fetched 2026-12-02; the thread states a Chromium milestone, not a WebView2 runtime version
**Citation:** [architect_6: https://groups.google.com/a/chromium.org/g/blink-dev/c/pIecMZqlWA8 — Windows touch keyboard honours `autocorrect="off"` from Chromium 148 on desktop; "for physical keyboards, neither browser has autocorrected behavior"] [architect_14: https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/versioning — the Runtime's four-part version carries a leading number the page's examples show as 86 and 94; the page states no equivalence to a Chromium milestone]

Which WebView2 Runtime version carries Chromium 148 is not recorded; treat "a runtime of that milestone or later" as an assumption until the Runtime's version is read on a Windows device.

## Chromium keeps a document for every SVG image swapped into `border-image-source` long after it is replaced, so an SVG per frame makes memory and main-thread time climb

**Verified at:** Chrome 159, 2026-12-25
**Citation:** [fix_1: ran headless Chrome over the seeded `/adventures` for 40 s with the cursor circling, about 115 blob SVGs a second — observed `Performance.getMetrics` `Documents` rise from 2 to between 1467 and 3236, `TaskDuration` from 265 to about 700 ms per second and the renderer from 294 to 1290 MB; with uncompressed BMP blobs in their place `Documents` stayed at 1, `TaskDuration` at about 250 ms per second and the renderer levelled off at 461 MB]

WebView2 on Windows runs the same engine; it was not measured there. The blob URLs were revoked 100 ms after each swap.

## Chromium paints nothing for a CSS `paint()` image on an element inside a link with an `href`

**Verified at:** Chrome 159, 2026-12-25
**Citation:** [fix_2: ran a page with one paint worklet on three boxes in headless Chrome — observed the box in a `div` and the one in an `<a>` without `href` painted, and the one in `<a href>` empty]

The computed style still reads `paint(<name>)` and no error is logged. An element copied out of the link paints.
