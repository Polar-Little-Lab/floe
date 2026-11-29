use super::*;
use std::io::Write;

fn contents(path: &Path) -> Result<Option<Vec<u8>>> {
    match fs::symlink_metadata(path) {
        Ok(_) => bounded(path, 1024 * 1024).map(Some),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(e) => Err(err(e)),
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Scope { File, Directory, Extension }
fn literal(value: &str) -> String {
    let mut escaped = String::new();
    for ch in value.chars() {
        if matches!(ch, '*' | '?' | '[' | ']' | '\\' | '#' | '!' | ' ') { escaped.push('\\'); }
        escaped.push(ch);
    }
    escaped
}
pub(super) fn pattern(path: &Path, scope: Scope) -> Result<String> {
    let name = path.to_str().ok_or("UNSUPPORTED_PATH")?;
    if name == ".gitignore" || name.chars().any(char::is_control) {return Err("UNSUPPORTED_IGNORE_PATH".into());}
    match scope {
        Scope::File => Ok(format!("/{}", literal(name))),
        Scope::Directory => {
            let parent = path.parent().and_then(Path::to_str).filter(|s|!s.is_empty()).ok_or("IGNORE_REQUIRES_SUBDIRECTORY")?;
            Ok(format!("/{}/",literal(parent)))
        }
        Scope::Extension => {
            let extension = path.extension().and_then(|s|s.to_str()).filter(|s|!s.is_empty()).ok_or("IGNORE_REQUIRES_EXTENSION")?;
            Ok(format!("*.{}",literal(extension)))
        }
    }
}
pub(super) fn execute(session: &mut Session, repo: &Repository, revision: &str, id: &str) -> Result<()> {
    execute_scope(session, repo, revision, id, Scope::File)
}
pub(super) fn execute_scope(session: &mut Session, repo: &Repository, revision: &str, id: &str, scope: Scope) -> Result<()> {
    session.fresh(revision)?;
    let path = session.files.get(id).ok_or("INVALID_FILE_ID")?.clone();
    let name = path.to_str().ok_or("UNSUPPORTED_PATH")?;
    if name == ".gitignore" || name.chars().any(char::is_control) {
        return Err("UNSUPPORTED_IGNORE_PATH".into());
    }
    rel(&session.root, &path)?;
    if !repo.status_file(&path).map_err(err)?.is_wt_new() || repo.index().map_err(err)?.get_path(&path, 0).is_some() {
        return Err("IGNORE_REQUIRES_UNTRACKED_FILE".into());
    }
    let destination = rel(&session.root, Path::new(".gitignore"))?;
    let before = contents(&destination)?;
    let mut output = before.clone().unwrap_or_default();
    if output.contains(&0) { return Err("INVALID_GITIGNORE".into()); }
    let pattern = pattern(&path, scope)?;
    if !output.is_empty() && !output.ends_with(b"\n") { output.push(b'\n'); }
    output.extend_from_slice(pattern.as_bytes()); output.push(b'\n');
    if output.len() > 1024 * 1024 { return Err("GITIGNORE_LIMIT".into()); }
    // Revalidate before creating the publication file, which would otherwise
    // appear in our own untracked snapshot. Keep it on the destination volume:
    // linked worktree metadata may live on a different filesystem.
    session.fresh(revision)?;
    if contents(&destination)? != before { return Err("STALE_GITIGNORE".into()); }
    let mut temporary = tempfile::Builder::new()
        .prefix(".floe-ignore-")
        .tempfile_in(&session.root).map_err(err)?;
    if before.is_some() {
        temporary.as_file().set_permissions(fs::metadata(&destination).map_err(err)?.permissions()).map_err(err)?;
    }
    temporary.write_all(&output).map_err(err)?;
    temporary.as_file().sync_all().map_err(err)?;
    if contents(&destination)? != before { return Err("STALE_GITIGNORE".into()); }
    if before.is_none() { temporary.persist_noclobber(&destination).map_err(err)?; }
    else { temporary.persist(&destination).map_err(err)?; }
    checkout::sync_dir(&session.root)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn scoped_ignore_matches_git_without_removing_working_files() {
        for scope in [Scope::Directory,Scope::Extension] {
            let d=fixture();fs::create_dir_all(d.path().join("nested")).unwrap();
            let paths=["nested/selected.log","nested/other.txt","elsewhere.log","keep.txt"];
            for path in paths {fs::write(d.path().join(path),b"retained bytes\n").unwrap();}
            let before=fs::read(d.path().join(".git/index")).unwrap();
            let mut session=Session::new(d.path().into()).unwrap();let snap=session.snapshot().unwrap();
            session.mutate(&snap.revision,Action::IgnoreMatching{file_id:file_id("nested/selected.log"),scope}).unwrap();
            assert!(ignored(d.path(),"nested/selected.log"));
            assert_eq!(ignored(d.path(),"nested/other.txt"),matches!(scope,Scope::Directory));
            assert_eq!(ignored(d.path(),"elsewhere.log"),matches!(scope,Scope::Extension));
            assert!(!ignored(d.path(),"keep.txt"));
            assert_eq!(fs::read(d.path().join(".git/index")).unwrap(),before);
            for path in paths {assert_eq!(fs::read(d.path().join(path)).unwrap(),b"retained bytes\n");}
        }
    }
    #[test]
    fn scope_rejects_root_directory_and_missing_extension() {
        assert!(pattern(Path::new("file.txt"),Scope::Directory).is_err());
        for name in ["README",".env","file."] {assert!(pattern(Path::new(name),Scope::Extension).is_err());}
        assert_eq!(pattern(Path::new("nested/file.tar.gz"),Scope::Extension).unwrap(),"*.gz");
        assert_eq!(pattern(Path::new("a[b]/file.txt"),Scope::Directory).unwrap(),"/a\\[b\\]/");
    }
    fn fixture() -> tempfile::TempDir {
        let d=tempfile::tempdir().unwrap(); let repo=Repository::init(d.path()).unwrap();
        fs::write(d.path().join("tracked"),b"tracked bytes\n").unwrap();
        let mut index=repo.index().unwrap(); index.add_path(Path::new("tracked")).unwrap(); index.write().unwrap();
        let tree=repo.find_tree(index.write_tree().unwrap()).unwrap();
        let sig=git2::Signature::now("Fixture","fixture@example.invalid").unwrap();
        repo.commit(Some("HEAD"),&sig,&sig,"base",&tree,&[]).unwrap(); d
    }
    fn ignored(root:&Path,name:&str)->bool {
        let result=std::process::Command::new("git").arg("--no-optional-locks").arg("-C").arg(root)
            .args(["check-ignore","--no-index","--",name]).env("GIT_CONFIG_NOSYSTEM","1").env("GIT_CONFIG_GLOBAL","/dev/null").output().unwrap();
        assert!(matches!(result.status.code(),Some(0|1)),"{result:?}"); result.status.success()
    }
    #[cfg(unix)]
    #[test]
    fn literal_special_paths_match_only_selected_file_using_git_oracle() {
        for (name,decoy) in [("star*.tmp","starX.tmp"),("query?.tmp","queryX.tmp"),("set[1].tmp","set1.tmp"),("#hash.tmp","hash.tmp"),("!bang.tmp","bang.tmp"),("space end ","space end"),("back\\slash.tmp","backslash.tmp"),("한글 파일.txt","한글파일.txt"),("nested/a*.txt","nested/ab.txt")] {
            let d=fixture(); fs::create_dir_all(d.path().join("nested")).unwrap();
            for path in [name,decoy] {fs::write(d.path().join(path),b"keep on disk\n").unwrap();}
            fs::write(d.path().join(".gitignore"),b"# existing bytes without newline").unwrap();
            let index=fs::read(d.path().join(".git/index")).unwrap();
            let mut session=Session::new(d.path().into()).unwrap();let state=session.snapshot();
            if name.contains('\\') {
                // Cross-platform path policy deliberately refuses literal backslashes.
                assert!(state.unwrap_err().contains("INVALID_PATH"));
                assert_eq!(fs::read(d.path().join(".gitignore")).unwrap(),b"# existing bytes without newline");
                assert_eq!(fs::read(d.path().join(".git/index")).unwrap(),index);
                for path in [name,decoy] {assert_eq!(fs::read(d.path().join(path)).unwrap(),b"keep on disk\n");}
                continue;
            }
            let state=state.unwrap();
            session.mutate(&state.revision,Action::IgnoreFile{file_id:file_id(name)}).unwrap();
            assert!(ignored(d.path(),name),"selected: {name}");assert!(!ignored(d.path(),decoy),"unrelated: {decoy}");
            assert!(fs::read(d.path().join(".gitignore")).unwrap().starts_with(b"# existing bytes without newline\n/"));
            assert_eq!(fs::read(d.path().join(".git/index")).unwrap(),index);
            for path in [name,decoy] {assert_eq!(fs::read(d.path().join(path)).unwrap(),b"keep on disk\n");}
        }
    }
    #[test]
    fn stale_ignore_preserves_external_rule_then_explicit_retry_appends() {
        let d=fixture();fs::write(d.path().join("selected.tmp"),b"selected bytes").unwrap();
        fs::write(d.path().join(".gitignore"),b"# initial\n").unwrap();
        let mut session=Session::new(d.path().into()).unwrap();let reviewed=session.snapshot().unwrap();
        let external=b"# external edit\n/another.tmp\n";fs::write(d.path().join(".gitignore"),external).unwrap();
        let index=fs::read(d.path().join(".git/index")).unwrap();
        assert!(session.mutate(&reviewed.revision,Action::IgnoreFile{file_id:file_id("selected.tmp")}).unwrap_err().starts_with("STALE_STATE"));
        assert_eq!(fs::read(d.path().join(".gitignore")).unwrap(),external);
        let fresh=session.snapshot().unwrap();session.mutate(&fresh.revision,Action::IgnoreFile{file_id:file_id("selected.tmp")}).unwrap();
        assert_eq!(fs::read(d.path().join(".gitignore")).unwrap(),[external.as_slice(),b"/selected.tmp\n"].concat());
        assert!(ignored(d.path(),"selected.tmp"));assert!(ignored(d.path(),"another.tmp"));
        assert_eq!(fs::read(d.path().join("selected.tmp")).unwrap(),b"selected bytes");assert_eq!(fs::read(d.path().join(".git/index")).unwrap(),index);
    }
    #[test]
    fn invalid_ignore_contents_and_tracked_file_are_refused_without_changes() {
        for binary in [false,true] {
            let d=fixture();fs::write(d.path().join("tracked"),b"later tracked edit").unwrap();
            fs::write(d.path().join("selected.tmp"),b"selected bytes").unwrap();
            let contents=if binary {b"bad\0rule\n".as_slice()}else{b"# preserve\n".as_slice()};fs::write(d.path().join(".gitignore"),contents).unwrap();
            let index=fs::read(d.path().join(".git/index")).unwrap();
            let mut session=Session::new(d.path().into()).unwrap();let state=session.snapshot().unwrap();
            let name=if binary {"selected.tmp"}else{"tracked"};
            assert!(session.mutate(&state.revision,Action::IgnoreFile{file_id:file_id(name)}).is_err());
            assert_eq!(fs::read(d.path().join(".gitignore")).unwrap(),contents);assert_eq!(fs::read(d.path().join(".git/index")).unwrap(),index);
            assert_eq!(fs::read(d.path().join("tracked")).unwrap(),b"later tracked edit");assert_eq!(fs::read(d.path().join("selected.tmp")).unwrap(),b"selected bytes");
            let state=session.snapshot().unwrap();assert!(session.mutate(&state.revision,Action::IgnoreFile{file_id:file_id(".gitignore")}).is_err());
            assert_eq!(fs::read(d.path().join(".gitignore")).unwrap(),contents);
        }
    }
}

