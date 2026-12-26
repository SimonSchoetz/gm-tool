# Rust Crates

Verified facts about third-party Rust crates used in `app/src-tauri/`.

## base64: Engine trait methods encode byte slices and decode into `Vec<u8>`

**Verified at:** base64 0.22.1 (docs.rs/base64/0.22.1/base64/)
**Citation:** [implementer_1: https://docs.rs/base64/0.22.1/base64/]

Encoding/decoding goes through the `Engine` trait, not free functions: `fn encode(&self, input: &[u8]) -> String` and `fn decode(&self, input: impl AsRef<[u8]>) -> Result<Vec<u8>, DecodeError>`. The crate ships a `prelude` module exposing pre-configured engines — `use base64::prelude::*;` brings in `BASE64_STANDARD`, used as `BASE64_STANDARD.encode(bytes)` / `BASE64_STANDARD.decode(input)?`. This is the standard-alphabet, padded engine and matches this codebase's use case (no custom alphabet/padding needs).

## In symphonia 0.6.1 the default track's `num_frames` and `duration` of a raw ADTS AAC file are estimates extrapolated from the sizes of sampled frames

**Verified at:** symphonia 0.6.1 (symphonia-codec-aac 0.6.1)
**Citation:** [architect_1: `symphonia-codec-aac-0.6.1/src/adts.rs:66-81,414-487`] [architect_2: ran a scratch binary printing the default track's `duration` in seconds on nine files (3, 60 and 600 s of tone, noise, and tone then noise, encoded from 44.1 kHz mono 16-bit WAV by `afconvert -f adts -d aac`) — observed six too long, up to 657.03 s for a 600 s file, and three equal to the frame count's length]

Both fields hold the bytes after the first frame position divided by the average length of the sampled frames, times 1024; a seekable file is sampled at up to 100 frames from each of several points a quarter of the file apart.

## In symphonia 0.6.1 `next_packet` gives each frame of a raw ADTS AAC file a `dur` of 1024 samples, so the sum of `dur` measures the frames read

**Verified at:** symphonia 0.6.1 (symphonia-codec-aac 0.6.1)
**Citation:** [architect_3: `symphonia-codec-aac-0.6.1/src/adts.rs:28,183-193,231-238,283-310`] [architect_4: ran a scratch binary that probed each file by content with its extension as hint, took `default_track(TrackType::Audio)` and summed `dur` over `next_packet` until `Ok(None)` or an error, creating no decoder, on the nine `afconvert` files of the estimate entry — observed each sum, at the track's time base, equal to the packet count `afinfo` reports times 1024 / 44100]

The total includes the encoder's priming and padding frames. A frame holding more than one AAC block makes the reader return an unsupported error.

## In serde 1.0.230 `rename_all` on an enum renames only the variants; the fields of struct variants need `rename_all_fields`

**Verified at:** serde 1.0.230 (serde_derive 1.0.230)
**Citation:** [fix_1: ran `cargo test download_update` in `app/src-tauri` with and without `rename_all_fields = "camelCase"` on `DownloadEvent` — observed both serialisation tests pass with it and fail without it]

A `#[serde(rename_all = "camelCase")]` on a single struct variant renames that variant's fields too, as `PairingFrame` in `app/src-tauri/src/connectivity/pairing.rs` does.
