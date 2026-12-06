# FLOE current checkpoint

Updated 2026-12-06. Full objective remains active; no product-parity/completion claim.

## Scope
- Existing non-AI functionality → GitKraken-reference screens and shared components. Direct main, no PR. CI-only native/package builds; current packages artifact-only (`publish=false`).
- Original five-hour window ended; later automatic goal continuations requested ongoing work.
- Use synthetic repositories for mutations. No provider writes or credential use in this session.

## Authoritative versions and live work
- Remote main: **c4178331846c7e2e4bb7db2627fc11ef3fee968b**. Sequence full-editor batch is pushed; live Check desktop47597692752 verifies it. Installed/package version remains850a96a.
- Check desktop **47595753173 @850a96a**: macOS passed (622 native passed/8 ignored; 245 frontend tests; log /tmp/floe-850a96a-macos-check.log). Windows also passed all checks/build; run completed success on both platforms. Check watcher20238 finished successfully; log /tmp/floe-850a96a-check-watch.log. Artifact-only developer package **47595778285 @850a96a** passed BOTH platforms; publish skipped. Package watcher87638 finished successfully. Poll check ID; do not restart while live.
- Previous Check desktop **47594197132 @729cba2** succeeded on both platforms; its watcher 98482 completed successfully.
- Latest consolidated local validation: TypeScript and **245 tests / 70 files passed** after save-preservation changes. No local native build.
- Prior check **47592532751 @36711e9** succeeded on both platforms.
- New 850a96a macOS artifact downloaded to /tmp/floe-ci-850a96a and extracted to /Users/polar/Applications/FLOE Preview/CI-850a96a/FLOE Dev Test.app. SHA256 55271489726c3311cc85786e3fe598eb10f00090b3d529c1aa37eae1b161887d verified; codesign/stapler passed. Gatekeeper also accepted Notarized Developer ID. Launched normally as CUA guardedFloe; older latestFloe quit.
- Earlier running app was **4dd419f**, from successful artifact-only package run **47544649663**; local signature/notarization/checksum verified. Latest source protections are NOT installed acceptance.

## Latest source batch
- Shared Sequence conflict grouping; global dirty-resolution presence and foreground quit/navigation refusal.
- Manual refresh refuses while resolution text is dirty; focus refresh keeps its pending request until edits are saved/discarded. Runtime refresh/queued-focus acceptance remains TODO.
- Merge/replay Continue confirms unsaved edits; inline close/abort/skip guards preserve editing on cancellation.
- Successful merge/replay resolution save updates snapshot/preview without resetting other editors; merge identity is repository/target rather than revision.
- Browser fixtures: merge/revert Continue keep/discard callback gating; two-file merge preserves B textarea/text/dirty guard when A is saved; nested modal Escape/focus and simulated exit refusal. These are component evidence, not native approval/IPC.
- Post-850a96a local change: sequence resolution saves now refresh snapshot/step preview without broad apply() clearing other editors. Continue/Skip/Abort unchanged; preview failure now retains editors behind a read-retry recovery dialog (local source; installed acceptance pending). TypeScript and 23 focused tests (3 existing suites) passed. Not included in the running package; multi-file sequence runtime acceptance remains TODO.
- Post-850a96a sequence full-editor integration: file rows open shared ConflictEditor; existing immutable replay reads and ordinal-scoped resolution saves are reused. Current-step target and ordinal gate the editor, including repeated commit IDs in later steps. Reference live/026-merge-conflicts.jpg inspected. TypeScript passed; Browser fixture verified file row → full editor → Read Current → Edit this version → save → close, resolved group and exact resolveSequence(sequence_id=sequence, ordinal=1, file_id=f, text=ours\n) callback. Global app styling/focus installer absent in fixture; native/cancel/step-transition/focus verification remains TODO. No new backend or styling.
- Installed 850a96a now verified: two-file merge save A retains unsaved Korean B text; Cmd+Q refuses with foreground dialog; Return to editing retains B. Then saved/edited B → Continue confirmation → Keep editing retained replacement → saved final text → Continue succeeded. Result c3326999 has both expected parents, exact file contents and clean status. After completion Cmd+Q exited normally, confirming no stale dirty token blocks shutdown. guardedFloe was subsequently relaunched for external merge acceptance.
- New local external-merge viewer/list: Inspect conflict versions reuses read-only ConflictEditor and indexConflict reads. External conflicts now reuse ConflictFileList with only the unresolved group (no fabricated resolved-draft count). Consolidated TypeScript and all 245 frontend tests across 70 files passed after this external-viewer/list batch (84a7c36). Working-file edit/stage behavior unchanged; viewer explains external workflow. Reference live026 inspected in this batch. Browser fixture opened Inspect conflict, read Current, showed read-only workflow guidance and no textarea/save actions. Follow-up fixture with actual app theme rendered both version panes and read-only guidance clearly (external-conflict-inspection.png in capture index). Native stage-after-inspection, close/focus and full app visual acceptance remain TODO. Source TypeScript passed after temporary fixture removal.
- TODO native new package: dirty editor → Cmd+Q/tab change/tab close; save A while editing B; Continue keep/discard/native Cancel; preview refresh failure after save. Group migration still remounts the saved row; no full concurrent-save claim.

## Installed evidence / next acceptance
- Running app: /Users/polar/Applications/FLOE Preview/CI-850a96a/FLOE Dev Test.app (CUA guardedFloe). User unlocked Mac; external merge acceptance completed. New local viewer is not in this installed build.
- Synthetic root: /var/folders/1l/n9qbcf450y3gxq37689zqgnc0000gn/T/floe-ui-acceptance-20261206-v_aswrmj.
- Verified: init/stage/commit; Worktree isolation/create/open/lock/remove/restore; merge resolution; rebase completion/abort and normal quit/restart/resume; saved tabs; Preferences tab navigation; Worktree picker/group order; Help Inspector toggle.
- Latest native read-only check: feature/topic branch action → cherry-pick preview, correct target95a8ba52/HEADd9e5c18, one conflict; close returned focus. No replay write performed.
- Prepared two-conflict fixture: /tmp/floe-multi-conflict-fixture.json records path/base/main/topic and two paths (space + Korean). git merge-tree confirmed exactly two content conflicts; working tree clean. Opened this fixture in CI-850a96a (sole current tab). Removed fixture-only explicit core.autocrlf=false and commit.gpgsign=false because current conservative policy treats their presence as read-only; refreshed and writes enabled. App policy unchanged. Use new packaged app for B edit → save A → verify B retained → quit/tab/refresh refusal → save B → Continue. Preparation is not app acceptance.
- Installed 4dd419f cherry-pick start/Abort: native Cancel retained unresolved draft; native OK archived it. HEAD d9e5c18, clean status and file content unchanged. See detailed evidence.
- External Git merge fixture prepared at /var/folders/1l/n9qbcf450y3gxq37689zqgnc0000gn/T/floe-external-merge-cj64sw0w; manifest /tmp/floe-external-merge-fixture.json. Local clone, isolated global Git config, head016915ad/incoming5ce505f2, two UU paths. Use installed850a96a for existing read/stage/Continue acceptance; new viewer requires later package. Installed850a96a acceptance passed: Read Current; external edits triggered STALE_STATE refusal; Refresh then stage both files reduced conflicts 2→1→0; Continue/native OK created185f5f5f with both expected parents, exact English/Korean resolutions, clean status and cleared MERGE_HEAD. New full viewer remains unverified in an installed package.
- Open: broader replay writes, off-page/remote/tag routes, desktop crash cases, real authenticated provider writes, Windows installed acceptance. Other providers, SSH settings, embedded terminal, full LFS and advanced signing limits remain in FEATURE-COMPLETION.md.

## Evidence and environment
- Detailed chronological evidence: [acceptance-2026-12-06.md](acceptance-2026-12-06.md). It contains historical states, superseded by this checkpoint.
- Capture provenance: design/reports/fidelity-2026-12-06/index.json; no blanket native/visual acceptance.
- Vite http://127.0.0.1:1421/ was running; temporary fixture sources removed. No need to restart if alive.
- Preserve unrelated residue: modified src-tauri/Cargo.lock and untracked autogenerated permission files. Never stage/delete them as part of this batch.

## Current local recovery follow-up
- Merge/replay/sequence successful resolution writes no longer clear editors when preview fetch fails. Recovery blocks normal run/refresh and keeps the existing mounted editor state. Retry only reads the saved snapshot; it does not repeat the write. Persistent failure has an explicit two-step discard-and-reload option; refresh must succeed before editors are cleared.
- TODO: inject first preview failure, repeated retry failure, successful retry with sibling unsaved text, external revision change then discard confirmation/Keep text, failed discard refresh preserving text, native focus/quit behavior. TypeScript and existing 245 tests / 70 files passed after the complete recovery change. These existing tests do not prove the new failure-injection scenarios. No claim of runtime recovery acceptance.
