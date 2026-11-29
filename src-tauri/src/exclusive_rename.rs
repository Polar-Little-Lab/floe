//! Same-volume directory/file move that never replaces an existing destination.
use std::path::Path;
pub(crate) fn rename(source: &Path, target: &Path) -> Result<(), String> {
    #[cfg(target_os = "macos")]
    {
        use std::{ffi::CString, os::unix::ffi::OsStrExt};
        unsafe extern "C" {
            fn renamex_np(
                from: *const std::ffi::c_char,
                to: *const std::ffi::c_char,
                flags: u32,
            ) -> i32;
        }
        let source = CString::new(source.as_os_str().as_bytes()).map_err(|e| e.to_string())?;
        let target = CString::new(target.as_os_str().as_bytes()).map_err(|e| e.to_string())?;
        if unsafe { renamex_np(source.as_ptr(), target.as_ptr(), 0x4) } != 0 {
            return Err("EXCLUSIVE_RENAME_REFUSED".into());
        }
    }
    #[cfg(windows)]
    {
        use std::os::windows::ffi::OsStrExt;
        let source = source
            .as_os_str()
            .encode_wide()
            .chain(Some(0))
            .collect::<Vec<_>>();
        let target = target
            .as_os_str()
            .encode_wide()
            .chain(Some(0))
            .collect::<Vec<_>>();
        if unsafe {
            windows_sys::Win32::Storage::FileSystem::MoveFileExW(
                source.as_ptr(),
                target.as_ptr(),
                0,
            )
        } == 0
        {
            return Err("EXCLUSIVE_RENAME_REFUSED".into());
        }
    }
    #[cfg(not(any(target_os = "macos", windows)))]
    {
        let _ = (source, target);
        return Err("EXCLUSIVE_RENAME_PLATFORM_UNSUPPORTED".into());
    }
    #[allow(unreachable_code)]
    Ok(())
}

#[cfg(all(test, any(target_os = "macos", windows)))]
mod tests {
    use super::*;
    use std::fs;
    #[test]
    fn moves_directory_only_when_destination_is_absent() {
        let temp=tempfile::tempdir().unwrap();let source=temp.path().join("source");let target=temp.path().join("target");
        fs::create_dir(&source).unwrap();fs::write(source.join("file"),b"preserve").unwrap();
        rename(&source,&target).unwrap();assert!(!source.exists());assert_eq!(fs::read(target.join("file")).unwrap(),b"preserve");
    }
    #[test]
    fn refuses_even_an_empty_recreated_directory_and_preserves_source() {
        let temp=tempfile::tempdir().unwrap();let source=temp.path().join("backup");let target=temp.path().join("original");
        fs::create_dir(&source).unwrap();fs::write(source.join("file"),b"backup").unwrap();fs::create_dir(&target).unwrap();
        assert!(rename(&source,&target).is_err());assert_eq!(fs::read(source.join("file")).unwrap(),b"backup");assert!(target.is_dir());
        fs::write(target.join("foreign"),b"new work").unwrap();assert!(rename(&source,&target).is_err());
        assert_eq!(fs::read(target.join("foreign")).unwrap(),b"new work");
    }
}
