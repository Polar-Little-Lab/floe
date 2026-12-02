# Commit and tag signing implementation

2026-11-29 — source only, unverified.

- Added an unexposed GPG signing primitive: explicit absolute executable and full fingerprint, private temporary payload, argument-based invocation without shell, bounded output/deadline/cancellation, detached SHA-256 armor, then verification with a matching VALIDSIG fingerprint before returning. No automatic tool installation, key generation, passphrase IPC or repository-config execution.
- Added an optional signer path to the existing commit/amend writer. Uses libgit2's unsigned commit buffer and commit_signed, then existing journal/ref publication. Ordinary unsigned calls retain their wrapper. Rechecks repository state after signing and preserves original author on amend.
- GPG command/config references inspected: https://www.gnupg.org/documentation/manuals/gnupg/GPG-Commands.html and https://www.gnupg.org/documentation/manuals/gnupg/GPG-Configuration-Options.html. libgit2 Rust API inspected from installed crate source.
- Not exposed in IPC or UI. Remaining: native executable selection/identity pinning, preferences, key discovery, approval and cancellation lifecycle, policy for configured signing, commit command integration, signed annotated tags, verification display, merge/rebase signing policy.
- Tests/builds/GPG execution not run. TODO: missing executable/key, fingerprint mismatch/subkey, pinentry cancel, timeout/output flood, process failure, malformed armor/status, signer cancellation, stale index/HEAD, amend/root/detached commits, journal recovery, macOS/Windows and GPG distribution behavior.

## Executable selection and preferences (2026-11-29, unverified)

- Native file picker selects the installed executable; canonical path, SHA-256 and full public fingerprint are saved in app-local settings with revision checks, process lock and atomic persistence. No arbitrary executable path is accepted from renderer configuration.
- GPG primitive rehashes the selected executable before signing and refuses changed binaries. This is change detection, not OS executable trust verification or a sandbox against concurrent substitution.
- Preferences → Commit Signing exposes shared GPG Program/Browse and fingerprint fields, clear/reload and draft protection. Reference: design/reference/screenshots/official/89ea7e3679a2-gpg-browse-button.png. Explicitly states that commit/tag actions are not connected yet.
- Tests/builds/GPG execution not run. TODO: picker cancel, invalid fingerprint, binary upgrade/removal, stale settings, corrupt file, atomic save failures, missing executable permission, Windows path/reparse handling, native action integration.

## Commit/amend command integration (2026-11-29, unverified)

- Commit options now select explicit GPG signing and open signing settings. Native command accepts only commit/amend actions, freezes saved executable/fingerprint, confirms them, rechecks configuration and uses request-scoped cancellation. No fallback to an unsigned commit.
- Signed and unsigned commit paths share existing mutation policy, operation/index/ref locks and commit journal. The signer checks cancellation through signing/verification; after publication begins, repository state must be refreshed to determine completion.
- UI retains the draft on signing failure/cancel and exposes Cancel signing while GPG/pinentry runs. No actual GPG execution, tests or builds were performed.
- Reference inspected: design/reference/screenshots/official/664663bac725-gpg-icon-2025_2x.png plus existing commit options composition. Signature indicator/verification detail UI is still pending; no icon is shown merely because signing was requested.
- TODO: compile both targets/frontend, root/normal/amend/detached/linked commits, native prompt cancellation, pinentry timeout, wrong key or changed executable, stale index/HEAD/config, cancellation versus publication, signed commit journal recovery and Git signature verification.
- Remaining: signed tags, policies for repositories already configured to require signing, merge/replay/rebase signing, signature detail UI, key discovery and Windows/macOS acceptance.

## Annotated tag signing (2026-11-29, unverified)

- Extended native signed operation to annotated tags and added Sign tag with GPG to the existing tag dialog. Lightweight tags cannot be signed. Native configuration freeze, approval, executable digest, key verification and cancellation are reused.
- Builds the unsigned tag annotation, signs the exact newline-terminated object payload, appends verified armor, writes the signed object, then publishes the existing locked tag ref. Rechecks repository revision after signing; no unsigned fallback. Failure before ref publication may leave an unreachable object.
- Existing tag-name/commit/input checks and exclusive ref creation remain in use. Signing failures preserve entered tag fields. Tests/builds/GPG execution not run.
- TODO: Git verification of resulting tag payload, blank/final-newline messages, unicode identity/message, signing subkey, duplicate/external tag creation during pinentry, wrong program/key, cancel before/after signing, ref update failure and crash, macOS/Windows.
- Remaining: signature inspection UI, configured-signing repository policy, signing merged/replayed commits, broader key selection and platform acceptance.

## Signature presence in details (2026-11-29, unverified)

- Commit details read the gpgsig header; annotated tag details detect signature armor candidates in the complete bounded annotation before preview truncation. Shared SignatureStatus renders presence separately from verification/trust. No green verified badge is inferred from data presence.
- Reference inspected: official/664663bac725-gpg-icon-2025_2x.png. Existing detail layout and shared styling retained.
- TODO: unsigned/signed/malformed objects, forged armor in tag prose, SSH signatures, truncated annotation, stale selection, backend/frontend compilation, actual cryptographic verification and trust UI. Tests/builds not executed. SHA-256 alternate signature headers are not supported by this detection.

## Configured signing repositories (2026-11-29, unverified)

- Added separate signed-write capability. Explicit signed commit/amend/annotated-tag writes may honor canonical signing boolean settings, OpenPGP format and full fingerprint user.signingkey. Selected key must match every configured signingkey entry before the native write.
- Arbitrary GPG executable overrides, SSH/X509 format, short key selectors, hooks, attributes/filters, recovery journals and in-progress operations remain blocked. Ordinary unsigned writes retain their existing policy. No repository configuration is changed.
- Commit/amend and tag UI use the separate capability only when signing is explicitly selected. Signed-only repositories still need pre-staged content: staging/configuration policy integration remains pending. Linked-worktree policy remains unchanged.
- TODO: compile/frontend/native checks; true/false/empty/invalid booleans; duplicate/conflicting keys; key mismatch; selected configuration changes; recovery and merge/rebase state; staged commit/amend/tag; unsigned refusal; hooks/filters and unsupported formats; macOS/Windows. No tests, build or signing executed.

## Staging in signing-configured repositories (2026-11-29, unverified)

- Index-only stage/unstage actions now share the explicit OpenPGP-compatible policy: individual file, all files, reviewed selection, hunk and selected lines. They do not create commit/tag objects or execute signing tools.
- Added Stage/Unstage file to the file context menu with repository/revision guards. Existing FileGroup, DiffView and selection review entry points use a separate staging capability; unsigned commit/amend remain governed by their original capability. Commit panel explains how to choose explicit signing when ordinary writes are blocked.
- Hooks, attributes/filters, incompatible formats/tool overrides, pending recovery and merge/replay/rebase restrictions remain unchanged. Linked worktree policy is unchanged.
- Reference inspected: official/42772526d94f-stage-file-2025_2x.png; shared controls retained.
- TODO: full staged→signed commit workflow, selected hunks/lines, additions/deletions/renames, unstage root commit, stale selection/index/HEAD/config, key mismatch after staging, unsigned rejection, recovery/operation guards, macOS/Windows. No tests/builds executed.

## Recovery under signing configuration (2026-11-29, unverified)

- Ordinary-repository commit-journal recovery now accepts the same compatible OpenPGP configuration as explicit signing. Previously the generic signing read-only policy prevented recovery even after a signed commit had produced a journal. Existing recovery validates the saved exact commit OID, parents/author, target/index and layout ownership; it does not sign again. Other recovery types retain their prior policy.
- TODO: interruption before/after ref publication, changed index/HEAD/config, wrong journal owner, unsupported filters/hooks, foreign locks, corrupt journal, main versus linked worktree. No tests/builds executed.

## Branch management with signing configuration (2026-11-30, unverified)

- Canonical supported OpenPGP configuration now permits branch rename and merged-branch deletion as well as creation, in main and linked worktrees. These reference-only operations create no commit/tag object and invoke no signer. Unsupported programs/formats, hooks and attributes remain blocked.
- Existing branch menu capabilities now use the same reference-management policy. Rename preparation and journal recovery use the signing-compatible policy; branch ownership and merged-only deletion checks remain enforced.
- TODO after implementation batch: configured full key and commit/tag signing flags; normal/linked branch create/rename/delete; rename interruption/recovery; signed-policy rejection cases; occupied/current/unmerged branches; unchanged commit/tag OIDs and absent signer invocation; frontend/native compile on both platforms. No tests or builds executed.

## Verification primitive (2026-11-30, unverified)

- Added bounded, cancellable OpenPGP detached verification using the selected app-local executable and digest check, temporary payload/signature files, no automatic key retrieval and local public keyring. Returns signer/primary fingerprints without claiming author identity or trust.
- Shared status validation with signing self-verification: exactly one well-formed VALIDSIG and no bad/expired/revoked/missing-key/failure status. Added parser rejection scenarios; tests not run.
- Remaining: commit/tag signed-payload extraction, native command/approval, UI result presentation and meaningful missing-key/bad-signature classifications; execution against real valid/invalid/expired/revoked keys on both platforms. Primitive is not yet a user-accessible verification feature.

## Commit/tag verification connected (2026-11-30, partially checked)

- Added bounded immutable-object extraction: libgit2 commit signature/raw signed content, annotated-tag raw prefix and final OpenPGP armor. Rejects unsupported object kinds, oversized objects, absent/non-OpenPGP armor, ambiguous tag markers and trailing content. Added tag-byte extraction rejection tests (not executed).
- Added main-window-only verify_git_signature command, explicit configured-program approval, frozen settings comparison, shared cancellation/timeout guard and existing executable digest validation. No ref/index/worktree writes; no public-key download. Currently requires the existing signing settings including a configured fingerprint even though verification accepts other local public keys.
- Commit and annotated-tag detail views reuse SignatureStatus for verify/reverify and key fingerprints; validity is explicitly separate from author identity/trust. Results are scoped to repository session plus immutable object OID. Original commit GPG reference inspected: official/664663bac725-gpg-icon-2025_2x.png. No visual fidelity claim.
- `npx tsc --noEmit` passed. Filtered Vitest invocation selected the existing API permission contract test only (1 passed); SignatureStatus/TagDetailDialog test files do not yet exist. Actual GPG execution, renderer interactions, native compilation and invalid/missing/expired/revoked key outcomes remain pending. Existing CI 46316489376 targets 59ff501 and does not include this integration. Verification failure currently uses generic GPG failure text; detailed outcome classification remains unfinished.

## Verification failure classification (2026-11-30)

- Verification now retains bounded machine-readable GPG status even on nonzero exit, distinguishes absent local public key, revoked/expired key, expired/bad/unreadable signature and other verification errors. Signing still rejects failed subprocesses. Verification requires both one valid status and successful process exit; failed-exit output cannot authorize a valid result.
- Added native parser/process-result scenarios (not executed). Added rendered SignatureStatus assertions for unverified presence, explicit action, unsigned action absence, key fingerprints and identity/trust limitation. `npm test -- src/SignatureStatus.test.tsx src/api-permissions.test.ts`: 4 tests passed in 2 files. These do not exercise real GPG or browser interactions.
- CI 46316489376 remains in progress on the older 59ff501 source. This classification and commit/tag UI integration are not covered by that run.

## Verification cancellation UI (2026-11-30)

- Connected the active verification request to commit/tag SignatureStatus: progress text, enabled Cancel verification and disabled duplicate Verify action. Separate verification request state avoids routing status to the commit-signing form. Cancellation targets the shared native request registry; approval dismissal and worker cancellation remain distinct.
- `npx tsc --noEmit` passed; SignatureStatus/API permission tests passed (5 tests, 2 files), including enabled cancellation during busy state. These are render/source checks, not actual subprocess cancellation or interactive UI acceptance. Native cancellation, timeout, repository switching and modal interactions remain TODO.

## Verification-only GPG setup (2026-11-30)

- GPG preferences now accept an empty fingerprint to configure only the executable for local-public-key verification. Nonempty fingerprints still require full 40/64-digit hex. Existing settings format is retained; no keys/tools are installed.
- Signing rejects missing fingerprints both before native approval and inside the GPG signing primitive; no fallback/default signing key is selected. Verification still validates the executable path/digest and accepts the signature’s local public key independently of the signing-key preference.
- Updated existing settings text/placeholders using shared fields; inspected official/89ea7e3679a2-gpg-browse-button.png. `npx tsc --noEmit` passed. Added native empty/full/short key policy and no-key signing rejection tests, not run. Runtime settings save/reopen, verification without a secret key and signing refusal remain pending on both platforms.

## Verification outcome display (2026-11-30)

- Commit/tag details now show last-check time and object-scoped failure text. Starting a recheck clears previous success; failure/cancellation stores the failed attempt, not the earlier valid fingerprint. The shared display also refuses a success claim if given an error alongside a prior result.
- `npx tsc --noEmit` passed and SignatureStatus tests passed (5 cases). These assertions cover rendered state, including failed recheck overriding old validity, not real GPG execution or browser event behavior. No local build.

## Explicit merge-commit signing (2026-12-01, native unverified)

- Added signer injection to the existing two-parent merge publication path, including ContinueMerge from a resolved app draft. Signed payload contains the same merged tree, message and both parents. Signature failure returns before checkout journal/ref/worktree publication; revision is rechecked after signing. Recovery reuses the journal’s exact signed OID and may use the supported signing-config policy.
- Native signed-command allowlist and frontend API now include mergeCommit/continueMerge. Merge preview exposes an explicit signing checkbox and cancellation; the checkbox component is shared with ordinary commit options. Reference inspected: official/b0282299fb62-merge-options_2x.png for merge controls, alongside previously inspected GPG references. No UI parity claim.
- `npx tsc --noEmit` and existing merge-preview/API tests passed (7 tests, 2 files). Native compilation, real GPG, cancelled signer, stale revision after pinentry, two-parent signature extraction and interrupted signed merge recovery remain TODO.
- Limits: existing preview/start-conflict policy may still block repositories with signing configuration; linked merge, externally-started merge signing, replay/rebase signing and automatic signing remain incomplete. Existing blockers were not bypassed to enable the checkbox. No local build.

## Signed merge transaction scenarios (2026-12-01)

Added native Session-level tests for exact payload/signature extraction and both-parent preservation using a synthetic signer, plus signer cancellation preserving HEAD/index/worktree and leaving no checkout journal or index lock. These test transaction wiring, not cryptographic validity. Native execution remains pending; no local build/test performed.

## Configured signing merge flow (2026-12-01, native unverified)

- Merge preview now marks compatible nonlinked signing-policy repositories as requiring signing instead of treating that policy alone as a general blocker. Other policy failures and dirty/conflict conditions remain blockers.
- Merge draft start/resolution/abort and fast-forward may use the signing-compatible policy because they create no unsigned commit. Final unsigned merge actions remain rejected; signed actions use the selected-key check. Preview preselects and locks required signing and disables submission when signing is unavailable.
- Expanded native signed-merge test to include configured commit.gpgsign/full key, preview capability and unsigned refusal; not executed. Typecheck and existing merge/API tests passed before the additional required-signing render case; final targeted check follows. External/linked merges and replay/rebase signing remain incomplete.

## 2026-12-02 — External merge signing implementation

ContinueExternalMerge now supports the native signed-write approval/configuration/cancellation path. The merge commit signs the exact two-parent commit buffer, rechecks repository revision after signing, and records the resulting object in the existing roll-forward journal. Signing-compatible policy allows staging external resolutions and abort; unsigned completion remains blocked when ordinary writes are blocked by signing settings. Recovery accepts the signing-compatible policy for merge-finish journals.

ExternalMergePanel reuses SigningOption and exposes cancellation. Reference inspected: `design/reference/screenshots/live/026-merge-conflicts.jpg`; this incremental control wiring does not establish complete visual parity.

Deferred verification: signed two-parent payload; configured-key mismatch; cancellation preserves HEAD/index/MERGE_*; repository metadata changed during pinentry; interruption at every merge-finish checkpoint; recovery retains exact signed OID; UI required-signing and cancellation; macOS/Windows regression and real GPG key execution. Linked-worktree merges and LFS merges remain unsupported. No tests or builds were run for this implementation batch. The earlier local build predates these changes.

## 2026-12-02 — External merge draft continuity

External merge inspection now provides the current HEAD OID and bounded UTF-8 MERGE_MSG with default Git comment cleanup. The existing message field starts from that draft, preserving custom merge subjects/body instead of replacing them with generic text. React draft identity includes repository, HEAD, and incoming heads so switching repositories/merges resets message, identity overrides and signing selection; staging within the same merge preserves edits. Oversized drafts are shown without truncation and completion is disabled until shortened.

TODO: custom message/body and comment cleanup; absent/empty MERGE_MSG; oversized and invalid UTF-8 message; draft preserved after staging and signing cancellation; switching repositories/HEAD/incoming heads resets draft. UI reference remains `design/reference/screenshots/live/026-merge-conflicts.jpg`; rendered parity and macOS/Windows execution remain unverified. No build/test run for this batch.

## 2026-12-02 — Grouped verification started

TypeScript check and existing frontend suite passed (223 tests / 63 files) at 755ae7d. These do not establish interactive UI or real GPG acceptance. Added synthetic external-merge tests for configured signing refusal of unsigned completion, cleaned MERGE_MSG, exact signed payload and parent preservation, and cancelled signer preserving index/merge metadata/worktree. Native execution pending CI; fake armor tests cover transaction plumbing, not cryptographic verification.

Follow-up regression coverage: external merge interruption points 0–4 now run both unsigned and with synthetic signatures under signing configuration, verifying recovery retains the journal's exact signed object. A signer callback that changes MERGE_MSG must produce STALE_STATE without changing HEAD/index or creating a finish journal. These additions postdate CI 46895638827 and remain unexecuted until the next grouped run.

CI 46895638827 stopped at test compilation on both platforms: the new signature assertions used ambiguous `as_ref()` inference. Replaced those assertions with explicit byte slices, including the follow-up recovery assertion. No native tests ran in that CI attempt. A new grouped run must cover the correction and follow-up recovery tests.

## CI fixture configuration correction (2026-12-02)

CI 46896992566 at 377dbeb ran native tests: macOS 615 passed / 2 failed / 8 ignored; Windows 561 passed / 2 failed / 3 ignored. Both failures occurred while setting commit.gpgsign on the deliberately read-only configuration returned by repository::open, before exercising signed merge completion/recovery. Tests now write only their synthetic .git/config directly. The newer combined LFS/signing fixture had the same setup error and is corrected too. Production isolated configuration remains unchanged. Re-run via grouped CI; no local build or native test claimed.
