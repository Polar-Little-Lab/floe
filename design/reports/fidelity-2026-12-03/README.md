# FLOE screen-matching evidence — 2026-12-03

Captured during the 00:19–03:19 KST UI session. These are development previews, not screenshots of the installed/native release. Some show unavailable native operations; fixture screenshots use synthetic repositories and callbacks. See index.json for each image's evidence type. No provider writes or personal-repository mutations were used.

Screens were compared against the checked-in originals under design/reference/screenshots. Implementation and per-batch checks are recorded in docs/LAUNCHPAD-TODO.md and docs/PREFERENCES-DRAFTS-TODO.md. Captures show the state at that batch, not a promise of complete visual or functional parity.

Highlights: Preferences/integrations/Profiles; Launchpad and Repository Management; working/commit/file panels; branch/tag/remote/Stash/tab menus; comparison/replay/conflict workspaces; Gitflow/worktrees/submodules; provider creation, metadata, merge and comment surfaces. Existing backend callbacks are reused.

Final graph preview: `final-graph.png`. The index contains 52 captures: 24 actual Vite app previews and 28 synthetic component fixtures. None is native acceptance. The installed app/release was not replaced in this session.

These files are developer evidence only. They are outside Vite public/src inputs and Tauri frontendDist; no bundle.resources entry includes design/. Do not move them into runtime assets or release archives.

- `graph-references.png`: synthetic reference overflow fixture; one badge plus count and full-name menu, no native operation.

- `workspace-editor.png`: synthetic existing workspace edit form; shared color picker, compact edit layout.

- `provider-comments.png`: synthetic comment cards and connected edit menu; no provider write.

- `repository-management.png`: actual top-folder → management navigation. `repository-list.png`: synthetic populated rows, existing close callback only.

- `commit-files.png`: synthetic revision file list with status totals; existing selection callback.
