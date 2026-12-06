# FLOE current checkpoint

Updated 2026-12-06. Installed acceptance, source changes and CI below have different SHAs; do not conflate them. Goal continuations are active after the original five-hour session.

## Scope / deadline
- User authorized 5 hours from **2026-12-05 23:58:42 KST** to **2026-12-06 04:58:42 KST** (19:58:42 UTC). Existing non-AI functions → GitKraken-reference screens/shared components; fix discovered defects. No full-product-parity claim.
- Direct main: https://github.com/Polar-Little-Lab/floe. CI-only builds; artifact-only developer packages (`publish=false`), no public release replacement.
- Synthetic repositories only for mutations. Public GitHub list reads were anonymous; no provider writes or credential use in this session.

## Current source / checks
- Remote/code package source **4dd419f5b353ae27b8d3326498db6b714233367a**. Installed acceptance below remains scoped to this package. A subsequent source change adds shared UTF-8 byte/NUL validation to both resolution editors; native validation is unchanged.
- Includes reference menus and off-page replay lookup, shared merge/replay/rebase panels, preference navigation, provider read feedback, Worktree tab groups, worktree-aware branch picker and fresh/retry lookup, explicit native layout capability, developer-test Inspector under Help instead of automatic startup.
- Latest frontend batch **243 tests / 69 files passed**; TypeScript and distribution boundary passed. No local native/package build.
- **47544649539 @4dd419f** Check desktop passed both platforms: macOS 622 native tests passed / 8 ignored; Windows 569 passed / 3 ignored. Frontend tests, strict Clippy, dependency audit and native build also passed. Full log `/tmp/floe-4dd419f-check.log`; watcher finished.
- **47544649663 @4dd419f** artifact-only package passed macOS/Windows; publish skipped. Signature, notarization and archive round-trip checks passed in CI.
- **47542572352 @e8e68f0** and **47540700720 @7b846d1** passed both platforms. 7b846d1 had macOS 621 passed/8 ignored; Windows 568 passed/3 ignored, including the earlier failing Worktree archive roundtrips.

## Installed evidence
- Latest launched and checked `/Users/polar/Applications/FLOE Preview/CI-4dd419f/FLOE Dev Test.app`; package SHA256 **d25b89375d441fc25b6d3e6e8684dd890759454e6ea07b9605ff3e502c284b5a**. Local checksum/codesign/stapler/spctl passed (Notarized Developer ID). Archive contains only the app, no developer directories. Launch and saved-tab restoration passed after unlock; no browser-quarantine-launch acceptance is implied.
- Earlier test app: `/Users/polar/Applications/FLOE Preview/CI-09bf3f4/FLOE Dev Test.app`, artifact run **47538894705**, publish skipped. SHA256/signature/stapler/Gatekeeper passed locally; source=Notarized Developer ID. This is not browser-quarantine acceptance.
- Synthetic root: `/var/folders/1l/n9qbcf450y3gxq37689zqgnc0000gn/T/floe-ui-acceptance-20261206-v_aswrmj`.
- `repository`: stage/commit, linked-worktree isolated commit, lock/unlock, archive removal/restore, successful-create return, foreground removal preview/cancel. Restored linked commit **842f600** and its file; main unchanged by restoration.
- `repository`: merge resolution start → read both versions → cancelled save retains manual draft → successful Current choice → Continue creates two-parent commit **4961f022d4e51d1acbb5e031efeef3c95fed7ef4**, clean worktree with expected current-side file.
- `initialized-ui`: native Init → stage → first commit; restored with repository tabs on restart.
- b43b34b native Launchpad: FLOE empty PR feed; desktop/desktop 62 PRs; #23284 filter 1/62 and badges; pin/unpin; create-form draft keep/discard without submission. Detail anonymous selection returned AUTH_REQUIRED; authenticated detail/review success unverified.
- `rebase-fixture`: latest CI-4dd419f installed app completed conflict-resolved rebase; original topic d754f863, upstream 55e21302, result 95a8ba52.

## UI / evidence / remaining
- `design/reports/fidelity-2026-12-06/index.json` distinguishes actual installed artifacts, actual Vite previews and synthetic component fixtures. Top-level nativeAcceptance:false is intentional: captures are not blanket acceptance.
- Vite on http://127.0.0.1:1421/ (session 52454). Temporary fixture source/HTML removed. CUA binding `latestFloe` is installed4dd419f; `fixedFloe` refers to the quit older app. Read CUA docs after compaction; use fresh AX indices.
- **Mac unlocked by user after the checkpoint**. Latest CI-4dd419f app launched normally; Inspector did not open automatically.
- Latest installed acceptance passed: saved-tab restore, branch picker opens the registered worktree, grouped tab order, Preferences → repository tab, branch-menu rebase preview → conflict resolution → incoming version → Continue. Rebase result `95a8ba52f5863d39ce7564c27e6f8f3eb710c17e` has parent `55e213022f5e1ed11e599c48e2770f62ae2d0f51` and clean worktree. Remaining: broader replay, desktop crash recovery and Windows installed acceptance. Normal macOS rebase Abort and quit/relaunch Resume passed in the follow-up below. Help → Toggle Developer Tools opened the Inspector and toggled it closed in the installed app; startup remained closed. Real authenticated provider writes, Windows runtime, full advanced/LFS parity remain separate limitations.
- Preserve old residue: modified `src-tauri/Cargo.lock` and untracked `src-tauri/permissions/autogenerated/*.toml`. Do not stage/delete these. Old Branchdesk process/app remains untouched.
- Developer evidence/skills/analysis engines remain excluded from runtime. No secrets or caches committed.

- Native Mac is unlocked; latest app remains open on the completed synthetic rebase. No temporary fixture HTML/TSX files remain. Current browser preview is back on the main repository screen.

## Resolution text validation follow-up
- Both inline and full conflict editors now reject NUL and text exceeding 5 MiB in UTF-8 before saving, matching native FILE_LIMIT rather than JavaScript character count. Empty content remains valid.
- TypeScript and all 243 frontend tests passed, including ASCII, Korean, emoji byte boundaries and embedded NUL. No local build.
- TODO: installed UI oversized-text/error announcement and cancelled native approval with manual text; rebase abort/restart remains unverified. Latest package does not contain this follow-up yet.

## Installed rebase abort follow-up
- CI-4dd419f: on synthetic acceptance/rebase-abort at d754f863, canceling the Abort native approval retained the unresolved draft. Approving Abort closed it; HEAD stayed d754f863d7ac582010d9cdf0e0bc2354de8ca8fb and git status remained clean.
- Found and corrected misleading completion notice after Abort: source now explicitly says the draft was canceled and current files retained. This wording is not in the installed package yet. Restart recovery remains unverified.
- Check desktop run 47592532751 covers remote main 36711e9. Both macOS and Windows completed successfully; watcher session 83003 exited 0. Follow-up source batch to be checked: Abort notice, inline resolution synchronization, shared close guard.

## Rebase recovery evidence scope
- Existing native tests in `src-tauri/src/repository/rebase.rs` cover session reopen after GC (`conflict_draft_resumes_resolutions_and_final_commit_matches_git`), killed draft saves/finalization without duplicate commits (`rebase_draft_actual_save_and_completion_kills_resume_without_duplicate_commits`), and killed checkout rollback/resumption (`resolved_rebase_checkout_kills_roll_back_then_resume_saved_draft`). These are substantive process-interruption tests, not UI mocks.
- The outstanding restart item is installed desktop quit/relaunch → restore tabs → Resume rebase → retained resolution and completion. Native automated coverage must not be described as absent, nor substituted for this UI gate. Run 47592532751 has now passed both platforms at 36711e9; later source changes need their own check.

## Installed desktop restart acceptance — CI-4dd419f
- Synthetic acceptance/rebase-abort: saved manual resolution `Resolved after desktop restart\n`, quit via Cmd+Q, relaunched exact installed app, restored four tabs through native confirmations, selected Resume rebase, then Continue with native approval.
- Result HEAD `d9e5c1865dce0b4b00ac5dc2ccb62e18fc3fd26d`, parent `55e213022f5e1ed11e599c48e2770f62ae2d0f51`; file.txt exactly retained the saved text and git status was clean.
- This supersedes the normal desktop quit/relaunch Resume TODO above. It does not prove desktop crash recovery, Windows installed acceptance or every conflict type.

## Inline resolution editor follow-up
- Source now synchronizes clean input from updated saved resolution and clears manual dirty state only after matching saved-value acknowledgement. Cancel/failure leaves input intact; edits made after a save request invalidate that request tracking.
- TypeScript and existing 243 frontend tests passed. These tests do not establish effect/interaction behavior. TODO: browser/native interaction checks for external saved-text update, canceled approval, successful side selection, and editing during save acknowledgement.
- Remaining known gap: sequence navigation, Abort/Skip and process-quit handling for inline manual edits. Merge/rebase/single-replay Close protection was added below; full ConflictEditor has its own close guard.

- Inline editor browser fixture acceptance at d605335: external saved text updated clean input; canceled save retained manual text; acknowledged side save cleared stale manual text; late text-save acknowledgement retained newer edits. Temporary fixture files and tab removed. Native approval integration remains separate. Evidence: /tmp/floe-resolution-sync.png.

## Inline close guard implementation
- Shared useResolutionCloseGuard now protects inline manual text on Close/Escape-close buttons in merge, rebase and single cherry-pick/revert panels, reusing DiscardDraftDialog and useDraftPresence. Discard closes only the UI and does not delete saved native resolutions. Busy state prevents leaving.
- TypeScript and existing 243 frontend tests passed. TODO interaction: type → Close → Keep editing preserves text; Close → discard closes UI; clean/successfully-saved editor closes directly; Escape targets the nested confirmation first. Sequence panel, Abort/Skip and process quit remain separate paths to audit. Not included in installed CI-4dd419f.

- Close-guard browser fixture at f9be7b2: manual input → Close opened confirmation, Keep editing retained exact input, Discard and continue closed the panel. Temporary files/tab removed. This isolates the shared hook; installed panel Escape/focus and app quit remain separate gates. Evidence /tmp/floe-resolution-close-guard.png.

## Sequence unsaved-text guard
- Extended shared resolution guard with deferred action support. Sequence Apply/Skip/Abort/Stop now ask before proceeding with unsaved inline resolution text; resolution saves themselves are not gated. Native mutation approval remains unchanged.
- TypeScript and existing 243 frontend tests pass. TODO: sequence fixture interactions for Keep editing, deferred exact action, native approval cancellation and dirty text persistence; full installed acceptance still targets old 4dd419f.

- Sequence browser fixture at 72f2aca: dirty text → Skip → Keep editing left callback untouched and text intact; confirming then emitted exactly skipSequence(sequence_id=sequence, ordinal=1). Callback-only fixture did not mutate Git, and retained input while no new native result arrived. Temporary files/tab removed; /tmp/floe-sequence-guard.png. Remaining Apply/Abort/Stop and native approval flows are not claimed.

- Single merge/replay/rebase Abort and replay/rebase Skip now use the same deferred unsaved-text guard; existing native confirmation remains authoritative. TypeScript passed; actual per-operation callbacks and native approval cancellation remain TODO. No new package/build triggered for this extension.

## Sequence conflict grouping
- Inspected GitKraken reference `design/reference/screenshots/live/026-merge-conflicts.jpg`. SequenceProgressPanel now reuses ConflictFileList for unresolved/resolved groups, paths and saved-choice labels, retaining version reads, ordinal-scoped saves and dirty guard. No native/API changes.
- TypeScript and 243 frontend tests passed (existing sequence rendering test now checks saved-choice grouping). Rendered browser/native layout acceptance remains TODO; no full visual-parity claim.
- Current remote/main code 729cba2 is checked by live run 47594197132. Sequence grouping is a later local change; do not restart this live run for it.

## App quit with unsaved resolution text
- Added transient presence tokens (no text/paths stored) for full and inline resolution editors. Native shutdown handshake now refuses exit while any editor is dirty, retaining existing commit/workspace flush behavior once clean. Cleanup removes tokens on save/unmount.
- TypeScript and 244 frontend tests passed, including multiple independent registrations/idempotent cleanup. Native Cmd+Q/close with dirty resolution and visible warning still require new packaged-app acceptance.

- Exit refusal now displays a dedicated foreground dialog with Return to editing instead of only an error banner behind the conflict panel. Uses existing modal styles/focus handling, no forced discard or security-setting changes. TypeScript passed; native visual/focus acceptance remains pending.

- Integrated browser fixture used real RebaseResolutionDialog + installModalFocus + resolution presence registry + exit dialog: first Escape requested discard, second Escape canceled only the confirmation and restored text/textarea focus. Simulated exit was refused while dirty; Return to editing restored text/focus. This does not invoke native shutdown IPC or prove native Cmd+Q. Temp sources/tab removed; /tmp/floe-resolution-exit-guard.png.

## Repository activation guard
- activate() now refuses changing repositories while any conflict editor has unsaved text and displays the same foreground notice with navigation-specific copy. This also stops closeRepositoryTabs before any session closes when the active tab must change. Existing background-tab closing is unaffected.
- Consolidated local validation at e49e5b6: TypeScript and all 245 frontend tests across 70 files passed, including activation refusal preserving all sessions. Actual tab-switch/close-native-menu behavior remains a packaged-app TODO.

- Styled browser fixture rendered SequenceProgressPanel with the actual shared theme; unresolved/resolved counts, paths and saved-choice labels were visible. Evidence: design/reports/fidelity-2026-12-06/sequence-conflict-groups.png. Native layout/operation acceptance remains pending. Temporary preview sources removed.

## Continue after editing a saved resolution
- Merge and single cherry-pick/revert Continue now use the shared unsaved-text confirmation. Previously a user could save a side, type replacement text, then inadvertently apply the previous saved choice. Keep editing retains text; discard confirmation proceeds with saved resolutions and the existing native approval. Rebase Continue is already disabled while a pending conflict exists.
- TypeScript and 245 existing frontend tests passed. TODO browser/native acceptance: save a side → type replacement → Continue → Keep editing retains text/no IPC; repeat → discard → native Cancel retains text; save replacement → Continue applies replacement. Existing tests do not establish these new interaction paths.

## Preserve other conflict editors during save
- resolveMerge/resolveReplay no longer call broad apply() on successful draft save. Fetch the updated preview while busy, then update snapshot and preview together; merge panel identity now uses repository/target rather than revision. Other file editors therefore remain mounted while one saved choice updates. Start/abort/final application retain broad invalidation. Preview failure still invalidates to avoid stale revision writes.
- TypeScript passed. TODO: two-conflict native/browser flow: edit B without saving, save A, verify B text/dirty guard survives, then save B and Continue. Remaining limitation: moving the saved row between unresolved/resolved groups remounts that row; edits made concurrently with asynchronous save need separate acceptance.

- Browser component fixture acceptance for merge Continue: saved Current choice → typed unsaved replacement → Continue showed confirmation with callback count 0; Keep editing preserved exact replacement and count 0; repeat Continue → Discard and continue invoked callback exactly once. Synthetic callback only, not native approval/Git mutation. Temporary fixture sources removed. Replay and two-file native paths remain TODO.

- Two-file merge component fixture: typed B, saved Current for A, incremented plan revision with stable repository/target identity. B retained the same textarea DOM node and exact text; groups became 1 unresolved/1 resolved; Close displayed discard confirmation without invoking close. This validates component reconciliation, not App native IPC/failure handling. Temporary fixture removed.

- Replay component fixture (revert): unsaved replacement → submit Apply replay showed confirmation with no callback; Keep editing retained exact text and no callback; repeat/discard invoked Continue once. Native approval and Git write not invoked. Temporary sources removed.

## Installed branch-tip entry acceptance (4dd419f)
- macOS synthetic rebase-fixture: LOCAL → feature/topic actions → Cherry-pick commit opened target 95a8ba52; Preview changes returned one file.txt conflict against HEAD d9e5c18 with parent55e21302. Close restored focus to the feature/topic actions trigger. No resolution draft started or Git write applied. This verifies installed branch-menu/preview routing only; off-page lookup, remote/tag routes and actual cherry-pick mutation remain open.

## Installed cherry-pick abort (4dd419f)
- rebase-fixture feature/topic menu → cherry-pick preview → Start conflict resolution/native OK. Abort/native Cancel returned to the same unresolved draft. Abort/native OK archived the draft and returned to workspace with no replay banner. CLI verified HEAD d9e5c1865dce0b4b00ac5dc2ccb62e18fc3fd26d unchanged, clean status, file.txt still `Resolved after desktop restart\n`. No new commit. This does not verify current source unsaved-text guards or replay Continue/recovery.

## Installed two-file save and quit protection (850a96a)
- Opened isolated floe-multi-conflict-1fnowvri → topic merge → Start/native OK. Typed `두번째 파일 미저장 유지` in second-file inline editor; saved Current for first file/native OK. Second textarea retained exact Korean text; unresolved/resolved counts 1/1. Cmd+Q was refused with foreground Unsaved conflict resolution; Return to editing retained text and same merge operation. No Continue yet.

- Same installed850a96a two-file scenario completed: saved B, edited it to `최종 해결 결과\n`, Continue prompted for unsaved text, Keep editing retained replacement. Saved replacement/native OK → Continue/native OK created c33269990ef46ccbf4905cdaa837a3d29efa9093 with parents016915ad/5ce505f2. CLI verified clean status and exact A=current\n, B=최종 해결 결과\n. Native Cancel after discard-and-continue remains unverified.

## External Git merge — installed850a96a

After user unlocked Mac, opened isolated floe-external-merge-cj64sw0w. Two conflicts detected; Read Current displayed `current`. Edited only synthetic working files. First stage attempt correctly refused STALE_STATE; Refresh then native-approved stage operations reduced unresolved count 2→1→0. Continue/native OK completed merge. CLI asserted result185f5f5f2c9dbfec142ddc85b97d6c8fd35d88f2, parents016915ad4c721001f33f437dac765bb67ea1035a and5ce505f2ce7a4561e325dad681ce2ecc268b2ebe, exact `external resolution one\n` and `외부 병합 해결\n`, clean status and absent MERGE_HEAD. Scope: existing installed external merge workflow; new shared full viewer is not installed acceptance.

## Saved preview recovery component fixture

Used production ConflictEditor, ResolutionRecoveryDialog, reloadSavedResolution and installModalFocus with a synthetic preview loader. Entered Korean/English multiline text, save triggered injected read failure1; Escape retained recovery dialog; Retry produced failure2; Other recovery options → Keep text → Retry succeeded. Editor retained exact text and unsaved marker, controls re-enabled. Screenshot /tmp/floe-recovery-retained-text.png. This is component/focus evidence, not native mutation, sibling editor, actual App wiring or IPC acceptance. Temporary fixture removed.

## Rebase final-resolution guard component check

Production RebaseResolutionDialog and modal focus helper with two synthetic conflicts: A unresolved, B saved text. Edited B inline to `추가 미저장 Bsaved B`; A Use current opened final-conflict advance warning. Keep editing restored focus to A Use current and retained exact B text. Screenshot /tmp/floe-rebase-final-save-guard.png. Native save/Cancel, callback invocation counts and actual step advance not verified. Temporary fixture removed.

## Installed850a96a branch rename

External merge synthetic repository: branch actions → Rename branch → acceptance/renamed. Native Cancel retained entered name and form; retry/native OK updated toolbar and sidebar. CLI confirmed current branch acceptance/renamed, absent old ref, unchanged HEAD185f5f5f and clean worktree. No personal repository modified.

Installed850a96a rename collision: acceptance/renamed → existing main, native OK returned REF_EXISTS and retained entered main. Both branch refs remained (renamed185f5f5f, mainc3326999). Follow-up source preflights exact/path-prefix local name collisions with explanatory text and disabled submission; TypeScript and 2 focused tests passed. Native remains authoritative for races/platform restrictions; source change not installed.

## Commit full-tree toolbar component

Reference live007 shows View all files beside Path/Tree. Added direct action to existing native commitTree browser, preserving native read boundaries. 420px production-themed CommitFileList fixture displayed filters, Path/Tree, View all files without overlap; Tree rendered folders and View all files set the separate request flag. No real tree API called. Empty-file tests retain full-tree action without pointless filters/layout. TypeScript and focused tests passed; installed/tree navigation acceptance remains TODO. Screenshot /tmp/floe-commit-file-toolbar.png; temporary fixture removed.

## Installed 0ede05c rebase acceptance after unlock

- Launched exact signed/notarized CI-0ede05c application; opened isolated floe-step-acceptance-xnxxxi0g/rebase.
- Started acceptance/rebase onto main. Saved edited second file, edited it again without saving, then selected Use current for the final unresolved first file. Final-step warning appeared; Keep editing retained the exact Korean text.
- Saved second file, saved first file, then Continue/native OK completed. UI reported completion with zero changes.
- Independent Git inspection: HEAD d60917d45de1e90298fba2a1bc02b2773563c905, parent016915ad4c721001f33f437dac765bb67ea1035a; first file.txt=current newline; 두번째.txt=미저장 내용 유지 확인 newline. Working tree clean.
- Scope: normal inline save/final-step dirty guard and final result only. Sequence/full-editor/restart/native cancellation and injected preview failure remain pending. Check47600734917 still in progress; no push or new build.

## Installed 0ede05c sequence acceptance

- Isolated floe-step-acceptance-xnxxxi0g/sequence: selected source5ce505f2 and1c1befd3; preview ordered them correctly, first conflicts and second deferred.
- Full conflict editor read Current=current newline and Incoming=incoming newline. Saved custom first-file text and Incoming choice for second file. Applied first and second steps then Finish sequence, all through native confirmations.
- Git: final f4dbff8e1f6e19e9d9bbc7e5a31d5bc716dc7d36 parent953de891336292ef28d4fc3fa8cba019375c624e parent016915ad4c721001f33f437dac765bb67ea1035a. Exact files: first file.txt=sequence resolved first newline; 두번째.txt=incoming newline; next-step.txt=clean second sequence step newline. Clean working tree.
- Found previous step message retained on advancing. Source fix resets message, allow-empty and selected editor only on sequence ID/ordinal change, preserving same-step refresh/recovery edits. Native acceptance of this fix and dynamic rerender regression remain TODO.
- Remaining: sibling unsaved sequence edit protection, cancellation/restart and injected read failure; no claim of complete sequence failure-path acceptance.

### Sequence step input regression

Production SequenceProgressPanel mounted in a temporary Vite fixture: message and Keep empty commit retained after same-step refresh and pending true→false recovery transition. Advancing ordinal cleared message and unchecked Keep empty commit; committer identity retained; Apply disabled until a fresh message. Screenshot /tmp/floe-sequence-step-reset.png. Fixture removed. This is component state evidence, not installed application/recovery acceptance.

### Repeated sequence source isolation

Conflict row React keys now include sequence ID and ordinal, not only source/file IDs; full editor identity also includes sequence ID. Production component fixture advanced ordinal with identical source/file IDs: prior inline text was absent in the new step. This bypassed the normal guarded action deliberately to exercise identity isolation; it does not prove native skip/apply guards. Screenshot /tmp/floe-repeated-step-isolation.png; temporary fixture removed. TypeScript and five SequenceProgressPanel tests passed. Native same-source repetition remains TODO.

### Consolidated frontend regression at fc17b97

All 256 tests in 74 files passed after sequence message/reset and conflict identity fixes. TypeScript passed in the preceding code batch. Existing check47600734917 at e12f3ee has macOS complete success; Windows synthetic repository tests, clippy and audit passed, final native build still live. These CI results do not include unpushed local changes. No new native build/package dispatched.

## Inline whole-commit file browser

Reviewed original live007. CommitFileList checkbox now loads existing commitTree into the commit detail panel, retaining metadata and graph. CommitTreeDialog supports region presentation without modal/backdrop; existing modal entry points retain dialog semantics. All original callback paths for folder/search/history/blame retained. Browser fixture at420px verified checkbox opens region and unchecking restores changed files. Empty fixture only: real tree paging/content/history/blame and installed layout remain TODO. Screenshot /tmp/floe-inline-commit-tree.png. TypeScript and256 tests/74 files passed; temporary fixture removed. Full reference fidelity remains incomplete (control density and Path/Tree parity).

### Inline navigation controls

Grouped whole-commit search and folder-path forms in shared PanelTools for inline mode; modal mode retains visible forms. Search results stay visible outside the tool disclosure. Added regression coverage for region/checked-toggle versus modal/backdrop semantics and preserved navigation controls. TypeScript and four targeted tests passed. Visual and native callback acceptance of this follow-up remain TODO. Current check47602147380 targets pushed69225c5; these changes are local pending completion.

### Inline browser interaction fixture

Mounted production CommitTreeDialog at420px with synthetic folder/search callbacks. Opened docs, selected README.md (callback status updated), expanded tools, submitted README search with Enter, collapsed tools, and selected the still-visible result. Search results remained outside the closed disclosure. Screenshot /tmp/floe-inline-tree-search.png. This proves component interactions only, not native reads or actual history/blame. Fixture removed. Tool AX output omitted labels inside the open disclosure despite visible labels; investigate against native/browser accessibility before claiming accessibility acceptance.

### Inline browsing lifecycle

Selection changes now clear inline tree state when its commit differs from selected commit (including WIP/null), leaving independent modal browsers unchanged. Inline region handles Escape, respects busy/IME/defaultPrevented, and lets nested PanelTools stop propagation first. Initial typecheck caught hook placement before selected declaration; moved after state declarations and typecheck passed. Four targeted render tests passed; dynamic selection and Escape/native focus acceptance remain TODO.

### Inline Escape interaction evidence

Production component fixture: first Escape closed the expanded PanelTools and kept browser region with focus on tool summary; second Escape invoked close and restored fixture changed-files view. With busy=true, Escape from folder filter retained browser and loading state. Screenshot /tmp/floe-inline-busy-escape.png. Fixture removed. Actual App selection-effect and native focus restoration remain unverified; IME branch was not exercised.

### Inline focus restoration implementation

CommitFileList exposes the all-files checkbox ref. Closing inline browsing records the repository/commit target and consumes it when that checkbox remounts, focusing without scrolling. Selection/repository changes clear the pending focus target; independent modal browsing does not set it. TypeScript and four targeted component render tests passed; actual App focus restoration remains TODO (render tests do not prove focus).

### Consolidated inline browser regression

At d8943fc, all258 tests/75 files passed. Check47602147380 at pushed69225c5 remains live in synthetic repository tests on both platforms; not proof for local follow-ups. Consolidated current work checkpoint and native acceptance itinerary. No duplicate build or public release created.

## Installed 0ede05c workspace navigation

Repository Management → New Workspace opened shared editor in Launchpad. Entered FLOE acceptance workspace and Synthetic local workspace navigation check; closed editor, opened management and Continue workspace draft: exact name/description retained. Created empty local workspace; selected workspace and description appeared, then Reload workspaces preserved both. No provider repository added and no remote write. Test workspace remains saved locally for follow-up acceptance. Failure/revision conflict and restart not exercised.

### Installed workspace restart acceptance

Quit0ede05c through CmdQ, then next app observation reached startup Restore repository tabs. Restored both synthetic rebase/sequence repositories through separate native read confirmations. Opened Launchpad: FLOE acceptance workspace remained selected; expanding management showed exact saved description Synthetic local workspace navigation check. Normal restart only; crash/storage-failure behavior remains unverified.

## Workspace draft loss found in installed0ede05c

Edited only synthetic workspace description to Edited draft must survive cancelled navigation. Closing editor → Repository Management → New Workspace preserved exact edited draft. But closing editor then selecting repository sequence left Launchpad without warning; reopening showed Create workspace and original saved description, confirming unsaved draft loss. Saved workspace remained intact.

Source fix: LaunchpadWorkspaces now registers a ProviderNavigation guard for actual field differences (including missing edited original), preserving unmodified edit navigation. Keep editing cancels pending navigation; confirmed discard resets draft then proceeds; working/disabled state refuses navigation. TypeScript passed; namedWorkspaces/workspacePersistence tests5 passed. Attempted nonexistent LaunchpadWorkspaces.test.tsx reported no tests; no UI behavior claim from these tests. Browser/native guard acceptance remains TODO.

### Workspace navigation guard browser evidence

Production LaunchpadWorkspaces inside ProviderNavigation with mocked empty local load: typed Keep workspace draft, closed editor, requested leave. Discard dialog appeared; Keep editing retained exact name and Continue workspace draft reopened it. Found own guard could intercept reopening; changed create/continue editor button to direct busy-checked open, not navigation. Repeated leave plus explicit discard completed navigation. Screenshot /tmp/floe-workspace-guard-retained.png. No storage/native write occurred; edited existing workspace, disabled/save failure and installed acceptance remain TODO. Fixture removed.

## Launchpad shutdown guard integration

Source inspection found native shutdown only invoked preferences leave guard, bypassing Launchpad drafts. Shutdown now chains preferences → provider/workspace navigation guards → existing flush/finishShutdown. ProviderNavigation and provider panel guard signatures propagate optional cancellation; workspace/provider Keep editing and in-flight refusal invoke cancellation, allowing finishShutdown(id,false) rather than leaving native quit pending. No automatic retry or provider writes added. TypeScript and all258 tests/75 files passed, but these tests do not prove the new native handshake. TODO: workspace and provider dirty quit Keep/discard; busy provider refusal; repeated quit after cancellation; nested settings plus Launchpad draft; save-flush failure.

### Preserve workspace editor re-entry

Navigation requests can explicitly preserve a workspace draft when opening its existing editor. Only Repository Management New Workspace passes this option; other provider guards still run and busy checks remain. Workspace guard proceeds without discard for this non-destructive re-entry. Ordinary exit/shutdown uses default protection. This preserves the native route previously verified at0ede05c after adding the new guard. TypeScript passed; post-fix composed route acceptance remains TODO.

### Workspace/shutdown batch regression

At ecf4e8e, all258 tests in75 files passed. This is regression evidence only; new cancellation propagation and native quit handshake need behavioral acceptance. Current CI47602147380 at69225c5 has macOS success and Windows still running. No cancellation/restart/new package.

### Workspace quit callback behavior

Production ProviderNavigation/LaunchpadWorkspaces fixture with mocked load: dirty draft → request with proceed/cancel callbacks → Keep editing produced Proceed0/Cancel1 and retained draft. Second request → discard produced Proceed1/Cancel1 and reset draft. Screenshot /tmp/floe-workspace-quit-callbacks.png. This proves callback routing in component composition; native finishShutdown handshake and provider-panel cancellation remain unverified. Fixture removed.

### Full-file API scope audit

Inspected tree_browser.rs read/search. Directory pages preserve fresh-revision authorization and commit allowlist, path bounds, no symlink/submodule following. Search cannot back a complete all-files Path mode: nonempty terms required,200 hit cap,50000 scanned cap and64 depth limit. Existing native test verifies2001-file folder second-page hit and index immutability. A complete recursive Path/Tree implementation needs a separate bounded cursor contract, explicit partial results and tests for wide/deep trees, stale revisions, unsupported names and symlink/gitlink entries. Current inline directory browser is not claimed to satisfy that requirement.

## Whole commit Path/Tree integration

CommitTreePager reuses existing revision-authorized directory API; no new native privilege or unbounded recursive request. Inline browser keeps cursor/batches, displays full paths or hierarchy with collapse, and reports incomplete/depth-limited enumeration. Selection rereads the entry folder/page and checks ID/path/kind before content; this maintains existing history/blame read routes. Browser synthetic fixture verified More→complete, Tree collapse and selected file, symlink disabled. Screenshot /tmp/floe-whole-commit-tree.png. TypeScript and7 targeted tests passed. Native full traversal/content/history and malformed/depth/concurrency cases still TODO; no overall visual-parity claim.

### Whole-tree cursor failure boundaries

Eight synthetic-loader tests now cover nested pages/no symlink traversal, failed nested read rollback,600-file batching, concurrent request refusal, depth64 reporting with no deeper read, wrong commit response retry, nonadvancing offset and skipped-offset rejection. Tightened next offset to exactly current offset plus returned count, so malformed gaps cannot silently omit files. TypeScript passed. These are frontend cursor tests; actual native stale-revision and whole-tree screen acceptance remain pending.

### Whole-file toolbar composition

Following previously inspected live007 reference, grouped shared PanelTools, Path/Tree and View all files toggle into the list toolbar. Removed redundant breadcrumb in whole-list mode; directory mode unchanged. TypeScript passed;10 targeted tests passed, then new whole-mode render test passed (CommitTreeDialog suite3). Prior full-suite266/76 passed before toolbar change. Render assertion checks exactly one toggle, tools and paging retained, no duplicate breadcrumb; visual/native verification remains pending.

### Whole toolbar 420px visual correction

Rendered production inline CommitTreeDialog with whole-file mode at420px. Found inherited .commit-file-tools input flex-basis100% stretched checkbox and wrapped View all files vertically. Scoped checkbox to auto width/non-growing flex and label to nowrap; screenshot /tmp/floe-whole-toolbar-fixed.png confirms tools, Path/Tree and toggle on one line. Fixture removed. This is component layout evidence, not full native screen parity.

## Whole-file asynchronous result ownership
- After afb3bfe package dispatch, source review found More and whole-file selection applied captured browser state unconditionally after awaited reads.
- Both now use an identity-checked functional state update: results apply only while the same browser state is current. A dismissed/replaced view cannot be resurrected by those reads.
- TypeScript passed. Delayed native reads during repository/commit changes remain acceptance TODO; this change is not included in the running afb3bfe package.
- Check47604250306 and artifact-only package47604268313 target afb3bfe; avoid another push while Check is live.
- Extended the same result ownership check across directory navigation, search/search-hit content, history versions, blame, and ordinary tree-file content. Synchronous close/clear callbacks also refuse an obsolete captured view.
- Consolidated TypeScript and267 frontend tests/76 files passed after this extension. Existing tests are regression evidence, not proof of delayed native completion handling. Native delayed-response acceptance remains open.
- Unified all three initial tree-open entry points through openCommitTree. A layout-effect epoch invalidates requests on committed selection/repository changes and unmount; responses are checked after root read and recursive first batch. This closes the initial-open gap left by state-identity guards. TypeScript passed; installed delayed-open acceptance remains TODO.

## Large-tree pagination recovery regression
- Synthetic loader covers2105 root files plus2003 nested files, crossing2000-entry pages. A one-time failure on the nested second page occurs after prior256-entry batches were committed. Retry produced the exact expected ordered list, no duplicate/missing paths, and retained each entry's correct source page for subsequent native selection.
-150 empty sibling directories verified the64-directory-read per-batch bound and eventual complete traversal.
- TypeScript and269 tests/76 files passed including latest initial-open invalidation changes. These are client pagination tests; real native large-tree acceptance remains open.

## Installed whole-tree fixture prepared
- Reproducible offline generator: scripts/create-tree-acceptance-fixture.py. Creates a new temp repository, isolates Git global/system configuration, disables hooks/signing for synthetic commits, and never touches existing repositories.
- Current manifest: /var/folders/1l/n9qbcf450y3gxq37689zqgnc0000gn/T/floe-tree-acceptance-tkod9hxr/manifest.json.
- HEAD fac78f960e2923bc408e00d2649da8fce6c31e90; baseline fa0f20075f7eaaa2fa16656f725764aa753de4ea. Git reports clean and4104 leaves including one symlink. Root and Korean-named directory each exceed2000 entries; two versions of a Korean-path history file, added/removed files, and65-level depth sentinel included.
- Acceptance TODO: finish More pagination; expect4103 listed leaves and explicit partial-depth warning (one leaf below depth limit excluded); link disabled/not followed; exact history contents and two commits; select baseline/HEAD and verify added/removed files; search/read/blame; close/reopen and repository switch without stale results.
- Fixture generation and Git oracle counts succeeded. No installed application result claimed yet. Package47604268313 still building on both platforms.

## Installed0ede05c General → Launchpad acceptance
- Entered invalid default branch `bad name`: explicit validation appeared and both Save preferences / Save and Open Launchpad were disabled.
- Close preferences prompted Discard unsaved preferences; Keep editing retained exact invalid draft. Discard unsaved changes restored `main` and enabled save actions.
- Entered graph page size500.5: integer-range validation appeared and both save actions disabled. Discard restored500.
- With unchanged saved start view Pull requests, Save and Open Launchpad left Preferences and selected Pull requests (prior Launchpad view was WIPs), retaining the synthetic selected workspace.
- No invalid setting persisted; original values restored. Other start views, range endpoints, storage failure and graph consumer behavior remain unverified; do not close their broader gates.

## Installed0ede05c Repository Management entry points
- Clone opened Clone a Repository with Clone remote selected and URL/destination fields; blank submission disabled. Escape restored management and Clone focus.
- Init opened Initialize a Repository with Create new selected and initial branch main; blank submission disabled. Escape restored management and Init focus.
- Browse opened Open repository with Open existing selected and path/recent entries; blank Open path disabled. Escape restored management and Browse focus.
- No clone/create/open submission or remote connection occurred. This closes the dialog routing gate only, not write/folder-picker/visual parity gates.

## afb3bfe package installed
- Artifact-only run47604268313 completed success on both platforms; public publish skipped. Downloaded macOS ZIP checksum132775bdeaf241e17cfad3da3fb2e1748dad0047716701485774f86173c6fef4 matched SHA256SUMS.
- Extracted /Users/polar/Applications/FLOE Preview/CI-afb3bfe/FLOE Dev Test.app; strict/deep codesign, stapler and Gatekeeper passed (Notarized Developer ID).
- Closed old0ede05c with CmdQ; launched exact new path. Process path verified; native Restore repository tabs prompt visible with the two synthetic repositories. No inspector opened automatically. Actual new-feature acceptance not yet performed.

## Installedafb3bfe workspace draft navigation and shutdown
- Restored both synthetic repository tabs through native access confirmations.
- Edited existing FLOE acceptance workspace description to `Retain workspace draft after cancelled quit`, closed editor without saving, then clicked sequence tab. Discard workspace draft prompt appeared; Keep editing retained Launchpad.
- CmdQ prompted the same guard. Keep editing retained the running app; a second CmdQ prompted again, proving the cancellation released the native pending-quit gate. Kept editing again and reopened editor; exact description remained.
- Closed editor, CmdQ, Discard and continue. Process listing confirmed CI-afb3bfe app exited. Test-only draft discarded; no workspace save was submitted.
- This verifies existing-workspace draft navigation, native quit cancellation/retry, retained text and accepted quit for afb3bfe. Provider-panel dirty state, nested preference guards, disk/write failures and crash recovery remain open.

## Installedafb3bfe historical large-tree first pass
- Original fixture was correctly refused at open: UNSUPPORTED_LAYOUT for on-disk symlink. Source check_tree also rejects directory depth>64. No boundary was weakened.
- Generator now creates a third commit removing symlink/deep folder from checkout while retaining both in historical commits. New manifest /var/folders/1l/n9qbcf450y3gxq37689zqgnc0000gn/T/floe-tree-acceptance-rnkcs2kz/manifest.json; checkout3bae7d83894540cc9c626914c38ce55bcae2e610. Native open succeeded.
- Selected historical fac78f9 then View all files. First batch traversed bounded deep folders, reported0 files and1 depth-limit folder with More available. Two More batches displayed512 files and the depth warning; no false Complete claim. Screenshot /tmp/floe-native-whole-tree-512.png.
- Large list scrolls the toolbar and More out of view; macOS AX omits children when the section origin is offscreen although screenshot shows rows/footer. Scrolling within the list to bottom reveals512-files footer and Load more files. This is not a completed4103-leaf traversal or full native search/history acceptance.

## Whole-file fixed controls after native usability finding
- Rechecked reference live/007-create-branch.jpg. Whole-file rows now own their scroll container; shared Path/Tree/View all files and filter stay above it, count/More stay below it. Existing buttons/style retained; no backend boundary change.
-420px production-component browser fixture: scrolled long512-file rows while toolbar/filter/footer stayed visible; More grew count to768 without needing to find the bottom. Screenshot /tmp/floe-whole-scroll-fixed.png. Temporary tab/files removed.
- TypeScript passed. This is browser component evidence; installed native/full-screen layout and expanded tools/short windows remain TODO.

## Installed historical tree completion and history limitation
- afb3bfe: kept loaded-only filter `history target` while advancing all batches. Final4103 leaves, Partial listing and1 depth-limit folder matched the Git oracle minus the intentionally excluded deep leaf; More disappeared. This is count/completion evidence, not per-path extraction proof.
- Selected Korean-path target: exact `updated 한글 content` shown. Blame showed fac78f960e2923bc408e00d2649da8fce6c31e90 and FLOE Fixture with matching text.
- History failed explicitly with LIMIT: history commit files because the root commit contains4104 leaves. Source fix restricts only parentless commit diffs to the literal tracked path: root commits cannot have rename sources. Ordinary commit budget/rename behavior unchanged.
- Added native regression with >MAX_FILES unrelated initial entries, literal bracket-path disambiguation, expected two-entry history/root patch and unchanged index. Native compilation/test execution deferred to CI, no local build. Installed fix acceptance remains TODO.

- Installedafb3bfe unchecking View all files returned to changed-file list with toggle off. AX did not confirm restored checkbox focus; subsequent Tab reported HTML content focus. Keep keyboard restoration gate open rather than claiming success.
- Consolidated current frontend TypeScript and269 tests/76 files passed after scrolling/root-history source changes; Rust test remains unexecuted locally by policy. Check47604250306 macOS passed; Windows final no-bundle build remains running.

## Installed inline close keyboard regression
- afb3bfe: reopened all-files, focused loaded-file filter, pressed Escape. Changed-file list returned, but AX focused HTML content. Space did not reopen the unchecked View all files control. Keyboard restoration gate is confirmed failing in this installed package, not merely missing AX evidence.
- Source now schedules checkbox ref focus on the next animation frame, after replacement/unmount and the originating keyboard/pointer event. Callback rechecks pending target identity, connected node and enabled state; selection/repository changes still invalidate the pending target. TypeScript passed. This is a timing correction candidate; native Escape→Space and checkbox-click closure acceptance still required before claiming fixed.

## Whole-tree filter context
- Tree filtering now retains ancestor folders for matching loaded paths, including duplicate basenames in separate folders. Searching temporarily reveals matching descendants without changing the user's saved collapsed set. Clearing restores the prior collapse state; Path mode remains a flat matching-file list.
- Folder collapse is disabled while a filter is active, with clear-filter guidance, so clicking a forced-open search ancestor cannot silently change the later unfiltered view.
- TypeScript and2 targeted behavior tests passed for ancestor context, unrelated siblings, case-insensitive matching, flat mode, no results and collapse-state retention. Native/browser rendering acceptance pending; follows existing reference toolbar/Tree composition without new buttons.
- Production-component browser check verified collapsed src → search button → src/ui/button.tsx and tests/button.tsx with ancestor rows → clear filter restores collapsed src and expanded tests. Found folder buttons inherited centered justification; scoped whole-row CSS now left-aligns their icons/names with depth indentation. Screenshot /tmp/floe-tree-filter-context.png. Temporary files/tab removed. Native acceptance pending.

## Historical search depth handling
- Installedafb3bfe whole-commit Find files for `history target` returned0 hits after66 scanned entries and partial-depth warning, although the known target exists later in the tree. Source combined depth excess with global budget abort, terminating all sibling search.
- Changed depth overflow to preorder subtree Skip, retaining partial/skipped reporting, and continued siblings. Count each skipped callback toward the50000 scan bound.200-result and50000-entry global caps still abort. Only intentional budget abort suppresses the walk error; a prior depth skip no longer masks unrelated errors.
- Added native historical deep-tree→safe-checkout regression: sibling target found, deep target excluded, bounded scan/partial state and unchanged index, hit revalidated through listing. git2 Skip semantics checked in installed crate source. Native test/build execution deferred to CI; installed correction unverified.

- Consolidated frontend TypeScript and271 tests/77 files passed after ancestor-filter/row-alignment batch. Native depth-search test remains pending CI; existing7acca81 CI/package still live.

## Installed7acca81 root-history regression
- Package47605972313 completed both platforms, publish skipped. macOS archive SHA256f92382dbc79fc860056cb6de3239b8495eb9ed0b80c850f0cf9fc94988595988 matched; codesign deep/strict, stapler, Gatekeeper accepted Notarized Developer ID. Exact running process CI-7acca81 verified; oldafb3bfe closed. Restored three synthetic tabs.
- On supported checkout3bae7d8 selected HEAD and opened all-files. Entire-commit search `history target` found1 hit after4103 scanned entries. Selecting hit showed `updated 한글 content`.
- View file history now succeeded: modified fac78f9 and added fa0f200, End of History. Selected root fa0f200: diff included `+original content`; After file showed exact `original content`. This confirms the prior LIMIT root-history regression fixed in this package for the test case. Git HEAD remained3bae7d83894540cc9c626914c38ce55bcae2e610, worktree clean.
- Deferred focus candidate still failed: filter focus→Escape returned unchecked control, but Space did not reopen. Keep focus gate failing; next-frame scheduling alone was insufficient. No claim of keyboard restoration success.

## Preserve changed-file view during whole-file browsing
- Source review confirmed toggling all-files unmounted CommitFileList, discarding its local query/status/sort/tree/collapse state. Changed-file view now remains mounted in a hidden wrapper while the inline browser is shown; repository/commit key still resets it on context changes.
- Existing deferred focus callback additionally rejects hidden ancestors. This preserves the original checkbox node for restoration and avoids focusing the hidden view during unrelated renders. TypeScript passed; native filter/sort preservation and Escape→Space still need verification. Do not claim this resolves the focus defect yet.

## Installed7acca81 commit/repository navigation
- App became accessible on the next observation after a transient noWindowsAvailable tool error; process remained running, no restart required.
- From whole-tree search→root history→After file, selected fac78f9 in graph: commit header/changed files updated, View all files unchecked, prior inline browser/history/content absent.
- Switched to rebase repository tab: rebase selected,0 changes on acceptance/rebase, no prior whole-tree/history content. This verifies settled navigation cleanup; delayed in-flight response races remain a distinct gate.

## Installed7acca81 linked-worktree navigation
- After screen unlock, opened the isolated floe-ui-acceptance-20261206-v_aswrmj/repository through New Tab recent repositories. Branch picker marked acceptance-worktree and flow-after-create as Open worktree, while feature/conflict remained Checkout.
- Selected acceptance-worktree and accepted the local repository read prompt. A separate linked-worktree tab opened and selected, repository/branch both acceptance-worktree, WIP0. Parent repository tab remained present. No checkout or Git write was requested.
- Linked-worktree limitations remain explicit: Pull/Push and worktree management are disabled; this verifies navigation only, not unsupported writes. Current Check47605966908 macOS succeeded; Windows remains running, so pending source commits were not pushed.

## Mounted changed-file browser acceptance
- Browser fixture used production CommitFileList and the current App hidden-wrapper/deferred-ref lifecycle. Applied button filter (1/2), opened all-files, focused its input, Escape returned to filtered changed files with View all files focused. Space reopened all-files. Temporary fixture and browser tab removed.
- This proves component state retention and keyboard restoration in that fixture, not App integration or installed macOS WKWebView behavior. Installed7acca81 failure remains open until the mounted-view source is packaged and accepted.
