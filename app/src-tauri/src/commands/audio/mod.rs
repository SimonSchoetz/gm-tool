// Audio-related commands
mod delete_audio;
mod inspect_audio;
mod save_audio;

// Re-export the command functions
pub use delete_audio::delete_audio;
pub use inspect_audio::inspect_audio;
pub use save_audio::save_audio;

use std::path::{Path, PathBuf};

use crate::commands::app_files::is_valid_file_id;

pub(crate) const VALID_EXTENSIONS: [&str; 6] = ["mp3", "m4a", "aac", "wav", "flac", "ogg"];

/// The folder of the app data directory that holds the stored audio files.
pub(crate) const AUDIO_DIR: &str = "audio";

/// The error that names the id or the extension an audio file name cannot carry. Each command runs it before it resolves the app data directory, so a bad request is refused first.
pub(crate) fn validate_audio_request(id: &str, extension: &str) -> Result<(), String> {
    if !is_valid_file_id(id) {
        return Err(format!("Invalid audio id: {id}"));
    }

    if !VALID_EXTENSIONS.contains(&extension) {
        return Err(format!("Invalid file extension: {extension}"));
    }

    Ok(())
}

/// The path of the stored audio file `<id>.<extension>` under `app_data_dir`, or the error `validate_audio_request` gives.
pub(crate) fn audio_path(
    app_data_dir: &Path,
    id: &str,
    extension: &str,
) -> Result<PathBuf, String> {
    validate_audio_request(id, extension)?;

    Ok(app_data_dir
        .join(AUDIO_DIR)
        .join(format!("{id}.{extension}")))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn builds_the_path_of_an_audio_file_under_the_audio_folder() {
        for extension in VALID_EXTENSIONS {
            assert_eq!(
                audio_path(Path::new("/data"), "abc-1", extension).unwrap(),
                Path::new("/data")
                    .join("audio")
                    .join(format!("abc-1.{extension}")),
            );
        }
    }

    #[test]
    fn names_an_invalid_id_or_extension_instead_of_building_a_path() {
        assert_eq!(
            audio_path(Path::new("/data"), "../x", "mp3").unwrap_err(),
            "Invalid audio id: ../x"
        );
        assert_eq!(
            audio_path(Path::new("/data"), "abc", "png").unwrap_err(),
            "Invalid file extension: png"
        );
        assert_eq!(
            audio_path(Path::new("/data"), "abc", "").unwrap_err(),
            "Invalid file extension: "
        );
    }
}
