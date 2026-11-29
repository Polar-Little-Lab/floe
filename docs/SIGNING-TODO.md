# Commit and tag signing implementation

2026-11-29 — source only, unverified.

- Added an unexposed GPG signing primitive: explicit absolute executable and full fingerprint, private temporary payload, argument-based invocation without shell, bounded output/deadline/cancellation, detached SHA-256 armor, then verification with a matching VALIDSIG fingerprint before returning. No automatic tool installation, key generation, passphrase IPC or repository-config execution.
- Added an optional signer path to the existing commit/amend writer. Uses libgit2's unsigned commit buffer and commit_signed, then existing journal/ref publication. Ordinary unsigned calls retain their wrapper. Rechecks repository state after signing and preserves original author on amend.
- GPG command/config references inspected: https://www.gnupg.org/documentation/manuals/gnupg/GPG-Commands.html and https://www.gnupg.org/documentation/manuals/gnupg/GPG-Configuration-Options.html. libgit2 Rust API inspected from installed crate source.
- Not exposed in IPC or UI. Remaining: native executable selection/identity pinning, preferences, key discovery, approval and cancellation lifecycle, policy for configured signing, commit command integration, signed annotated tags, verification display, merge/rebase signing policy.
- Tests/builds/GPG execution not run. TODO: missing executable/key, fingerprint mismatch/subkey, pinentry cancel, timeout/output flood, process failure, malformed armor/status, signer cancellation, stale index/HEAD, amend/root/detached commits, journal recovery, macOS/Windows and GPG distribution behavior.
