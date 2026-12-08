# FLOE targeted navigation

Read WORK-STATE.md first. This map is an entry-point index, not a feature-completion claim.

| Task | Read first | Read only if needed |
|---|---|---|
| Sidebar headings / hover actions | src/ui/ReferenceGroupHeading.tsx, src/ui/reference-row.css | App.tsx sidebarItems / side-groups wiring |
| Branch/tag/stash rows and menus | src/ui/ReferenceRow.tsx, ReferenceTree.tsx, ReferenceFolder.tsx | App.tsx branchMenu / referenceReplayActions |
| Worktree / submodule / Gitflow navigation | src/WorktreesSidebar.tsx, SubmodulesSidebar.tsx, GitflowSidebar.tsx | corresponding native feature module |
| Launchpad WIP filter / refresh | src/ui/WipControls.tsx, src/ui/wip-controls.css | src/OpenRepositoryWips.tsx, src/WorkspaceWipResults.tsx |
| Icons | src/OriginalIcons.tsx, src/original-icons.json | original capture for the exact state |
| Closing / Escape / modal layers | src/closeSurface.ts, src/modalFocus.ts, src/ui/WorkspaceScreen.tsx | App.tsx useDesktopMenu / closeDetailAction; src-tauri/src/desktop_menu.rs |
| Settings | src/PreferencesScreen.tsx | selected category component only |
| Launchpad | src/Launchpad*.tsx | provider-specific workspace |
| Embedded terminal | src/EmbeddedTerminal.tsx, src/ui/embedded-terminal.css | src-tauri/src/embedded_terminal.rs |
| GitLab | src/GitLabWorkspace.tsx, src/gitlabModel.ts | src-tauri/src/provider_gitlab.rs |
| GitHub thread resolution | src/ProviderDiscussion.tsx, src/providerDiscussionModel.ts | src-tauri/src/provider_write/threads.rs |
| IPC | src/api.ts | src-tauri/src/main.rs, command registration/capabilities |
| Packaging | .github/workflows/developer-test.yml | docs/RELEASE-NOTES.md, src-tauri/tauri.conf.json |

Close behavior: keep native menu accelerators in desktop_menu.rs and surface precedence in closeSurface.ts. File History owns its preview; closing it must clear history and file together. Never expose working-file staging callbacks while history is active. Modal layering/focus lives in shared components, not per-screen patches.

Navigation fixture batch: scripts/navigation/check.js (ten grouped checks, real UI components, terminal IPC stubbed). See its README. Use one run after related changes instead of repeating all UI tool calls. It does not prove native/provider acceptance.

## Cheap edit loop
1. `git status --short`; read the compact checkpoint.
2. Pick one row above. Search exact symbols with `rg -n`; read bounded context.
3. Keep feature callbacks in their owner; use shared presentation components. Do not introduce another inline sidebar heading.
4. Complete the requested batch; inspect its diff; run one relevant static check if code changed.
5. Update WORK-STATE with changes, evidence, remaining work, and build/release distinction. No automatic build, release, full suite, or history audit.

Avoid printing minified original-theme.css, original-icons.json, full App.tsx, all TODO documents, or the entire conversation. Search filenames first; exclude generated output/target/node_modules. Do not reformat unrelated code merely to shorten lines.

## Evidence and remaining sidebar work
- Original capture: design/reference/screenshots/live/033-expanded-sidebar.jpg. It DOES show a gap under expanded LOCAL. Do not label every gap a bug.
- Original capture: live/002-graph-wip.jpg shows collapsed sections. Expanded/collapsed/hover states require separate comparison.
- ReferenceRow still uses a text ellipsis; REMOTE add action still uses text plus. Exact hover icon parity is NOT complete.
- Header structure is shared by App sidebar sections and Gitflow/Worktrees/Submodules. Actions and callbacks remain feature-owned.
- Hover icon changes must use an observed reference for that state, not a guessed replacement. Preserve keyboard focus access and existing menu behavior.
- Historical UI reports describe snapshots, not current acceptance. Do not rewrite old evidence to imply new verification.

Transition focus: `src/focusTransition.ts` waits for mounted/unmasked controls and returns cancellation cleanup. Used by branch-filter navigation and Preferences search. Do not replace it with a single animation frame: that lost native macOS input focus in the Dec 8 reproduction. `src/modalFocus.ts` preserves an already-focused destination and otherwise restores the dialog invoker. `src/RepositoryTabs.tsx` records close clicks even when they did not focus their button.
