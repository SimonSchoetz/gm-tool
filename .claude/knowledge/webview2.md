# WebView2

## Chromium 148 makes the Windows touch keyboard honour `autocorrect="off"`; the Blink-dev thread states that for physical keyboards neither browser it discusses has autocorrected behavior

**Verified at:** Chromium Intent to Ship thread (Blink-dev), fetched 2026-12-02; the thread states a Chromium milestone, not a WebView2 runtime version
**Citation:** [architect_6: https://groups.google.com/a/chromium.org/g/blink-dev/c/pIecMZqlWA8 — Windows touch keyboard honours `autocorrect="off"` from Chromium 148 on desktop; "for physical keyboards, neither browser has autocorrected behavior"] [architect_14: https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/versioning — the Runtime's four-part version carries a leading number the page's examples show as 86 and 94; the page states no equivalence to a Chromium milestone]

The change is Windows-only. Which WebView2 Runtime version carries Chromium 148 is not recorded; treat "a runtime of that milestone or later" as an assumption until the Runtime's version is read on a Windows device.
