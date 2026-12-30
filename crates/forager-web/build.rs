//! With the feature `embed-ui`, writes the list of the files of `dist/` that
//! `src/pages.rs` puts into the program, so that it needs no other file.

use std::path::{Path, PathBuf};

fn main() {
    println!("cargo:rerun-if-changed=build.rs");
    if std::env::var_os("CARGO_FEATURE_EMBED_UI").is_none() {
        return;
    }
    let root = PathBuf::from(std::env::var("CARGO_MANIFEST_DIR").unwrap()).join("../../dist");
    println!("cargo:rerun-if-changed={}", root.display());
    let mut files = Vec::new();
    if root.join("index.html").is_file() {
        list(&root, "", &mut files);
    } else {
        panic!("dist/index.html is missing: run `npm ci && npm run build` first");
    }
    files.sort();
    let mut code = String::from("&[\n");
    for (name, path) in &files {
        code.push_str(&format!(
            "    ({name:?}, include_bytes!({path:?}) as &[u8]),\n"
        ));
    }
    code.push_str("]\n");
    let out = PathBuf::from(std::env::var("OUT_DIR").unwrap()).join("pages.rs");
    std::fs::write(out, code).unwrap();
}

/// Add every file under `folder` to `files`: its name as a page asks for it,
/// and where it is. The prototype pages are for tests, not for the program.
fn list(folder: &Path, prefix: &str, files: &mut Vec<(String, String)>) {
    for entry in std::fs::read_dir(folder).unwrap() {
        let path = entry.unwrap().path().canonicalize().unwrap();
        let name = path.file_name().unwrap().to_str().unwrap();
        if name.starts_with('.') || (prefix.is_empty() && name == "prototype") {
            continue;
        }
        if path.is_dir() {
            list(&path, &format!("{prefix}{name}/"), files);
        } else {
            files.push((
                format!("{prefix}{name}"),
                path.to_str().unwrap().to_string(),
            ));
        }
    }
}
