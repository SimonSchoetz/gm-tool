use std::path::PathBuf;
use tauri::Manager;

pub(crate) fn is_valid_file_id(id: &str) -> bool {
    !id.is_empty()
        && id
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_')
}

pub(crate) fn app_data_dir(app_handle: &tauri::AppHandle) -> Result<PathBuf, String> {
    app_handle
        .path()
        .app_data_dir()
        .map_err(|e| format!("Failed to get app data directory: {e}"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn accepts_ids_of_letters_digits_hyphens_and_underscores() {
        for id in ["abc", "A1", "a-b_c", "V1StGXR8_Z5jdHi6B-myT", "0"] {
            assert!(is_valid_file_id(id), "{id} should be valid");
        }
    }

    #[test]
    fn rejects_an_empty_id_and_every_character_that_could_reach_outside_the_folder() {
        for id in [
            "", ".", "..", "a/b", "a\\b", "a b", "a.b", "a\0b", "é", "a:b",
        ] {
            assert!(!is_valid_file_id(id), "{id:?} should be invalid");
        }
    }
}
