use super::{audio_path, validate_audio_request};
use crate::commands::app_files::app_data_dir;

/// Gets the path of a stored audio file, which the frontend passes through convertFileSrc to get the URL a media element can load.
///
/// # Arguments
/// * `app_handle` - Tauri app handle for accessing app directories
/// * `id` - Unique identifier for the audio track
/// * `extension` - File extension (mp3, m4a, aac, wav, flac, ogg)
///
/// # Returns
/// * `Ok(String)` with the file's path, whether or not the file exists
/// * `Err(String)` for an invalid id or extension
#[tauri::command]
pub async fn get_audio_url(
    app_handle: tauri::AppHandle,
    id: String,
    extension: String,
) -> Result<String, String> {
    validate_audio_request(&id, &extension)?;
    let path = audio_path(&app_data_dir(&app_handle)?, &id, &extension)?;
    Ok(path.to_string_lossy().to_string())
}
