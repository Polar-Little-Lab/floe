# FLOE checkpoint — 2026-12-08

## Release request — 2026-12-08
User authorized publishing latest source and removing older releases. Full product feature notes and concrete remaining implementation/runtime checks are in RELEASE-NOTES.md. CI packages must pass exact-source desktop checks before public publication; old releases will be removed only after new assets are ready. No new local build.

## Current result
User resumed work to fix remaining interaction issues. **Native tab-X focus restoration now passes.**
- Diagnosis in the native app recorded BODY focus after close and an animation-frame callback that never executed. Temporary accessibility diagnostics were removed.
- RepositoryTabs now uses shared focusWhenAvailable DOM-readiness logic, no animation-frame dependency. Explicit tabindex and guarded aria-disabled controls preserve the keyboard focus chain during IPC.
- Native acceptance: opened the isolated empty repository, clicked its X, then pressed Shift+F10 without any intervening focus action. The surviving floe-navigation tab's context menu appeared. Menu dismissed; latest app remains running.
- Four component scenarios pass: normal close, programmatic activation from another input, preservation of deliberately moved input focus, and restoration with animation frames suspended.
- Disabled Stage/Unstage borders are now gray, completing the light-theme state distinction.

## Follow-up menu cleanup (source only)
- Removed the remaining unimplemented repository-wide LFS Prune toolbar entry.
- ToolbarAction now requires an onSelect callback at compile time; menu keys ignore IME composition.
- Removed hidden SSH/AI/Experimental placeholder declarations from Preferences; connected categories retained.
- Hosting service strip now contains only connected GitHub/GitLab navigation actions and no longer falsely marks GitHub as a pressed/selected provider.
- TypeScript and whitespace checks passed. This follow-up is not rebuilt or released; the running native build remains the verified tab-focus build below.

## Follow-up focus consistency (source only)
Removed animation-frame dependencies from workspace-close opener restoration, Preferences Keep editing, saved-view close/save/remove restoration, and Markdown formatting selection. Markdown selection now follows the controlled-value React commit; saved-view focus waits for busy/disabled/inert state to clear via focusWhenAvailable. TypeScript passed. Native runtime acceptance for these additional flows remains TODO; no new app build or broad regression was run.

## Editor/save-view focused evidence
check-editors.js passed four in-memory browser flows with animation frames suspended: Markdown bold keeps selection/focus; view save returns to opener; view removal returns to surviving Save a View button; save failure retains typed name and Cancel restores focus. Fixed removal fallback when the original Manage button disappears. Source-only; no native build/provider writes. TypeScript passed.

## Graph/file navigation consistency (source only)
Removed remaining application requestAnimationFrame calls: graph keyboard navigation uses cancellable DOM-ready focus scoped to repository/selected commit; terminal focuses existing mounted input immediately and retains its startup/reveal focus behavior; commit-files return uses a guarded microtask; file Go to Line waits for the Code view commit with useLayoutEffect and ignores IME Enter. TypeScript and whitespace checks passed. Runtime TODO: virtualized graph arrow navigation, preview → Go to Line, terminal repeated toolbar activation, return from nested commit files. No local build or full regression run for this batch.

## GitLab failure recovery (source only, final 10-minute continuation)
- Validate item metadata, discussions and changed files before rendering. Malformed pages report an error and retain existing rows/pagination; deleted authors remain supported.
- Write handlers enforce uncertain-write lock and busy/disabled state, not just button styling. MR creation also rejects blank/equal trimmed branches at submit.
- TypeScript passed; four response-boundary unit tests passed. Three in-memory browser flows passed: discussion error/retry, changed-files error/retry, and uncertain comment write retaining draft while preventing repeat. No external provider calls.
- Developer-only fixture: scripts/navigation/gitlab.html, gitlab.tsx, check-gitlab.js. Live GitLab response variants and authenticated writes remain unverified.
- No additional build, push, CI or release during this continuation. Stop here at the requested timebox; do not resume broad development automatically.

## Current build / distribution
Local developer-test bundle built and launched: src-tauri/target/release/bundle/macos/FLOE.app. JS index-DQwr4124.js; CSS index-BHVu1xB_.css. Ad-hoc signed local build, not notarized release. TypeScript build and git diff --check pass. No push/CI/release; public .18 unchanged. All previous uncommitted work preserved.

## Previous scoped UI changes
Shared GitHub/GitLab content padding; wrapping integration descriptions/action separation; empty file groups no longer reserve a 150px viewport. Populated file space and bottom composer stay anchored. Light-theme editable inputs are white with dark text; active actions have dark green/red text and disabled controls gray text/background. Native screenshots verified those changes.

## Boundaries
This resolves the reported tab-X issue, not all-screen GitKraken parity or every historical feature test. Windows, external provider write paths and broader parity remain pending. No personal repository mutations: existing personal tab restored read-only; synthetic primary draft Test and staged README preserved.

## Prior batch context
## Implemented batch
- Shared close routing dismisses the nearest dialog/docked workspace before its parent, consumes close while busy, and closes history/file before retained commit-browser state. Cmd+W closes the active surface; Cmd+Shift+W uses native window shutdown guards.
- Dialog/context-menu layers render above workspaces. Dropdowns/popovers consume Escape first; modal Tab traverses beside a programmatically focused listbox. Composition events do not trigger close/navigation.
- Modal focus restoration preserves a newly mounted destination; non-modal detail restores its opener. `focusWhenAvailable` waits for mounted/unmasked controls and cancels on departure; branch filter and Preferences search share it. One-frame focus scheduling failed in native macOS despite browser passes.
- Tab X activation now explicitly focuses the clicked button before recording its target, preventing an old unrelated control from being mistaken for a new destination. Tab close records its target even without prior button focus, waits for busy close completion, and restores a surviving active tab only if focus was lost. Does not take focus from another input.
- File History starts with a selection prompt, no stale working diff/Stage actions; closes back to graph. Last native repository closes to real home rather than demo. Long recent paths truncate without covering controls.
- Embedded terminal uses toolbar/menu/palette consistently, hides inertly behind Settings/Launchpad/New Tab while preserving its session, and closes independently. Startup/exited stdin disabled; read-error retry reuses session; late startup cleans up after unmount.
- Native PTY writes no longer hold the global registry lock. Close status/kill failures retain the session and report errors for retry.

## Evidence
- Build 8 tab fixture: all three scenarios passed together (normal click, activation from another focused input without prior button focus, deliberate input focus during pending close). Script: scripts/navigation/check-tabs.js. Native acceptance was pending then; the current tab-X result above supersedes it.
- Native build 7: Preferences search → Default Branch Name → actual typing passed; temporary draft discarded. Keep editing → continued typing passed. Build 6: direct branch shortcut and dirty settings → shortcut → Discard → actual filter typing passed; build 7 uses the same readiness logic via shared helper.
- Native earlier/current batch: Management child dialog visibility/close, context menu above Management, menu Escape then Management X; New Tab/last-tab close; file/history/commit-files close; terminal close without repository close; terminal hide/restore behind Settings and Launchpad; dirty Preferences Keep/Discard on quit. No preferences saved during checks.
- Native build 7 closed the second synthetic tab and returned to the first. The old Tab/Space path no longer opened Management, but exact keyboard focus was unproved at that point (superseded by current native acceptance above). Component checks passed active-tab close, clicks without prior focus, and preserving an unrelated input.
- Ten grouped component flows passed together after shared modal changes; added modal-to-destination typing / ordinary opener restoration passed separately. Latest typecheck and whitespace check passed. Earlier focused frontend run: 4 files / 18 tests; not a final full regression.
- Two native terminal tests passed before debug cache cleanup: blocked input permits close, failed close retains session then retry succeeds. Real PTY allocation with fake child/writer, not real process-tree cleanup or Windows evidence.
- Fixtures in `scripts/navigation/` are developer-only and not imported into app/distribution. See `docs/CODE-MAP.md` for source entry points.

## Remaining boundaries
Real provider draft nesting, OS IME, Windows runtime, process-tree cleanup/native IPC failure injection remain pending. No all-screen GitKraken parity claim; hover icon parity unfinished. No external provider writes or personal repository mutations.
Existing developer-tools shortcut opens Inspector but also logs ACL denial for `plugin:webview|internal_toggle_devtools`; permissions were not broadened. Inspector console input could not be reliably operated with the UI tool; it was closed. Dev-only shortcut error remains TODO.

## Fixtures / disk / preserved work
Synthetic repositories only:
- /private/var/folders/1l/n9qbcf450y3gxq37689zqgnc0000gn/T/floe-navigation-xhx51md9
- /var/folders/1l/n9qbcf450y3gxq37689zqgnc0000gn/T/floe-tab-navigation-5we501wp (empty second tab)
Native build hit ENOSPC. Removed only regenerable `src-tauri/target/debug` (~1.9GB); free space rose from 200MiB to ~2GiB. Release cache/source/app preserved. Native debug tests will need recompilation; do not rerun them just to refill cache.
Preserve 32 untracked generated permission TOMLs and earlier cleanup: Upgrade/unimplemented AI/Agents/Cloud Patch/Team/provider/settings placeholders removed; shared WipControls/ReferenceGroupHeading. Never stage artifacts or credentials blindly.
