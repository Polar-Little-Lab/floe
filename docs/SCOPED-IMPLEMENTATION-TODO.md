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
