use std::fs;
use std::path::{Path, PathBuf};

use super::{AUDIO_DIR, audio_path, validate_audio_request};
use crate::commands::app_files::app_data_dir;

/// Copies an audio file from the source path into the app's data directory. A failed copy leaves its partial destination for the unfinished-file record to settle.
///
/// # Arguments
/// * `app_handle` - Tauri app handle for accessing app directories
/// * `source_path` - Path to the source audio file
/// * `id` - Unique identifier for the audio track (nanoid)
/// * `extension` - File extension (mp3, m4a, aac, wav, flac, ogg)
///
/// # Returns
/// * `Ok(())` on success
/// * `Err(String)` with error message on failure
#[tauri::command]
pub async fn save_audio(
    app_handle: tauri::AppHandle,
    source_path: String,
    id: String,
    extension: String,
) -> Result<(), String> {
    validate_audio_request(&id, &extension)?;
    save_in(&app_data_dir(&app_handle)?, &source_path, &id, &extension)
}

fn save_in(
    app_data_dir: &Path,
    source_path: &str,
    id: &str,
    extension: &str,
) -> Result<(), String> {
    // Validates the id and the extension before anything is created
    let destination_path = audio_path(app_data_dir, id, extension)?;

    fs::create_dir_all(app_data_dir.join(AUDIO_DIR))
        .map_err(|e| format!("Failed to create audio directory: {e}"))?;

    // source_path is deliberately unvalidated: no peer message routes to this command, and a compromised webview — the only caller — already holds sql:allow-execute and sql:allow-select, so constraining the path grants nothing it cannot already do. A real constraint needs a capability token tying the path to a dialog the user actually opened.
    let source = PathBuf::from(source_path);
    if !source.exists() {
        return Err(format!("Source file does not exist: {source_path}"));
    }

    fs::copy(&source, &destination_path).map_err(|e| format!("Failed to copy file: {e}"))?;

    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::commands::database_backup::test_dir::TestDir;

    #[test]
    fn copies_the_file_into_the_audio_folder_and_leaves_the_source() {
        let dir = TestDir::new("audio-save");
        let source = dir.path().join("picked.mp3");
        fs::write(&source, [1u8, 2, 3, 4, 5, 6, 7]).unwrap();

        let saved = save_in(dir.path(), source.to_str().unwrap(), "abc", "mp3");

        assert_eq!(saved, Ok(()));
        assert_eq!(
            fs::read(dir.path().join(AUDIO_DIR).join("abc.mp3")).unwrap(),
            vec![1u8, 2, 3, 4, 5, 6, 7]
        );
        assert!(source.exists());
    }

    #[test]
    fn names_a_source_file_that_does_not_exist() {
        let dir = TestDir::new("audio-save-missing");
        let source = dir.path().join("nope.mp3");

        assert_eq!(
            save_in(dir.path(), source.to_str().unwrap(), "abc", "mp3"),
            Err(format!(
                "Source file does not exist: {}",
                source.to_str().unwrap()
            ))
        );
    }

    #[test]
    fn rejects_an_invalid_id_or_extension_before_creating_the_audio_folder() {
        let dir = TestDir::new("audio-save-invalid");
        let source = dir.path().join("picked.mp3");
        fs::write(&source, b"x").unwrap();
        let source = source.to_str().unwrap();

        assert_eq!(
            save_in(dir.path(), source, "../abc", "mp3"),
            Err("Invalid audio id: ../abc".to_string())
        );
        assert_eq!(
            save_in(dir.path(), source, "abc", "exe"),
            Err("Invalid file extension: exe".to_string())
        );
        assert!(!dir.path().join(AUDIO_DIR).exists());
    }
}
