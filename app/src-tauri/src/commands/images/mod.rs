// Image-related commands
mod check_image_file_exists;
mod delete_image;
mod get_image_url;
mod read_image_bytes;
mod save_image;
mod save_image_bytes;

// Re-export the command functions
pub use check_image_file_exists::check_image_file_exists;
pub use delete_image::delete_image;
pub use get_image_url::get_image_url;
pub use read_image_bytes::read_image_bytes;
pub use save_image::save_image;
pub use save_image_bytes::save_image_bytes;

use std::path::{Path, PathBuf};

use crate::commands::app_files::is_valid_file_id;

pub(crate) const VALID_EXTENSIONS: [&str; 5] = ["jpg", "jpeg", "png", "webp", "gif"];

/// The folder of the app data directory that holds the stored image files.
pub(crate) const IMAGES_DIR: &str = "images";

/// The error that names the id or the extension an image file name cannot carry. Each command runs it before it resolves the app data directory, so a bad request is refused first.
pub(crate) fn validate_image_request(id: &str, extension: &str) -> Result<(), String> {
    if !is_valid_file_id(id) {
        return Err(format!("Invalid image id: {id}"));
    }

    if !VALID_EXTENSIONS.contains(&extension) {
        return Err(format!("Invalid file extension: {extension}"));
    }

    Ok(())
}

/// The path of the stored image file `<id>.<extension>` under `app_data_dir`, or the error `validate_image_request` gives.
pub(crate) fn image_path(
    app_data_dir: &Path,
    id: &str,
    extension: &str,
) -> Result<PathBuf, String> {
    validate_image_request(id, extension)?;

    Ok(app_data_dir
        .join(IMAGES_DIR)
        .join(format!("{id}.{extension}")))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn builds_the_path_of_an_image_under_the_images_folder() {
        for extension in VALID_EXTENSIONS {
            assert_eq!(
                image_path(Path::new("/data"), "abc-1", extension).unwrap(),
                Path::new("/data")
                    .join("images")
                    .join(format!("abc-1.{extension}")),
            );
        }
    }

    #[test]
    fn names_an_invalid_id_or_extension_instead_of_building_a_path() {
        assert_eq!(
            image_path(Path::new("/data"), "../x", "png").unwrap_err(),
            "Invalid image id: ../x"
        );
        assert_eq!(
            image_path(Path::new("/data"), "abc", "exe").unwrap_err(),
            "Invalid file extension: exe"
        );
        assert_eq!(
            image_path(Path::new("/data"), "abc", "").unwrap_err(),
            "Invalid file extension: "
        );
    }
}
