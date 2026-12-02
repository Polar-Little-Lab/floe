//! Bounded config preflight, before any parser can follow external includes.
use super::*;

pub(super) fn preflight(bytes: &[u8]) -> Result<()> {
    if bytes.len() > 65536 {
        return Err("CONFIG_LIMIT".into());
    }
    let text = std::str::from_utf8(bytes).map_err(|_| "INVALID_REMOTE_CONFIG")?;
    // libgit2 accepts multiple headers on one line and legacy dotted sections.
    // Scan every opening bracket, including continuation lines, before opening a
    // private copy. Header-shaped values/comments are conservatively refused;
    // ordinary values containing these words remain supported. No path is read.
    for tail in text.split('[').skip(1) {
        let section: String = tail
            .chars()
            .take_while(|c| c.is_ascii_alphanumeric() || *c == '-')
            .collect::<String>()
            .to_ascii_lowercase();
        if matches!(section.as_str(), "include" | "includeif" | "extensions") {
            return Err("UNSUPPORTED_CONFIG".into());
        }
    }
    Ok(())
}

pub(super) fn requires_read_only(entries: &[(String, String)]) -> bool {
    entries.iter().any(|(key, _)| {
        matches!(
            key.as_str(),
            "core.autocrlf"
                | "core.eol"
                | "core.hookspath"
                | "commit.gpgsign"
                | "tag.gpgsign"
                | "tag.forcesignannotated"
                | "user.signingkey"
        ) || key.starts_with("filter.")
            || key.starts_with("gpg.")
    })
}

/// Branch reference management preserves existing commit objects; it never creates an unsigned commit.
pub(super) fn branch_reference_action(action:&Action)->bool {
    matches!(action,Action::CreateBranch{..}|Action::CreateBranchAt{..}|Action::CreateRecoveryBranch{..}|Action::RenameBranch{..}|Action::DeleteBranch{..})
}

/// Preparation stores only a merge draft; fast-forward reuses existing objects.
pub(super) fn merge_preparation_action(action:&Action)->bool {
    matches!(action,Action::StartMerge{..}|Action::ResolveMerge{..}|Action::AbortMerge|Action::FastForwardMerge{..}|Action::StageExternalResolution{..}|Action::AbortExternalMerge)
}

/// Index-only actions neither create commits nor bypass a signature requirement.
pub(super) fn staging_action(action:&Action)->bool {
    matches!(action, Action::UntrackFile{..}|Action::Stage{..}|Action::StageAll|Action::StageFiles{..}
        |Action::Unstage{..}|Action::UnstageAll|Action::UnstageFiles{..}
        |Action::StageHunk{..}|Action::StageLines{..})
}

// Explicit verified OpenPGP writes and index-only preparation may use signing settings.
// Executable overrides, unsupported formats and short/ambiguous key selectors stay blocked.
pub(super) fn signed_requires_read_only(entries: &[(String, String)]) -> bool {
    entries.iter().any(|(key,value)| match key.as_str() {
        "commit.gpgsign" | "tag.gpgsign" | "tag.forcesignannotated" =>
            !matches!(value.to_ascii_lowercase().as_str(), "true"|"false"|"yes"|"no"|"on"|"off"|"1"|"0"|""),
        "gpg.format" => value != "openpgp",
        "user.signingkey" => !matches!(value.len(),40|64)||!value.bytes().all(|b| b.is_ascii_hexdigit()),
        _ => requires_read_only(&[(key.clone(),value.clone())]),
    })
}
pub(super) fn require_selected_signing_key(entries:&[(String,String)], fingerprint:&str)->Result<()> {
    for (key,value) in entries {
        if key=="user.signingkey" && !value.eq_ignore_ascii_case(fingerprint) {
            return Err("SIGNING_KEY_MISMATCH: repository user.signingkey differs from the selected full fingerprint".into());
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn config_policy_rejects_indirection_before_parse() {
        for text in [
            "[include]\npath=/outside",
            "\u{feff}[InClUdE] path=/outside",
            "[core][include]path=/outside",
            "[includeIf \"gitdir:/tmp/\"]\npath=/outside",
            "[include.path]\nx=y",
            "[extensions]\nworktreeConfig=true",
        ] {
            assert!(preflight(text.as_bytes()).is_err(), "{text}");
        }
    }
    #[test]
    fn config_policy_values_are_not_keys() {
        let text = b"# include worktree extensions sign filter\n[remote \"design-filter\"]\nurl=https://example.invalid/include/worktree/extensions.git\n[branch \"sign\"]\nremote=design-filter\nmerge=refs/heads/filter\n";
        let entries = remote_remove::entries(text).unwrap();
        assert!(!requires_read_only(&entries));
        for text in ["[core]\nworktree=/outside", "[core]\nworktree = /tmp"] {
            assert!(remote_remove::entries(text.as_bytes()).is_err());
        }
        for key in [
            "core.autocrlf",
            "core.hookspath",
            "commit.gpgsign",
            "filter.example.clean",
            "gpg.ssh.program",
        ] {
            assert!(requires_read_only(&[(key.into(), "false".into())]));
        }
    }
}
