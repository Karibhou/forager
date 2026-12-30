//! The files of the built frontend: inside the program, when it was built
//! with the feature `embed-ui` as the released one is, or in a folder.

use std::borrow::Cow;
use std::ffi::OsString;
use std::path::PathBuf;

/// The files in the program: the name a page asks for, and what is in it.
type Files = &'static [(&'static str, &'static [u8])];

#[cfg(feature = "embed-ui")]
const EMBEDDED: Option<Files> = Some(include!(concat!(env!("OUT_DIR"), "/pages.rs")));
#[cfg(not(feature = "embed-ui"))]
const EMBEDDED: Option<Files> = None;

/// Where the server reads Forager's pages from.
pub enum Pages {
    Folder(PathBuf),
    Embedded(Files),
}

impl From<PathBuf> for Pages {
    fn from(folder: PathBuf) -> Self {
        Pages::Folder(folder)
    }
}

impl Pages {
    /// The pages in `folder` when one is named, else those in the program,
    /// else, in a program built without them, those in `dist` in the current
    /// directory.
    pub fn chosen(folder: Option<OsString>) -> Self {
        match (folder, EMBEDDED) {
            (Some(folder), _) => Pages::Folder(folder.into()),
            (None, Some(files)) => Pages::Embedded(files),
            (None, None) => Pages::Folder("dist".into()),
        }
    }

    /// What is in the file `name`, or None when there is no such file.
    /// `name` has passed `crate::server::file_path`.
    pub async fn read(&self, name: &str) -> Option<Cow<'static, [u8]>> {
        match self {
            Pages::Embedded(files) => files
                .iter()
                .find(|(file, _)| *file == name)
                .map(|(_, bytes)| Cow::Borrowed(*bytes)),
            Pages::Folder(folder) => {
                let full = folder.join(name).canonicalize().ok()?;
                // A link in the directory must not lead out of it.
                if !full.starts_with(folder.canonicalize().ok()?) {
                    return None;
                }
                tokio::fs::read(&full).await.ok().map(Cow::Owned)
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn a_file_in_the_program_is_found_by_its_whole_name_only() {
        let pages = Pages::Embedded(&[
            ("index.html", b"status" as &[u8]),
            ("help/a.html", b"help" as &[u8]),
        ]);
        assert_eq!(
            pages.read("index.html").await.as_deref(),
            Some(&b"status"[..])
        );
        assert_eq!(
            pages.read("help/a.html").await.as_deref(),
            Some(&b"help"[..])
        );
        assert!(pages.read("a.html").await.is_none());
        assert!(pages.read("help").await.is_none());
    }

    #[tokio::test]
    async fn a_link_in_the_folder_does_not_lead_out_of_it() {
        let outside = tempfile::tempdir().unwrap();
        std::fs::write(outside.path().join("secret"), "no").unwrap();
        let folder = tempfile::tempdir().unwrap();
        std::fs::write(folder.path().join("index.html"), "status").unwrap();
        let link = folder.path().join("link");
        std::os::unix::fs::symlink(outside.path().join("secret"), link).unwrap();
        let pages = Pages::from(folder.path().to_path_buf());
        assert_eq!(
            pages.read("index.html").await.as_deref(),
            Some(&b"status"[..])
        );
        assert!(pages.read("link").await.is_none());
    }

    #[test]
    fn a_named_folder_is_used_before_the_pages_in_the_program() {
        let chosen = Pages::chosen(Some("elsewhere".into()));
        assert!(matches!(chosen, Pages::Folder(folder) if folder.ends_with("elsewhere")));
    }
}
