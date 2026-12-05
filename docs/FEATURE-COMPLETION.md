# FLOE non-AI completion gates

Updated 2026-11-29 from the current source and feature-specific TODOs. This is a scope ledger, not a completion percentage. A visible screen or passing unit test does not establish end-to-end functionality. AI is excluded. All screens must follow captured GitKraken composition and reuse shared components; implementation and native acceptance are separate requirements.

## Current integration work

- Launchpad, settings draft protection, provider write-state fixes and worktree archival changes are integrated directly into main. PRs #4–6 are superseded by direct integration; future implementation uses main per user instruction.
- Pruned worktree registration recovery is implemented but unverified. Full checkout-removal restoration is now implemented for intact paired archives but remains unverified; partial-state resumption is incomplete.
- Tests/builds for the new implementation batch are deferred and documented in WORKTREE-TODO.md. Source integration is not runtime acceptance.
- Public preview v0.1.0-devtest.6 does not include these changes. No new release is implied.

## Required feature groups, in user priority order

| Group | Current source evidence | Completion gate and remaining scope |
| --- | --- | --- |
| PR / Issue create, edit, review, approve, merge | ProviderItemPanel, ProviderConversation, ProviderDiscussion, ProviderMetadata, ProviderMergePanel, ProviderChecks | GitHub flows are present; verify each action against a disposable remote, including permission failures, stale heads, cancelled native approval, draft retention and partial/uncertain outcomes. Other provider integrations are explicitly unavailable. See LAUNCHPAD-TODO.md. |
| Worktree writes, remove, prune | repository/worktrees.rs, WorktreesDialog, WorktreeRemovalDialog | Linked-worktree operations and removal backups have source implementations. Verify independent worktree/index ownership, lock/prune preflight and recovery after each mutation boundary on both platforms. Restoration of intact removal backups and pruned registrations is implemented but unverified; interrupted partial-state resumption remains incomplete. See WORKTREE-TODO.md. |
| Advanced Git | RebaseDialog, ReplaySequenceDialog, GitflowPanel and repository/rebase modules | Rebase/replay/Gitflow paths exist, with partial-flow recovery constraints. GPG preferences, explicit commit/amend/annotated-tag signing, compatible OpenPGP repository policy and staging are connected but unverified. Signature presence is displayed separately from verification. Merge/replay signing and general signature verification remain incomplete. Verify conflict, continue/skip/abort, stale refs and interrupted operations; Gitflow completion is not an atomic transaction. See GITFLOW-TODO.md. |
| LFS object transfer, checkout, locks | LfsBatchTransferPanel, LfsCheckoutPreview, repository/lfs/* | Transfer/cache/upload-record flows exist. Single-file checkout publication, native confirmation, preparation cancellation and recovery action are now connected but unverified. Whole-index checkout orchestration is also connected but unverified. Combined fetch/checkout (Pull) and toolbar entry points are connected but unverified. Complete standard LFS filter/attributes support; current read-only restrictions remain enforced. Root tracking-pattern edits and remote lock list/ownership/create/non-force release are connected but unverified. Cleaning during stage/commit, full attributes/hooks support and push-time lock enforcement remain required. See LFS-TODO.md. |

## Cross-cutting unfinished scope

- Settings: SSH preferences, in-app terminal, automatic fetch and submodule update remain unavailable. External diff/merge tool preferences are disabled. Do not enable placeholders without native implementations.
- Provider scope: GitHub.com currently has implemented integration paths; GitLab, Bitbucket, Azure and others are not completed by rendering their names. Team/shared workspace service is unavailable.
- UI: reference parity is not complete. Validate Settings, Launchpad, repository navigation, dialogs and failure states against checked-in captures; screenshots in reports are evidence of specific states only.
- Recovery: synthetic disk-full and interrupted-operation tests do not prove every data-writing path. Keep per-operation backup/journal/retry requirements; never retry uncertain remote writes automatically.
- Distribution: builds run only in CI. Developer tools, screenshots and skills stay out of shipped runtime resources. macOS signing/notarization is separate from installed-app acceptance; Windows signing is not configured.

## Acceptance record required for each feature

Record source SHA, platform, test/interaction evidence, normal result, cancellation, stale state, permission/disk failure, interruption/recovery and known limits. Use disposable repositories/remotes for mutations. A CI build proves compilation/package gates, not visual parity or remote-provider behavior. No global complete/perfect claim until every required group and cross-cutting gate is evidenced.

## Next implementation priority after current PR integration

Return to the remaining feature groups above instead of extending settings polish indefinitely. Start with an audit of PR/Issue end-to-end action coverage, then worktree recovery gaps, advanced Git/signing, and LFS transactional checkout/locks. Keep implementation batches reviewable and run grouped checks rather than restarting CI after every small change.

## Grouped frontend integration check — 2026-11-30

- Baseline source: 1b4749e. `npx tsc --noEmit` passed; this emits no application build. Existing Vitest suite initially reported 216/217 passing; the API-permissions check identified missing native command registration.
- Fixed explicit app-manifest and main-window capability registration for 8 LFS commands and 3 signing commands, plus the missing signed_git_write invoke handler. No wildcard permission, remote origin or extra window access was added. Generated permission files remain CI build outputs.
- After registration edits, `npm test` passed all 217 tests in 62 files. This is existing frontend/source-contract coverage, not Rust compilation or native mutation acceptance. The initially filtered run selected only 2 existing test files (9 tests); no CommitContextMenu/FileGroup behavioral tests were present.
- Still pending: real submenu interaction/focus/viewport checks; native branch rename/ignore/untrack and LFS/signing normal/failure/recovery tests on macOS/Windows; CI compilation/package and installed-app verification. New implementation is not released.

## Native CI regression findings — 2026-11-30

Run 46316489376 at 59ff501: macOS compiled and ran native tests, with 594 passed, 11 failed and 8 ignored. Windows was still running when the corrections below were prepared. Clippy/package gates were not reached; this is not a successful native acceptance run.

- Added missing linked RecoverCheckout dispatch for branch-rename journals; discovery previously reported pending recovery but dispatch returned NO_PENDING_RECOVERY.
- Worktree removal now uses actual linked policy/pending state, not the informational Snapshot.write_block string that exists even for supported linked writes. Existing dirty/ignored/locked/operation checks remain.
- Current-branch deletion now preserves CURRENT_BRANCH refusal before checking other-worktree ownership. Updated obsolete linked capability text assertion.
- Updated four PR/detail fixture generators with explicit milestone:null, preserving strict production milestone parsing. Missing fixture fields caused early validation failures and subsequent mock-server request timeouts; no network timeout was relaxed.

Corrections require another grouped CI run. The counts above apply only to the earlier snapshot, not current main or the later signature-verification integration.

## Native suite passes; lint corrections — 2026-11-30

CI 46349956092 at 26a9724 reports successful `npm run check` and native synthetic-repository test steps on both macOS 15 and Windows 2022. The run still failed at Clippy, so dependency-audit/package steps were not completed; installed-app acceptance is still unproven.

Clippy findings corrected without lowering warnings: separated adjacent independent if statements in GPG/LFS locking, marked the unsigned commit test wrapper test-only, extracted a shared lifetime-bounded Signer callback alias, and combined identical commit/index recovery-policy branches. These corrections need CI revalidation. Native suite success does not imply real remote/GPG/GUI acceptance or completion of all non-AI scope.

## Both-platform CI success — 2026-11-30

[Check desktop run 46359643878](https://github.com/Polar-Little-Lab/floe/actions/runs/46359643878) succeeded for source 0682dbc4f1a59b38b049f7aeb00b5117552465ef on macOS 15 and Windows 2022. Job step results confirm npm run check, isolated native tests, strict Clippy, npm high-severity audit and tauri build --no-bundle all succeeded.

This confirms CI compilation/tests for that exact implementation snapshot. It does not produce a new public release or prove installer/notarization, real remote-provider writes, real GPG key execution, visual parity or installed-app end-to-end behavior. The later a699bce LFS workflow tests are not included and remain pending execution. Original feature scope remains incomplete.

## Current screen-integration audit — 2026-12-06

This checkpoint supersedes the older "next implementation" ordering above for the current five-hour session: existing behavior → GitKraken-reference UI is the user's priority, not expansion into new provider/backend features.

- Static audit of the current source found frontend references for all 98 command declarations matched in `main.rs`, and UI references for all 106 arrow-method declarations matched in `api.ts`. This is wiring evidence only: it does not prove every branch is reachable or passes native/provider acceptance.
- Launchpad loaded counts, pin/snooze actions, retained WIP views; expanded PR review file rail; grouped conflict files; native File/View/Help entries; Clone/Init destination picker; settings search and support routing are connected in the current implementation batch.
- GPG verification and LFS clean-on-whole-file-staging already have source/UI paths; older entries calling them wholly absent are stale. Their documented format/policy restrictions and native acceptance remain open. Other providers, SSH settings, embedded terminal, automatic fetch and full LFS attributes/hooks/lock enforcement remain unavailable or incomplete.
- No overall percentage, full GitKraken parity or new released/installed build is asserted. Latest exact source/test/package evidence belongs in `WORK-STATE.md`.
