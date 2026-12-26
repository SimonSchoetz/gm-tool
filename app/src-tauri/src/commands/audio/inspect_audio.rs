use std::fs::{self, File};
use std::path::{Path, PathBuf};

use serde::Serialize;
use symphonia::core::formats::probe::Hint;
use symphonia::core::formats::{FormatOptions, TrackType};
use symphonia::core::io::MediaSourceStream;
use symphonia::core::meta::MetadataOptions;
use symphonia::core::units::Timestamp;

/// What the app stores about an audio file besides its bytes.
#[derive(Serialize, Debug, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct AudioInfo {
    pub file_size: u64,
    pub duration_ms: Option<u64>,
}

/// Reads the size and the length of an audio file. The length is `None` when the file's format, track or time base cannot be read.
///
/// # Arguments
/// * `source_path` - Path to the audio file
///
/// # Returns
/// * `Ok(AudioInfo)` with the size in bytes and the length in milliseconds
/// * `Err(String)` with error message when the source is not a readable file
#[tauri::command]
pub async fn inspect_audio(source_path: String) -> Result<AudioInfo, String> {
    // source_path is deliberately unvalidated: no peer message routes to this command, and a compromised webview — the only caller — already holds sql:allow-execute and sql:allow-select, so constraining the path grants nothing it cannot already do. A real constraint needs a capability token tying the path to a dialog the user actually opened.
    let source = PathBuf::from(source_path);
    let file_size = file_size_of(&source)?;
    let duration_ms = tauri::async_runtime::spawn_blocking(move || audio_duration_ms(&source))
        .await
        .ok()
        .flatten();

    Ok(AudioInfo {
        file_size,
        duration_ms,
    })
}

fn file_size_of(source: &Path) -> Result<u64, String> {
    let metadata = fs::metadata(source).map_err(|e| format!("Failed to read the file: {e}"))?;
    if !metadata.is_file() {
        return Err(format!("Source is not a file: {}", source.display()));
    }
    Ok(metadata.len())
}

/// The length of the file's default audio track: the sum of its packets' durations, read without decoding. A header's frame count is an estimate for raw AAC, so it is never used.
fn audio_duration_ms(path: &Path) -> Option<u64> {
    let stream = MediaSourceStream::new(Box::new(File::open(path).ok()?), Default::default());
    let mut hint = Hint::new();
    if let Some(extension) = path.extension().and_then(|e| e.to_str()) {
        hint.with_extension(extension);
    }
    let mut format = symphonia::default::get_probe()
        .probe(
            &hint,
            stream,
            FormatOptions::default(),
            MetadataOptions::default(),
        )
        .ok()?;
    let track = format.default_track(TrackType::Audio)?;
    let (track_id, time_base) = (track.id, track.time_base?);
    let mut ticks: u64 = 0;
    while let Ok(Some(packet)) = format.next_packet() {
        if packet.track_id == track_id {
            ticks = ticks.saturating_add(packet.dur.get());
        }
    }
    if ticks == 0 {
        return None;
    }
    let time = time_base.calc_time(Timestamp::from(i64::try_from(ticks).ok()?))?;
    Some((time.as_secs_f64() * 1000.0).round() as u64)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::commands::database_backup::test_dir::TestDir;

    /// A canonical PCM WAV of 8-bit mono samples at 1000 Hz with a 44-byte header.
    fn wav_of(seconds: u32) -> Vec<u8> {
        let sample_rate: u32 = 1000;
        let data_len = sample_rate * seconds;
        let mut bytes = Vec::new();
        bytes.extend_from_slice(b"RIFF");
        bytes.extend_from_slice(&(36 + data_len).to_le_bytes());
        bytes.extend_from_slice(b"WAVEfmt ");
        bytes.extend_from_slice(&16u32.to_le_bytes());
        bytes.extend_from_slice(&1u16.to_le_bytes());
        bytes.extend_from_slice(&1u16.to_le_bytes());
        bytes.extend_from_slice(&sample_rate.to_le_bytes());
        bytes.extend_from_slice(&sample_rate.to_le_bytes());
        bytes.extend_from_slice(&1u16.to_le_bytes());
        bytes.extend_from_slice(&8u16.to_le_bytes());
        bytes.extend_from_slice(b"data");
        bytes.extend_from_slice(&data_len.to_le_bytes());
        bytes.extend(std::iter::repeat_n(128u8, data_len as usize));
        bytes
    }

    #[test]
    fn reads_the_length_of_a_wav_file_in_milliseconds() {
        let dir = TestDir::new("audio-inspect-wav");
        let source = dir.path().join("tone.wav");
        fs::write(&source, wav_of(3)).unwrap();

        assert_eq!(audio_duration_ms(&source), Some(3000));
    }

    #[test]
    fn reads_the_length_of_a_file_whose_extension_names_another_format() {
        let dir = TestDir::new("audio-inspect-misnamed");
        let source = dir.path().join("tone.mp3");
        fs::write(&source, wav_of(2)).unwrap();

        assert_eq!(audio_duration_ms(&source), Some(2000));
    }

    #[test]
    fn gives_no_length_for_a_file_that_is_no_audio_and_for_an_empty_file() {
        let dir = TestDir::new("audio-inspect-broken");
        let text = dir.path().join("broken.mp3");
        fs::write(&text, b"this is plain text, not audio").unwrap();
        let empty = dir.path().join("empty.wav");
        fs::write(&empty, b"").unwrap();

        assert_eq!(audio_duration_ms(&text), None);
        assert_eq!(audio_duration_ms(&empty), None);
    }

    #[test]
    fn gives_the_size_of_the_file() {
        let dir = TestDir::new("audio-inspect-size");
        let source = dir.path().join("tone.wav");
        fs::write(&source, wav_of(1)).unwrap();

        assert_eq!(file_size_of(&source), Ok(1044));
    }

    #[test]
    fn refuses_a_source_that_is_missing_or_a_folder() {
        let dir = TestDir::new("audio-inspect-refused");

        assert!(
            file_size_of(&dir.path().join("nope.wav"))
                .unwrap_err()
                .starts_with("Failed to read the file: ")
        );
        assert_eq!(
            file_size_of(dir.path()),
            Err(format!("Source is not a file: {}", dir.path().display()))
        );
    }
}
