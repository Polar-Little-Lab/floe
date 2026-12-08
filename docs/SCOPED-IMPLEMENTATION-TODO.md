# Terminal · GitLab · review resolution — deferred runtime checks

Scope requested 2026-12-06: only these three features, then main push and CI release. No local builds or regression suites executed. CI packaging provides compilation/package evidence, not live-account acceptance.

## In-app terminal
- PTY shell opens in selected repository; input, Ctrl-C, arrow keys, Unicode/IME, multiline paste and interactive tools on macOS/Windows.
- Resize, scrollback, EOF/exit, huge-output truncation, rapid close during startup, restart/open another repository, app quit and process cleanup.
- Terminal keyboard shortcuts do not trigger repository actions; shell commands followed by Refresh repository update graph/files.
- Terminal commands are normal local shell commands, not FLOE journaled Git operations. Current implementation has one visible session and closes it on unmount; no session persistence across app restart.

## GitLab.com
- Settings → Integrations → GitLab and Launchpad provider entry; nested group/project scope, public read, native-token private access, cancellation and access failures.
- MR/Issue list pagination, detail, create/update/close/reopen, comments; MR changed files, discussion resolved/unresolved display, approve and SHA-guarded merge/squash.
- Dirty forms protect navigation; failed/cancelled writes retain drafts; uncertain outcomes require manual refresh, no automatic retry.
- Changed SHA/updated_at preflight, branch permissions/approval policies, read-only tokens, rate limit, oversized/invalid responses, native prompt busy interleaving.
- GitLab.com only; self-managed OAuth/account discovery, reviewer/label editing, inline diff comment creation and resolve/unresolve mutations are not included. Current native credential entry is macOS-only; Windows offers anonymous public reads, not authenticated writes.
- Updated-at preflight reduces stale edits but is not an atomic server-side conditional update; merge/approve use the server SHA field.

## GitHub thread resolution
- Reviews/comments and status are separate reads; GraphQL status maps exact root comment database ID, never path/line heuristics.
- Resolved/unresolved, resolver, outdated status; absent/partial pages remain unknown; cursor pagination, cancellation/auth/rate-limit, changed head/base and deleted roots.
- Read-only display requested; resolve/unresolve writes deliberately not added.

## API references
- https://docs.github.com/en/graphql/reference/pulls
- https://docs.gitlab.com/api/merge_requests/
- https://docs.gitlab.com/api/issues/
- https://docs.gitlab.com/api/discussions/
- https://docs.rs/portable-pty/0.9.0/portable_pty/
- https://github.com/xtermjs/xterm.js

## 2026-12-08 terminal close responsiveness
Input writes now release the global session-registry mutex before locking the per-session writer. Native targeted test `embedded_terminal::tests::blocked_input_does_not_block_session_close` passed on macOS: a deliberately blocked writer leaves registry access available and close reaches the test child before input is released. No shell/startup file runs in that test. Windows runtime and real child-process-tree cleanup remain unverified.

Native close now retains the session and reports TERMINAL_CLOSE_FAILED if child status/termination fails. Injected first-kill failure followed by successful retry passed on macOS alongside blocked-input close (2 tests). Process-tree termination and Windows runtime remain TODO.

### Dec 8 navigation follow-up
- [x] Preferences search: select result, close search area, focus mounted destination; cancel deferred focus when leaving. Browser Enter → Editor font size checked without saving settings.
- [x] Native branch-filter readiness: direct shortcut and dirty preferences → Discard both accept typing in build 6.
- [x] Native Preferences-search destination focus (build 7) and surviving-tab X close focus (index-DQwr4124.js, Dec 8).
