use std::fs;
use std::path::Path;

use super::{audio_path, validate_audio_request};
use crate::commands::app_files::app_data_dir;

#[tauri::command]
pub async fn delete_audio(
    app_handle: tauri::AppHandle,
    id: String,
    extension: String,
) -> Result<(), String> {
    validate_audio_request(&id, &extension)?;
    delete_in(&app_data_dir(&app_handle)?, &id, &extension)
}

fn delete_in(app_data_dir: &Path, id: &str, extension: &str) -> Result<(), String> {
    let path = audio_path(app_data_dir, id, extension)?;

    match fs::remove_file(&path) {
        Ok(()) => Ok(()),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(()),
        Err(e) => Err(format!("Failed to delete file: {e}")),
    }
}

#[cfg(test)]
mod tests {
    use super::super::AUDIO_DIR;
    use super::*;
    use crate::commands::database_backup::test_dir::TestDir;

    #[test]
    fn removes_the_stored_file_and_leaves_the_others() {
        let dir = TestDir::new("audio-delete");
        let audio = dir.path().join(AUDIO_DIR);
        fs::create_dir(&audio).unwrap();
        fs::write(audio.join("abc.mp3"), b"x").unwrap();
        fs::write(audio.join("abd.mp3"), b"y").unwrap();

        assert_eq!(delete_in(dir.path(), "abc", "mp3"), Ok(()));

        assert!(!audio.join("abc.mp3").exists());
        assert!(audio.join("abd.mp3").exists());
    }

    #[test]
    fn succeeds_when_the_file_is_already_gone() {
        let dir = TestDir::new("audio-delete-gone");

        assert_eq!(delete_in(dir.path(), "abc", "mp3"), Ok(()));
    }

    #[test]
    fn fails_when_the_file_cannot_be_removed_for_a_reason_other_than_being_absent() {
        let dir = TestDir::new("audio-delete-unremovable");
        fs::create_dir_all(dir.path().join(AUDIO_DIR).join("abc.mp3")).unwrap();

        assert!(
            delete_in(dir.path(), "abc", "mp3")
                .unwrap_err()
                .starts_with("Failed to delete file: ")
        );
    }

    #[test]
    fn rejects_an_invalid_id_or_extension_and_deletes_nothing() {
        let dir = TestDir::new("audio-delete-invalid");
        fs::write(dir.path().join("x.mp3"), b"x").unwrap();
        let audio = dir.path().join(AUDIO_DIR);
        fs::create_dir(&audio).unwrap();
        fs::write(audio.join("abc.exe"), b"x").unwrap();

        assert_eq!(
            delete_in(dir.path(), "../x", "mp3"),
            Err("Invalid audio id: ../x".to_string())
        );
        assert_eq!(
            delete_in(dir.path(), "abc", "exe"),
            Err("Invalid file extension: exe".to_string())
        );
        assert!(dir.path().join("x.mp3").exists());
        assert!(audio.join("abc.exe").exists());
    }
}
