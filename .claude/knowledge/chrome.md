# Google Chrome

## Headless Google Chrome 159 fails to load a PCM WAV at 1000 or 2999 Hz and plays one at 3000 Hz

**Verified at:** Google Chrome 159.0.8154.113
**Citation:** [architect_7: ran headless Chrome against a local server — 1000 Hz and 2999 Hz PCM WAV failed with `DEMUXER_ERROR_NO_SUPPORTED_STREAMS`, 3000 Hz and 8000 Hz played]

In headless Chrome 159 a test or seed fixture therefore needs at least 3000 Hz; other browsers were not run.

## Headless Google Chrome 159 cannot seek a WAV or MP3 served without HTTP range support

**Verified at:** Google Chrome 159.0.8154.113
**Citation:** [architect_8: ran headless Chrome against a local server with 3000 Hz and 8000 Hz WAV and an MP3 — with a plain 200 `seekable` ended at 0 and setting `currentTime` near the end did not move playback, with 206 ranges `seekable` covered the duration]

A dev server that serves WAV or MP3 to headless Chrome 159 has to answer `Range` for seeking to work.

## Headless Chrome 159 paints `oklch(from rgb(…) max(l, …) c h)` as a canvas stroke, inside `color-mix()` and as a gradient stop, also wrapped in `alpha(from … / 0)`

**Verified at:** Chrome 159.0.0.0 headless on macOS 27.2.1, 2026-12-30
**Citation:** [architect_11: ran headless Chrome with `--dump-dom` on a page drawing that expression for `rgb(20, 20, 90)` with `max(l, 0.76)` on an `OffscreenCanvas` — observed pixels 153,171,254 for the stroke and 152,171,254 for the gradient, and an invalid value rejected]

The app's border light takes its canvas path where the canvas has `filter`, as this Chrome does and as the Windows app's web view is expected to; WebView2 itself was not probed.
