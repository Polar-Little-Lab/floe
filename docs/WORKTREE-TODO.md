# Worktree branch entry — 2026-11-22

Connected the branch context-menu action `Create worktree from <branch>` to the existing worktree creation flow. The selected branch is preselected; the worktree name receives focus. Existing branch availability checks reject checked-out/occupied branches after the listing is loaded. Existing backend revision checks and confirmation still govern creation; no checkout occurs merely by opening this menu.

Reference inspected in parent research workspace: `screenshots/official/1b16f25e2590-gkd-10-5-create-worktree.png` and `1bbf40055dbf-gkd-10-5-worktrees-actions.png`.

- [ ] Non-current local branch menu opens worktree creation with that branch selected.
- [ ] Current branch, detached/read-only repositories and missing commit disable the entry.
- [ ] A branch occupied by another worktree remains selected but unavailable; no fallback silently creates a different branch.
- [ ] Cancel leaves Git state unchanged; successful creation appears in the listing and opens through Open this worktree.
- [ ] External branch/repository changes, existing destination and partial creation failure retain existing backend error/recovery behavior.
- [ ] Validate keyboard focus and rendered menu against the capture on macOS and Windows.

Implementation only; no local build or test execution. Current released preview predates this change.

## Creation form
The branch selector uses the shared searchable FilterSelect. Name validation mirrors the backend creation rule, rejects an already-listed worktree name, and explains when the default new-branch name collides with an existing branch. Backend filesystem and revision checks remain authoritative.

- [ ] Search and select an available branch; empty selection creates a new branch from HEAD.
- [ ] Invalid/duplicate names and default-branch collisions block submission with an explanation.
- [ ] Occupied branches remain unavailable after refreshing the list.
- [ ] Existing destination, external branch creation and permissions errors still reach backend validation without silent fallback.

Source changes only; runtime and visual validation remain pending.

## Native parent-folder chooser
Added a window-checked, operation-guarded native folder chooser scoped to the main window capability. It returns the chosen path without opening a repository or writing files. The worktree form appends the validated worktree name, keeps manual path editing, handles cancellation, and prevents duplicate chooser requests. Actual creation still uses existing filesystem/revision validation and native confirmation.

- [ ] macOS folder, Windows drive root and UNC parent produce the expected child path; spaces and non-ASCII names are retained.
- [ ] Cancel keeps the prior typed destination; errors are visible and release the busy state.
- [ ] Native chooser does not create folders or modify repositories.
- [ ] Creation still rejects existing/inside-repository destinations and changed repository state.
- [ ] CI compiles the new command and generates its permission manifest; main-window capability enables only this command.

No local compilation or tests performed.

## Sidebar navigation
- Added expandable WORKTREES list matching the reference sidebar entry, using shared ReferenceGroupHeading and ReferenceRow. Gitflow now shares the same heading component.
- Branch/name/path filter, lock/missing status, open-worktree, terminal and Finder/Explorer entries are connected. Management remains the entry for removal/lock/prune; no destructive operation occurs on row selection.
- Reads occur while expanded, with loading/error/reload states and stale async response cancellation. Selected unavailable branches in the creation form retain their actual name instead of looking like the new-branch default.
- Corrected stale native creation confirmation text to describe currently supported Stage/Unstage/Commit writes in linked worktrees.
- TODO: macOS/Windows sidebar navigation, invalid worktree disabled actions, filtering, truncated lists, repository switch during read, operation failure/reload, original-capture visual comparison. No local build/tests run. This change is not included in the active CI run for 80a6436.

## Shared sidebar read scheduling
- Source inspection confirmed `read_worktrees` and `read_gitflow_settings` acquire the same native OperationGuard as writes. Replaced direct sidebar API calls with useSidebarRead through App's existing run gate.
- Reads wait while another app operation is busy, retain successful data across unrelated busy changes, and ignore results for replaced repository revisions/unmounted views. Failure requires explicit reload; no mutation retries are introduced.
- TODO: expand both groups together, switch repositories while reading, mutate while groups are open, collapsed/unmounted completion, read failure then reload. Verify no repeated requests for an unchanged revision and no read/write BUSY collision from these sidebars.

## Removal archive verification evidence

New removal.json records include metadataDigest, captured before movement and bounded by the existing metadata inspector. The second removal preview still verifies the original token before moving checkout/registration. This additive field does not enable restoration; older records lack it and a future restore must not invent verification evidence.

Added a native synthetic regression covering clean checkout archival, exact .git marker and file bytes, matching archived metadata hash, retained branch ref, unchanged main index/HEAD/files and disappeared registration. It has not been compiled or executed locally; CI execution remains required. Next restoration work must validate both reciprocal archive links, original path vacancy, common-repository identity and metadata hash under the operation lease before any no-clobber publication, with durable partial-state recovery. No restore button is enabled by this change.

Added a second native removal regression: inspect a clean worktree, then modify a checkout file or add an external lock before removal. Removal must fail with the checkout contents, registration, lock and main repository index/HEAD/files unchanged. Both new native tests await CI; no local Rust build was run.

## Exclusive archive moves

Extracted the existing clone publication primitive into exclusive_rename. Clone retains its previous error codes. Worktree checkout archival, registration archival and rollback now use the same platform-specific exclusive rename (macOS RENAME_EXCL / Windows MoveFileExW without replace flags), rather than relying solely on a prior existence check. This closes the empty-destination replacement window during rollback. Added native tests for successful movement and refusal of empty/nonempty recreated destinations. Rust compile/runtime checks remain for CI; no local build was run. This is infrastructure for safe restoration, not a completed restore flow.

## Post-move archive validation

Removal now verifies both archive roots/contained directories are real directories, reciprocal link files still name the exact paired archives, and archived registration metadata matches the recorded digest before returning success. Verification failure after movement reports WORKTREE_REMOVAL_APPLIED_VERIFICATION_FAILED with the manifest path; it never retries or deletes evidence. Added a read-only verification regression for altered links and metadata. Native CI remains required; this does not authenticate hostile filesystem contents or implement restoration.

Rollback durability follow-up: if registration movement fails and checkout is exclusively moved back, sync both affected parent directories before reporting rollback durability. The error distinguishes checkout restored from rollback synced, and retains manifest/archives for inspection. TODO: injected metadata rename failure plus parent sync failure; no successful removal receipt may be reported in either case. This path remains unexecuted locally.

## Pruned registration recovery implementation (2026-11-29, unverified)

- Added archive discovery and Restore registration in the shared ReferenceRow menu; original reference inspected: `design/reference/screenshots/official/1bbf40055dbf-gkd-10-5-worktrees-actions.png`. This is FLOE recovery UI, not a claim that GitKraken has the same recovery feature.
- Restores archived registration metadata only, with exclusive destination creation, metadata digest/link checks, branch ownership checks and directory flushes. Existing paths, modified archives and locks are refused. Original manifests remain after restoration.
- No local build or tests run for this batch at the user's request. The main commit skips automatic CI; grouped validation remains pending.
- TODO: compile both native targets and frontend; normal prune/restore/re-prune; malformed manifest/UUID, symlink and lock rejection; competing destination creation; branch already checked out; changed digest; cancellation; read-only and linked session gates; disk-full, interruption before/after the exclusive move and sync failures; UI reload/error preservation.
- Remaining: full checkout-removal backup restoration and resumable partial removal recovery. Registration recovery does not recreate missing checkout files.

## Removed checkout restoration implementation (2026-11-29, unverified)

- Added discovery of paired removal archives and `Restore this worktree` to the shared ReferenceRow menu. Existing official Worktree actions capture remains the composition reference.
- Restoration preserves checkout contents and Git registration, rejects occupied destinations, changed metadata, noncanonical parent paths, broken reciprocal links and branches checked out elsewhere or moved since removal. Detached HEAD objects must still exist.
- Writes a durable attempt record before moving either directory, flushes each move, validates restored registration, then retains a completion receipt. On partial failure, reports exact recovery locations; no blind retry or automatic movement of a possibly externally modified restored checkout.
- Fixed the new prune archive row's required selection callback while connecting the removed archive controls.
- TODO (not run): native/frontend compilation; remove→restore with same/cross-volume checkout; detached HEAD; changed/deleted/occupied branch; occupied target and symbolic-link ancestor; malformed/older manifests; changed reciprocal links; cancel native confirmation; repeated restore; backup edits; permissions/disk-full; process termination at each rename/flush/receipt boundary; partial state display and recovery.
- Remaining implementation: resumable partial restoration/removal and recovery of older archives without metadata digests. Current partial-state failures retain data for manual recovery; do not claim full crash recovery.

## Linked worktree amend (2026-11-29, unverified)

- Added AmendCommit to the linked-worktree action policy. The existing journaled amend implementation already resolves the private index/journal, records its layout owner, preserves original author/parents and writes pre-amend/new-commit recovery checkpoints. No alternate unjournaled write path was added.
- Commit panel now uses the same explicit commit capability for amend selection and submission, including native signed amend where existing linked policy permits it. Existing shared AmendControl is retained; repository capability text lists Amend.
- Reference inspected: official/b645b1dc80a3-amend-box-2025.png. No visual-fidelity acceptance claimed.
- TODO: message-only/staged/root/merge-parent/detached amend in linked worktrees; original author/parents; main and sibling index/worktree isolation; duplicate branch ownership refusal; stale HEAD/index; signing cancellation/failure; disk-full and process interruption at journal/ref boundaries; recovery of exact new OID with owner validation; macOS/Windows. No tests/builds/signing executed.

## Linked signing capability (2026-11-29, unverified)

- Linked worktrees now expose a separate signed-local-write capability based on shared OpenPGP configuration plus their existing private layout/attributes/state/branch-ownership checks. Index-only preparation and explicit signed commit/amend use that policy; ordinary unsigned commits still use the original policy.
- Renderer applies this capability only to staging/commit/amend. It does not enable tag creation or other unsupported linked actions. Native signed write still compares the selected full fingerprint with shared user.signingkey.
- Recovery may use the compatible signing policy to complete an existing exact-OID journal; it does not invoke a signer or create an unsigned replacement. Journals retain private owner/index checks.
- TODO: shared configured key, mismatched key, hooks/filters/per-worktree config refusal, unsigned refusal, private-index isolation, signed amend, cancellation, partial-journal recovery, main/sibling branch ownership, settings changes, macOS/Windows. No tests/builds executed.

## Linked worktree tags (2026-11-29, unverified)

- Enabled lightweight/annotated tag creation and deletion through the linked action allowlist. Explicit signed annotated tags reuse linked signing policy and selected-key checks. Existing shared-reference transactions lock HEAD/current branch/tag, revalidate snapshot and reject duplicate creation. Working tree/index contents are not rewritten by these actions.
- Tag entries in commit context menus, commit details and sidebar plus tag form submission use dedicated tag capabilities; unrelated checkout/branch writes remain disabled. Tags belong to the shared repository and are visible from all linked worktrees.
- Reference inspected: official/b246bbb574a9-delete-tag-context-menu-2025_2x.png. Existing shared menu/dialog styling retained.
- TODO: create/delete in linked and detached worktrees; visibility in main/siblings; no index/worktree changes; signed tags and key mismatch/cancellation; duplicate/stale/external ref change; foreign ref locks; recovery-pending refusal; process termination/ref-write failures; macOS/Windows. No tests/builds executed. Single-ref writes retain the existing transaction behavior; no new crash-recovery journal was added for tag operations.

## Linked worktree branch creation (2026-11-29, unverified)

- Added CreateBranch and CreateBranchAt to linked local actions. Existing ref transaction locks HEAD/current target/new branch, checks freshness and rejects existing names; no checkout/index rewrite is performed. The branch is shared by the repository’s worktrees.
- Toolbar, command palette, commit details/context menu and branch dialog use a separate creation capability. Checkout, rename, deletion and upstream configuration remain under their existing policies. Signing-configured linked repositories still require the ordinary policy for unsigned branch creation.
- Reference inspected: official/75077748e910-create-new-branch-2025.png. Existing shared dialog and menu structure retained.
- TODO: HEAD/selected commit/detached creation, duplicate or invalid name, foreign ref lock, main/sibling visibility with unchanged HEAD/index/files, stale selection, pending recovery, unborn HEAD, ref-write failure/interruption, macOS/Windows. No tests/builds executed.

## Checkpoint branch recovery and signing policy (2026-11-29, unverified)

- Linked worktrees can create recovery branches from retained checkpoints using the existing source-ref/OID validation and locked destination creation. Recovery dialog now uses the branch-creation capability. Existing HEAD/index/worktree remain unchanged; checkpoint source is retained.
- Branch creation from HEAD, selected commit or checkpoint accepts compatible signing-only configuration in both ordinary and linked repositories. These operations reference existing commits and create no unsigned replacement commit. Hooks/filters/layout/recovery restrictions remain.
- TODO: signed-amend checkpoint→recovery branch, main/sibling checkpoint visibility, stale source OID, duplicate destination, foreign locks, missing checkpoint, original HEAD/index unchanged, signing-only settings versus unsupported filters/hooks, macOS/Windows. No tests/builds executed. Existing branch-creation reference and shared RecoveryCheckpointsDialog retained.

## Linked merged-branch deletion (2026-11-29, unverified)

- Enabled deletion of merged branches in linked worktrees via the existing branch context menu and ref transaction. Before removal, checks the main HEAD and every registered linked-worktree HEAD; branches occupied by any worktree are rejected. Existing current-branch and merged-into-current-HEAD checks remain.
- Shared branch-availability helper now resolves the common metadata root for linked callers and checks main-worktree ownership as well. Existing worktree creation callers benefit from the same check. Unsupported submodule layouts remain rejected.
- TODO: deleting merged unused branch, main/sibling/current branch refusal, detached HEAD, unmerged branch refusal, missing/malformed registration, foreign locks, concurrent external checkout/worktree creation, unchanged private index/files, main and linked callers, macOS/Windows. External Git processes can race metadata scans; this is not a cross-process atomic worktree ownership guarantee. No tests/builds executed. Existing branch context menu styling retained.

## Branch ownership policy integration fix (2026-11-29, unverified)

- Split “unoccupied everywhere” (delete/new-worktree/restore) from “unused by other worktrees” (checkout/rename). The preceding main-HEAD ownership check otherwise rejected renaming the current main-worktree branch.
- Current worktree may be excluded only for checkout/rename; main and all sibling registrations are still checked. Rename repeats the ownership check in its plan preparation before and after acquiring locks.
- Linked rename is still not enabled: its metadata journal assumes the main .git layout and requires a separate implementation.
- TODO: rename current main branch, rename branch occupied by sibling, same-branch checkout, delete current branch refusal, detached main/linked ownership, restoration ownership and malformed metadata; concurrent external checkout remains unproven. No tests/builds executed.

## Linked branch rename (2026-11-30, implemented; unverified)

- Enabled Rename branch from the existing branch context menu for supported linked worktrees. Reuses the existing dialog and journaled operation; no new button styles. Reference inspected: official/75077748e910-create-new-branch-2025.png (branch context-menu composition only).
- Branch refs, branch reflogs, config and packed-refs resolve to shared metadata. HEAD, HEAD reflog and rename journal resolve to the current checkout’s private metadata. Journal owner must match the checkout; older main-worktree journals remain readable.
- Recovery discovery includes rename journals and rejects multiple pending linked write journals. Publication/recovery checks both old and new names against other worktree HEADs. Existing index/ref/config locks and guarded metadata publication are retained.
- TODO after implementation batch: native/frontend compile; current/noncurrent/unborn/detached rename; tracking config and packed refs; main/sibling HEAD/index preservation; occupied source/destination and duplicate branch ownership; copied journal owner rejection; legacy main journal; recovery after every publication boundary; disk-full/permissions; macOS and Windows. Existing external-process race limits still apply. No tests/builds run; not released.

## Linked worktree Ignore (2026-11-30, unverified)

- Enabled the existing untracked-file Ignore action for supported linked worktrees, preserving literal-path escaping and tracked-file refusal. Reuses FileGroup’s existing menu; reference inspected: official/2e33171ea3a5-ignore-only_2x.png.
- Temporary publication now uses the checkout filesystem after revision revalidation, so separate-volume linked metadata no longer causes cross-device rename failure. Existing destination contents are checked before preparation and again before publication. Original file and index stay unchanged; .gitignore is not staged automatically.
- TODO: main/linked, separate-volume metadata, special names, existing/absent .gitignore, stale external rules, symlink/permissions/disk-full, cancelled confirmation, unchanged main/sibling files/index, compile both targets. Abrupt termination during preparation can leave a .floe-ignore-* temporary file; do not auto-delete unknown files. External edits racing the final comparison/publication remain a known limitation. No tests/builds run.

## Stop tracking a changed file (2026-11-30, unverified)

- Added Stop tracking file to the existing changed-file context menu. Native approval explains that it stages removal, keeps the working file, requires a commit to finalize and does not add ignore rules. Reference: official/5f6058a20fe2-ignore-untrack_2x.png; combined Ignore + Untrack is not implemented by this action.
- Requires a committed regular file with index OID/mode matching HEAD, refusing staged-only changes, new files, symlinks and missing files. Uses existing index/ref locking, stale revision checks and journaled index publication/recovery. Enabled under supported normal, linked, signing and LFS index-write policies. Existing Unstage restores the HEAD entry.
- TODO: ordinary/LFS/linked files, executable modes, staged-content refusal, new/missing/symlink paths, cancellation/stale revision, unstage/commit, index-only recovery and interruption/disk-full, unchanged worktree bytes and sibling index, native/frontend compile on macOS/Windows. No tests/builds executed. Entry is currently accessible for changed files; an all-tracked-files browser and combined ignore/untrack remain separate work.

## Ignore scope menu (2026-11-30, unverified)

- Added shared context-menu submenu support and a GitKraken-reference Ignore submenu: exact file, all files with its final extension, or its containing directory. Reference inspected: official/b11a59aa951b-ignore-file_2x.png. Existing menu/button styling is reused; visual/runtime parity remains unverified.
- Native scope enum derives escaped rules from the selected opaque file ID rather than accepting arbitrary patterns. File/directory patterns are root-anchored, extension patterns match across directories. Root-level directory scope and absent extensions are rejected. Native approval displays the exact rule and explains that tracked files are unchanged.
- Main and supported linked worktrees share existing stale-state, .gitignore-content, size, filesystem and publication handling. Directory/extension ignore does not remove tracked files or auto-stage .gitignore. Ignore + Untrack remains separate operations.
- TODO: submenu mouse/Enter/ArrowRight/ArrowLeft/Escape and focus return; viewport edges and scrolling; main/linked rules compared against Git check-ignore; nested folders, final extensions, dotfiles, glob characters/spaces; tracked/staged-file refusal; cancellation, stale state, disk/permission failures; existing special-path regressions and macOS/Windows compilation. No tests/builds run.

## Native regression scenarios added — 2026-11-30

- Updated obsolete linked-write refusal cases to exercise still-unsupported checkout/stash actions instead of now-supported branch creation/amend.
- Added public-session linked branch create → noncurrent rename → delete → current rename, checking private HEAD and preservation of current index/main/sibling checkout bytes.
- Added linked stop-tracking → unstage roundtrip, checking worktree-byte preservation and original index blob restoration, plus refusal of staged-only content with byte-exact index preservation.
- These new tests are source additions and have not run. CI run 46316071126 validates the earlier fe853d9 snapshot; it does not contain these new cases. No local Rust build/test performed.

## Recovery and ignore-scope tests added — 2026-11-30

- Added linked branch rename recovery from every metadata-publication prefix (including journal-only and fully-published-before-cleanup states), asserting exact commit target plus private/main/sibling file/index preservation. Added copied-journal owner rejection before reference writes.
- Added directory/extension ignore cases using Git check-ignore as the matching oracle, retaining file/index bytes; added root-directory/missing-extension rejection and literal glob escaping cases.
- These tests remain unexecuted source additions. CI 46316071126 is still testing fe853d9 and excludes these additions. Synthetic saved-prefix recovery is distinct from actual process-kill/power-loss validation.

## Existing untrack menu eligibility (2026-12-03)

Stop tracking now disables for added, deleted and staged change rows as well as the existing capability/revision checks. These states cannot satisfy native requirements for a committed index entry, unchanged staged content/mode and existing regular working file. Native validation remains authoritative for races, symlinks and other unsupported states. Historical tree browsing was inspected but is not wired to this mutation: Session.files registers current status paths, not arbitrary historical tree IDs. Clean-file untrack from a full tracked-file browser remains unimplemented rather than exposing a failing command. TODO: modified tracked file remains actionable, added/deleted/staged rows disabled, unstage then eligibility, linked/LFS configurations and native stale changes.
