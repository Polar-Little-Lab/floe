# FLOE checkpoint — 2026-12-06

## Active request
Only implement in-app terminal, GitLab integration, PR review-thread resolution display. Then push latest main and publish a CI-built release. User explicitly authorized main push/release and wants first-release full functionality notes. No local build or local regression suite; run required CI packaging/signing checks. No unrelated expansion.

## Implemented source batch
- portable-pty + xterm embedded terminal: repo-bound interactive shell, bounded output polling, input, resize, clear/refresh/close, exit cleanup; toolbar/palette and settings information route.
- GitLab.com native adapter + Integrations workspace, reachable from Launchpad service strip. MR/Issue read/list/create/update/state/comments, MR approval/SHA-guarded merge/squash/diffs/discussions and resolution display. Project subgroups supported. Native credentials only; Windows inherits anonymous-only limitation. Self-managed/OAuth/reviewer metadata/inline-comment writes are not claimed.
- GitHub GraphQL reviewThreads read-only status: root comment ID mapping, resolved/unresolved/resolver/outdated, cursor pagination and head/base checks; unknown remains unknown.
- Shared existing controls/Markdown/diff/navigation used. Original GitLab integration reference inspected.
- docs/RELEASE-NOTES.md is complete first-release capability/limitation inventory; developer-test workflow consumes it. docs/SCOPED-IMPLEMENTATION-TODO.md records runtime acceptance not executed.
- npm dependency install and cargo lock resolution only (not builds); prior Cargo.lock reorder retained when adding PTY dependencies. Existing 25 untracked generated permissions preserved, not staged.

## Prior UI and release context
- Prior UI commit 075d88d and earlier local commits are part of latest main being uploaded. Full UI parity is still not asserted.
- Remote last read before this push: 7acca8120cf4a440abc99b79a7513b77dac9a88f. Installed app is still CI-7acca81.
- Existing developer-test workflow signs/notarizes macOS ARM64 and packages Windows x64; publishes after both jobs succeed. Windows unsigned.
- No live GitLab/GitHub mutation, shell runtime test, local typecheck/build/test executed in this batch. CI results must be recorded separately with SHA/run ID.
