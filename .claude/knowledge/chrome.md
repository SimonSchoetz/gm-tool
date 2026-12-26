# Google Chrome

## Headless Google Chrome 159 fails to load a PCM WAV at 1000 or 2999 Hz and plays one at 3000 Hz

**Verified at:** Google Chrome 159.0.8154.113
**Citation:** [architect_7: ran headless Chrome against a local server — 1000 Hz and 2999 Hz PCM WAV failed with `DEMUXER_ERROR_NO_SUPPORTED_STREAMS`, 3000 Hz and 8000 Hz played]

A test or seed fixture meant to play in Chrome needs at least 3000 Hz; other browsers were not run.

## Headless Google Chrome 159 cannot seek a WAV or MP3 served without HTTP range support

**Verified at:** Google Chrome 159.0.8154.113
**Citation:** [architect_8: ran headless Chrome against a local server with 3000 Hz and 8000 Hz WAV and an MP3 — with a plain 200 `seekable` ended at 0 and setting `currentTime` near the end did not move playback, with 206 ranges `seekable` covered the duration]

A dev server that serves media has to answer `Range`.
