use std::fs;
use std::path::{Path, PathBuf};

use super::{AUDIO_DIR, audio_path, validate_audio_request};
use crate::commands::app_files::app_data_dir;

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
    let destination_path = audio_path(app_data_dir, id, extension)?;

    fs::create_dir_all(app_data_dir.join(AUDIO_DIR))
        .map_err(|e| format!("Failed to create audio directory: {e}"))?;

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
