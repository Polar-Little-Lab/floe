# Git LFS implementation status

Reference: https://github.com/git-lfs/git-lfs/blob/main/docs/spec.md (inspected 2026-11-22). Standard cache layout is lfs/objects/<first two>/<next two>/<SHA-256> under the shared Git directory.

## Implemented source, not runtime-verified
- Existing file viewer identifies canonical and legacy v1 pointer text.
- Native file-content reads now inspect the standard local object cache: missing, unavailable/unsafe path, size mismatch, hash mismatch, present but unverified, or verified bytes. This does not invoke git-lfs or install any tool.
- Reject non-directory/symlink cache components and non-regular/symlink object files under the existing repository filesystem policy. Only lowercase SHA-256 pointer IDs form paths. Custom/global storage is not searched.
- Verify size and SHA-256 up to 16 MiB; larger files report size-only presence. Never imply that this bounded inspection implements checkout or establishes future object integrity.

## Remaining required implementation
- Batch-wide fetch/pull/push orchestration. Single-object Batch/download/upload/verify are connected below; runtime verification remains pending.
- Checkout with destination/content preflight, backup/recovery journal, streaming data, executable mode and revision handling.
- LFS track/untrack attributes and staging semantics; do not bypass the current unsupported-filter write policy.
- Remote lock listing, acquire/release with ownership and stale-state handling.
- Custom storage/extensions policy, linked-worktree behavior, cancellation, disk-full and interrupted-operation recovery.

## Validation TODO
- Canonical/legacy/malformed pointers, unknown keys and oversized numeric values.
- Missing cache/object, empty object, correct object, wrong size/hash, >16 MiB object.
- Symlink/reparse/cache-directory substitutions, permission denial, object changed during inspection, linked repository common directory.
- Non-pointer file behavior and file-content response compatibility on macOS and Windows.

No local build or tests were run. Native inspection is later than the active preview.8 CI source at dafa0df.

## Basic-transfer protocol boundary
- Added single-object download/upload batch request encoding and response validation based on https://github.com/git-lfs/git-lfs/blob/main/docs/api/batch.md.
- Requires matching SHA-256 ID/size and basic/sha256 transfer, distinguishes omitted upload actions (already present) from missing download actions, validates HTTPS action URL authority/path while retaining signed queries natively, bounds response/header sizes, rejects unsafe transport headers and duplicate case-insensitive names. Action values are sensitive and are not Debug/Serialize types.
- This parser is not yet connected to HTTP/UI. It grants no network access. Before use, the orchestrator must authorize each endpoint, bind credentials to it, validate expiry at send time (including full expires_at timestamp), stream and verify bytes, and publish atomically. Never forward a batch credential to another host or automatically retry an upload.
- TODO: mismatched/duplicate objects, non-basic transfer, server object errors, upload already present, missing download action, signed query, unsafe/duplicate headers, header/response limits, expired actions and full timestamp interpretation. No tests executed.

## Streaming cache publication
- Added a reusable native cache writer accepting a bounded-by-object-size reader, a cancellation callback, and a validated object identity. It uses 64 KiB chunks, detects short/extra data, verifies SHA-256, syncs the temporary file, and publishes without replacing an existing object.
- Existing/concurrently published objects must pass size/hash verification. Failure/cancellation drops the temporary file on normal unwinding; corrupted existing objects remain untouched. No worktree/index/ref mutation is performed.
- Reuses validated shared Git layout and rejects link/non-directory cache components. The repository's existing filesystem policy remains necessary; this is not a sandbox against concurrent hostile filesystem replacement.
- Not wired to HTTP/commands yet. Crash leftovers with the `.branchdesk-lfs-` prefix may remain; journal-based cleanup is still required. Windows power-loss directory durability remains unverified, consistent with existing sync_dir behavior.
- TODO: empty/large/chunked streams, early EOF/extra byte/hash mismatch, interrupted reads/writes, disk full, cancellation before/during/after verification, publication collision with valid/corrupt object, sync failure after publication, symlink/reparse paths, process termination. No local build/tests run.

## Action URL expiry
- Batch action parsing now creates a native monotonic deadline from expires_in, or a strict uppercase, second-precision RFC3339 expires_at when the relative field is absent. Relative expiry takes precedence as required by the Batch API.
- Added a request-time ensure_current guard for the upcoming transport. Reject malformed date/time/offset, impossible calendar dates, expired actions and unsupported leap-second timestamps; no URL/header values are reflected in errors.
- Existing endpoint-bound TransportCredential must remain bound to its exact approved URL; a transfer action on another host cannot inherit the batch credential. Transport integration remains pending.
- TODO: leap years, invalid month/day, UTC/positive/negative offsets, boundary expiry, precedence, elapsed monotonic deadline, malformed/non-ASCII timestamp, clock changes after parsing. No local build/tests executed.

## Native Batch/download transport primitives
- Added HTTPS-only Batch POST and object GET functions using existing endpoint-bound native credentials. Clients disable redirects, retry, proxy and Referer, with connection/whole-request timeouts. Errors expose status codes, not response bodies, signed URLs or tokens.
- Batch response size is bounded before protocol validation. Download checks exact separately approved action URL, expiration, credential/header conflicts, content encoding and declared length, then streams into verified cache publication.
- Batch credentials are not implicitly passed to object actions. Signed-query actions can use server-supplied headers; the existing credential binding continues rejecting query URLs rather than widening authentication scope.
- These functions are not yet reachable from a command/UI; no network request was made during development. Native access prompts, repository revision/operation ownership, cancellation wiring and progress remain necessary before enabling downloads. Upload/verify and checkout/locks still remain.
- TODO: scoped authentication, cross-host action approval, redirects, 401/403/429/5xx, oversized JSON, signed URLs, expired action, compressed response refusal, length/hash mismatch, timeout/cancel, disk full and atomic publication. No local build/tests executed.

## Single-object download integration
- File Content → Download LFS object opens a shared inline form using existing controls. An explicit HTTPS LFS base endpoint is required; no guessed endpoint, external analysis tool or git-lfs installation.
- The native command owns the operation gate, validates repository revision and object identity, confirms Batch and exact object destinations separately, and streams into the verified cache. Batch credentials are not forwarded to transfer actions. Signed URL/header authorization stays native.
- UI distinguishes cancellation, verified creation, verified existing object and failure. Duplicate submission is blocked; a failed attempt requires an explicit cache refresh before retrying. The latest cache inspection is labeled separately from the transfer result.
- Checkout is not performed. Byte progress, batch-wide actions and crash-leftover cleanup remain unimplemented. Cooperative in-flight cancellation is now connected below; native dialogs must still be dismissed and blocked network reads are bounded by timeout.
- GitKraken reference inspected: `../screenshots/official/0519f9b00328-lfs-actions-2025_2x.png` (LFS toolbar action menu). This file-scoped form is an implementation entry point; the reference's repository-wide fetch/checkout/pull/push/prune menu remains outstanding. No claim of full visual parity.
- TODO: file-view action visibility and disabled states; endpoint validation; cancel either prompt; private/public and cross-host objects; signed URL expiry during prompt; duplicate clicks; switching files while pending; existing corrupt/valid object; stale revision; timeout, disk full and process termination. Execute on macOS and Windows via isolated fixtures. No local tests/build or network transfers executed.

## Cooperative download cancellation
- Each download has a unique request ID. A native registry owns its cancellation flag and drops the active entry on completion/unwinding. Late IDs cannot cancel a different subsequent request.
- Cancel IPC validates the main window but deliberately does not acquire the operation gate held by the transfer. The original gate remains held until the worker actually exits; requesting cancellation does not enable concurrent writes.
- Cancellation is checked before/after authorization and Batch response, before the object request, after a blocking response/read, between chunks and before atomic publication. Normal cancellation discards the temporary file. Once publication succeeds, the outcome stays completed; cancellation does not delete an existing verified object.
- UI reports requested vs completed cancellation separately. Network reads may wait until the request timeout; native dialogs are not forcibly dismissed. Late IPC responses cannot overwrite another request's status.
- TODO: cancel before worker entry, native dialogs, Batch wait, GET headers/body, hash verification, sync/publication boundary; stale request ID and rapid cancel/retry; blocked request and timeout; normal temporary-file cleanup; frontend unmount; application close while cancellation is pending. No local tests/build executed.

## Refresh and retry in the file viewer
- Added Refresh cache status using the existing revision-scoped file-content read. It updates the same viewer only if the original content is still selected, so a delayed result cannot replace a newly selected file.
- Refresh re-reads the pointer and bounded cache status; it never contacts the server or changes files. Its successful completion re-enables explicit download retry without closing the file. A refresh error keeps the previous attempted state and is shown even with the download form collapsed.
- Large-object inspection remains size-only above 16 MiB; the separate successful transfer result still records full streaming hash verification performed during download.
- TODO: refresh after success/cancel/failure, changed pointer, deleted file, stale repository revision, file switching during refresh, repeated refresh clicks and global busy ownership. No local build/test executed.

## Single-object upload and server verification
- Added upload to the shared `LfsTransferForm`, using the existing FilterSelect and native authorization flows. Batch, upload and optional verification destinations require individual approval; no Batch credential is forwarded. No Git branch/index/worktree write or analysis-engine installation occurs.
- Source cache bytes are copied into an anonymous temporary file while checking exact size/SHA-256. Upload streams this frozen copy with Content-Length; memory is bounded, but temporary disk space equal to the object is required. No remote write starts before local verification completes.
- Implements Basic PUT and optional verification POST following [the upstream Basic Transfer API](https://github.com/git-lfs/git-lfs/blob/main/docs/api/basic-transfers.md), inspected 2026-11-22. Uses the existing reqwest 0.13.5 [sized streaming body](https://docs.rs/reqwest/0.13.5/reqwest/blocking/struct.Body.html#method.sized). Redirects/retries remain disabled. Remote already-present, upload accepted and verification completed are distinct UI outcomes.
- Cancellation before PUT is safe cancellation. Interruption after PUT starts is an unknown remote outcome; a completed upload with cancelled/failed verification is explicitly verification-pending. Neither condition is silently retried. The form requires acknowledgement of remote-state review before enabling another upload; the durable journal described below now also enforces this across restarts.
- Reuses request-scoped cancellation. Blocked native dialogs/network calls still require dismissal or timeout. Verification response success takes precedence over a late cancellation; no remote deletion is attempted.
- TODO: cache missing/corrupt/source modified during snapshot; temporary disk exhaustion; anonymous/private Batch; remote already-present; independent signed/authenticated PUT/verify hosts; expired verify URL before and after PUT; zero/large objects; early server success; 200/201/204 upload responses; verify failure; cancel/timeout before/during/after PUT; restart with ambiguous remote outcome; byte progress and durable recovery journal. No local build/tests or remote upload executed.

## Durable upload outcome and explicit review
- Before object PUT, save and sync `branchdesk-lfs-upload.json` in the shared Git directory, using atomic publication and the existing OS-owned common-repository operation lease. The lease remains held through PUT and verify, excluding other FLOE processes/worktrees; it is released by the OS on process exit.
- Record only UUID, object SHA-256/decimal size, canonical base endpoint without query/userinfo, verification requirement and status. No signed action URL, authorization header or credential is recorded.
- Pending survives interruption; accepted is written after a successful PUT, verified after successful optional POST, and notSent for confirmed cancellation before PUT. Failure to persist an outcome is reported separately from remote success. Pending and accepted-with-required-verification block new uploads natively; malformed records also block rather than being overwritten.
- File-content inspection loads the shared last-upload record. The transfer form reloads it after an upload attempt, shows unresolved outcomes even after reopening, and provides native-confirmed acknowledgement. Acknowledgement changes only the local record to reviewed, never resends/deletes remote bytes or claims remote verification.
- A lease/record ID check prevents acknowledging an active or replaced record. Terminal/reviewed records may be replaced by the next explicit upload. This is a single latest-outcome record, not an audit history. Preflight errors before journaling still use the form's local retry acknowledgement.
- TODO: kill before/after intent sync, during PUT, after server acceptance/before local status, during verify; disk full at each save; stale acknowledgement ID; two processes/linked worktrees; invalid/symlink record; record changed externally; Windows directory durability/power loss; file switching while automatic record refresh completes. No local tests/build executed.

## Remote observation for interrupted uploads
- Last recorded upload now offers Check server status. The native prompt uses the recorded canonical endpoint and object identity, not the editable transfer form values. It sends only an Upload Batch metadata request; returned PUT/verify actions are discarded and object bytes are never resent by this check.
- Persist the server's already-present vs upload-requested response with a timestamp under the common operation lease. Re-read the full expected record before saving so a stale check cannot overwrite another operation's result. No action URLs or headers enter the record or renderer.
- Existing records without an observation remain readable. A failed/cancelled check does not replace prior evidence. Observations remain separate from pending/accepted/verified state: the server's claim is not an independent byte/hash check and does not automatically acknowledge an unresolved upload or authorize retry.
- Native-confirmed review remains available after observing the result. Record display is available in the pointer file view and the repository-wide recovery entry point described below.
- TODO: existing/missing/upload-requested object, auth refusal, malformed response, stale record after native prompt, concurrent process lease, disk-full while saving observation, old-record migration, repeated check with changed response, rejected network request and no object PUT/verify side effects. No local build/tests executed.

## Repository-wide LFS recovery entry point
- Added an LFS dropdown adjacent to Terminal, following the observed GitKraken toolbar/menu placement (`../screenshots/official/0519f9b00328-lfs-actions-2025_2x.png`). Checkout/pull/prune-all entries remain disabled; Fetch all and Push all are connected to the current-index batches described below. Upload recovery opens a working dialog; the command palette exposes the same entry point.
- The dialog reads the shared durable record without requiring the original pointer file to exist or be open. It supports reload, native-authorized server observation and native-confirmed review, using the same LfsUploadRecordView component as the file transfer form.
- Added a reusable ToolbarActionMenu with keyboard navigation, Escape/focus return, outside-click closure, disabled items and existing design tokens. No claim of full visual parity without rendered comparison.
- Reads remain bound to the opening repository revision. Stale repository errors require closing and refreshing the repository; the panel does not silently replace the active snapshot or clear existing file/draft state. Record action buttons are disabled after errors until reload.
- TODO: toolbar and command palette entry, missing/corrupt record, original file removed, worktree-shared record, keyboard menu/dialog focus, no duplicate initial read, busy gate, stale revision and failed reload, repository close/switch while the panel is mounted. No local build/tests executed.

## Current-index object inventory
- Repository LFS panel now lists recognized pointer blobs from regular stage-zero index entries, including unchanged tracked files. Scan in pages of 1,000 index entries; inspect ODB header before reading a candidate (<1,024 bytes), exclude conflict stages/symlinks/gitlinks/intent-to-add, count undisplayable UTF-8 paths, and recheck repository revision after reading.
- Page-local path filter and previous/next controls explicitly describe their scan range. Unstaged pointers and other revisions are outside this index view; empty pages do not imply no pointers in remaining pages.
- Selecting a pointer performs the existing bounded local cache inspection. The same LfsTransferForm provides explicit endpoint download/upload, scoped cancellation, cache/record refresh and recovery operations. No external git-lfs/REA/Ghidra tool is used or installed.
- Record-read failures are separate from inventory errors: downloads remain possible, but uploads are blocked by the malformed/unreadable journal. A repository-wide reload clears selection to avoid acting on a stale pointer.
- TODO: unchanged/staged pointers, duplicate object IDs at different paths, page boundaries and empty middle pages, filename encodings, stage conflicts and modes, oversized/non-pointer blobs, changed index during scan, selection/transfer/cancel/refresh, malformed journal alongside valid inventory, both platforms. No local build/tests executed.

## Whole-index object catalog
- Added an explicit cancellable scan through every current-index page, keeping the repository revision fixed. Report progress and publish a complete catalog only after the final page succeeds. Cancellation, changed page totals, invalid offsets and failures never produce a complete inventory label.
- Group identical SHA-256 objects across paths; conflicting declared sizes are rejected. Search all collected paths; render groups in 200-object pages with bounded path expansion. The first path supplies the displayed pointer metadata.
- Bound the collected catalog to 20,000 pointer paths / 16 MiB of path-and-pointer UTF-8 data; exceeding this produces an explicit error and leaves the existing paged view available. Non-UTF-8 path omissions are counted. This is a current-index catalog, not history-wide enumeration or automatic bulk transfer.
- TODO: multi-page empty scans, duplicates across boundaries, conflicting sizes, cancellation between/during reads, changing revision, limits, global filtering and object pagination. No local tests/build executed.

## Fetch all current-index objects
- Enabled the reference-position LFS Fetch all menu entry. It opens the repository panel and scans the current index; network requests begin only after entering an LFS endpoint and explicitly starting the fetch. This is not history-wide fetch or automatic checkout.
- The queue uses the complete deduplicated catalog, including paths hidden by a UI filter. Existing native server/action approvals remain required for each object. One frontend operation gate owns the queue; native per-object commands still validate repository revision and exact credential scopes.
- Show completed/downloaded/already-cached counts and the current path. A cancelled/failed object stops the queue before another request. Stop requests cancel the active native request and prevent the next object; normal component teardown does the same. Requests blocked on native dialogs/network reads retain the documented cancellation delay.
- Completed cache objects are retained. New fetch is an explicit action from the existing scan and re-verifies existing bytes; no automatic retry/resume or claim of rollback. A catalog-limit/scan failure does not enable whole-index fetching.
- TODO: deduplicated objects, zero/one/multiple objects, cancellation in/between requests and after final success, failure on object N, cache retained after interruption, stale revision, native prompt cancellation, component teardown, new fetch after failure, path filter scope, no checkout/index/ref changes. No local build/tests executed.

## Push all current-index objects
- Generalized the existing queue into LfsBatchTransferPanel, shared by fetch and push with the existing FilterSelect. The LFS Push all menu opens a whole-index scan with upload selected. It uploads deduplicated objects already in the standard cache; it does not push Git refs or scan all history.
- Each object goes through native snapshot/hash verification, separate endpoint approvals, durable upload intent and optional verification. Queue counts uploaded, server-verified and already-present outcomes separately. Stop, failed/uncertain upload and verification failure prevent the next object from starting.
- Reload the durable upload record after any batch result. Unresolved/unreadable records disable another upload batch; the native gate independently enforces review. Download remains available. Completed remote writes are not rolled back, and retry is always explicit.
- TODO: mixed already-present/upload/verify results, missing cache object after earlier success, cancellation before/during/after PUT, uncertain outcome on object N, record-write failure, native review followed by new batch, switching fetch/push mode after completion and hidden-filter paths. No local build/tests executed.

## Catalog path filtering correction
- Replaced the first-200-path cutoff with LfsObjectPaths: filter across every collected path before paginating the matching paths in groups of 100. Objects with a match beyond the first 200 paths now expose that matching path instead of only their unrelated leading paths.
- Keep rendering bounded and reset path pagination when the object/query changes. Clarified scan cancellation when no previous index page was loaded through the toolbar shortcut.
- TODO: a shared object with >200 paths, match only on the last path, case-insensitive filter, query change from a later path page, expanding multiple groups, and cancelled initial toolbar scan. No local build/tests executed.

## Checkout preflight inputs
- Added a read-only preview for a selected indexed LFS path. It validates repository revision, normalized/non-symlink path policy, regular stage-zero index mode, absence of conflict stages, bounded pointer blob and exact expected object ID/size.
- Reports exact pointer bytes, missing working file, differing bytes or unsupported file kind, plus index blob ID, executable mode and bounded cache inspection. A differing file may already be hydrated or locally modified; preview never treats it as safe to overwrite.
- Recheck repository revision after collecting the preview. No backup, file replacement, index write, network operation or permission change is performed. The UI explicitly leaves checkout execution unavailable.
- Required continuation: transactional streaming replacement, durable before/after record, recover/finish rules, ownership and lease checks, no-clobber missing-file creation, filter-specific write-policy handling, and full object verification immediately before publish. The preview is not execution authorization and must be revalidated at write time.
- TODO: exact/missing/modified/hydrated working file, symlink/directory/ancestor substitution, conflict stages, changed pointer or index revision, unsupported modes, absent/corrupt/large cache, executable flag and both platforms. No local build/tests executed.

## Unexposed checkout staging primitive
- Added internal preparation of a verified cached object into a private temporary directory while holding the repository operation lease. Capture the exact indexed pointer backup, original mode and a manifest; recheck revision, pointer bytes and mode before returning preparation. Share the hash/size-checked streaming copy with upload snapshots.
- This helper has no IPC entry point and performs no worktree replacement. Checkout execution remains disabled pending transaction publication, Git locking, filter policy and recovery integration. Normal drops remove temporary preparation; process-kill leftovers still need explicit recovery/cleanup design.
- TODO: absent/corrupt cache, insufficient space, cancellation, stale index, modified pointer/mode, preparation cleanup and interrupted process recovery on both platforms. No local builds or tests executed.

## Upload record ownership correction
- Revalidate that journal publication still targets the common repository protected by the operation lease, including after a remote operation. Refuse publication if linked-worktree/common-directory mapping changed.
- Outcome transitions compare the complete prior record instead of only ID/status, preventing silently overwriting changed object, endpoint or observation fields.
- TODO: change the common-directory mapping while awaiting an upload response; replace same-ID/status record fields; verify publication is refused and no retry occurs. No runtime tests executed.

## Fetch cache fast path
- Before any Batch request or network credential prompt, streaming-verify an existing standard-cache object at full size/SHA-256. Return already-present only after repository revision and cancellation are checked again. This makes explicit batch restarts reuse successfully downloaded objects without contacting the server.
- Missing cache paths proceed to the existing download flow; corrupt objects, unsupported directory/file kinds and unreadable paths fail without overwriting them or contacting the remote.
- TODO: offline cached fetch, mixed cached/missing batch, large object cancellation, zero-byte objects, corrupted bytes/size, symlink paths and revision changes during hashing. No runtime tests executed.

## Checkout transaction implementation (2026-11-29, not exposed or verified)

- Added durable publication/rollback implementation on top of streamed cache preparation. It persists a record before any worktree change, preserves pointer bytes and mode, rechecks index identity and working bytes, moves the original to the record, and publishes hydrated bytes without replacing an existing path.
- Recovery restores the pointer or original absence only when the current bytes match the known state; local edits and unsupported files are refused. Completed/rolled-back records remain archived for inspection. Cache data, index and refs are not rewritten.
- Corrected pointer-backup mode preservation in preparation.
- This is native transaction code, not a finished checkout feature: command/native confirmation, repository pending-operation gates, recovery UI, cancellation integration and history cleanup are still required before exposing execution. The existing preview remains the only checkout action in the app.
- Tests/builds not executed. TODO: compilation, pointer/missing file, executable/read-only mode, changed index, changed original, concurrent destination, cross-volume hardlink refusal, staged-file tampering, local edits after hydration, disk full, termination at each move/link/sync/archive boundary, recovery repeat, linked-worktree policy and unsupported LFS filter policy. Preserve existing read-only checks; do not enable the feature by bypassing filter policy.

## Single-file checkout command/UI integration (2026-11-29, unverified)

- Connected explicit Checkout this LFS file in the LFS objects window to native confirmation, operation ownership and request-scoped preparation cancellation. Native code rechecks the snapshot, indexed pointer, local bytes, mode and cache before publication.
- Pending LFS journals participate in repository recovery state and block subsequent normal writes. The common Recover interrupted operation action invokes guarded LFS rollback without leaving a new Git marker lock. The LFS window exposes this action and refreshes application state after success/failure.
- Indexed LFS working files now contribute a streaming content digest to repository snapshots instead of hitting the ordinary text-file memory/size limit. Ordinary files retain existing limits.
- Original reference inspected: `design/reference/screenshots/official/0519f9b00328-lfs-actions-2025_2x.png`. Existing LFS entry point/shared inline controls are reused. This does not establish full menu parity: Checkout all and combined Pull remain incomplete.
- Existing read-only/filter restrictions are intentionally still enforced; linked worktrees and repositories rejected by unsupported filter policy do not become writable merely by selecting Checkout. Full standard LFS attributes/filter support remains required.
- Tests/builds not run. TODO: IPC registration and frontend/native compilation; confirmation cancel; preparation cancel vs publication; full hash verification for objects over 16 MiB; large-file snapshot refresh; recovery after restart; repeated recovery; local edits; stale index; executable mode; inaccessible cache; pointer/missing path; cross-volume failure; UI state after partial write and failed refresh; all macOS/Windows durability cases from prior sections.

## Whole-index checkout orchestration (2026-11-29, unverified)

- LFS objects window now offers Checkout all indexed LFS files after a complete scan. It expands shared object groups to every path, carries each successful native snapshot into the next request, and reports per-file outcomes.
- Preview recognizes already-hydrated files by full object hash/length and executable-mode agreement. Those files are skipped; pointers and missing files use native confirmed transactional checkout. Changed files and unavailable caches stop the queue.
- Stop uses request-scoped cancellation and prevents subsequent files. Failure/confirmation cancellation stops without rolling back earlier completed files. No automatic retry. The UI keeps counts and displays the last 200 path results.
- Omitted non-UTF-8 paths prevent claiming or starting whole-index checkout. Original LFS action-menu capture from the prior integration remains the reference; the existing shared inline controls are reused.
- Tests/builds not run. TODO: duplicate-object multi-path checkout, already hydrated executable mode, 0-byte object, mixed pointer/missing/edited states, stale snapshot during batch, cache hash mismatch, native cancel, stop during preview/preparation/publication, refresh failure, partial write recovery, filtered-out paths, more than 200 results, non-UTF-8 omissions, both platforms.
- Combined remote Fetch + Checkout (Pull), native batch confirmation/progress, standard attribute/filter support and remote locks remain incomplete. Existing read-only/filter policy is unchanged.

## Combined Pull and toolbar entry points (2026-11-29, unverified)

- Enabled existing GitKraken-reference Checkout all / Pull all toolbar entries, opening a complete index scan with the corresponding operation selected. Existing shared FilterSelect and inline form controls are reused.
- Pull reuses the checkout queue: preview each path, fetch missing cache objects through the existing approved transfer, re-preview after network activity, then explicitly confirm native checkout. Snapshot advancement, per-file results and cancellation are shared with checkout.
- Corrupt cache entries and locally edited files stop the operation; no silent cache replacement, automatic retry, branch pull or ref write. Shared objects are reused from cache on subsequent paths. Completed downloads/files survive later failure or cancellation.
- Tests/builds not run. TODO: toolbar mode selection and initial scan; HTTPS input rejection; missing/shared object; already cached/already hydrated; file/index changed during fetch; destination auth cancellation; transfer timeout; stop after download and before checkout; cache corruption; checkout partial failure/recovery; continued snapshot propagation; macOS and Windows.
- Remaining: standard LFS filter/attributes support, remote locks, cache pruning, batch native approvals, acceptance coverage. Current read-only policy still limits applicability.

## Dedicated LFS hydration policy (2026-11-29, unverified)

- Added a separate snapshot capability for explicit LFS checkout. General staging/commit and other Git writes retain the existing read-only policy. No filter executable is launched.
- Allows only canonical git-lfs clean/smudge/process/required config values and simple attribute lines containing exactly filter=lfs, diff=lfs, merge=lfs and -text. Comments/empty lines are accepted. Arbitrary filters, unknown attributes, macros/quoted or escaped patterns, unsupported layouts and active hooks remain blocked. This is partial standard-LFS support, not full attributes compatibility.
- Checkout recovery uses the same dedicated policy. Toolbar and panel controls use the LFS capability. Corrected previously introduced frontend snake_case property references to the actual camelCase snapshot contract.
- Tests/builds not run. TODO: default LFS config, mixed custom filter, malformed/duplicate attributes, nested/info attributes, comments/CRLF, active hook, signing/config restrictions, main vs linked/submodule, recovery with policy changes, legacy snapshot fallback, UI capability handling and both native targets. LFS track/untrack, cleaning during stage/commit and standard installed hook handling remain incomplete.

## Checkout journal ownership and recovery race fixes (2026-11-29, unverified)

- Preparation now relinquishes TempDir automatic deletion before moving its directory into the persistent journal. The repository lease remains alive through publication. A failed handoff reports the retained staging path instead of deleting evidence or later deleting a recreated old temporary path.
- Rollback rechecks the moved hydrated file after rename and on recovery re-entry before restoring the pointer. Unexpected moved bytes remain in the journal for explicit inspection.
- Tests/builds not run. TODO: recreate the old temporary path after handoff, failed exclusive journal rename, lease ownership through publication, concurrent edit between recovery hash and rename, crash after recovery rename, repeat recovery with modified retained hydrated file, both platforms.

## Tracking pattern preferences (2026-11-29, unverified)

- Added repository Preferences → LFS using shared SettingsSection/SettingField and existing navigation. Original capture inspected: `design/reference/screenshots/official/f71c8292b57c-lfs-tracking-patterns-2025_2x.png`. Includes pattern list, add/remove, reload and read-only attributes content.
- Native root .gitattributes edits require a matching content digest and repository snapshot; preserve unrelated bytes/comments, retain prior contents in a recovery folder, and atomically publish with original permissions. Existing app approval and repository operation lease remain in use.
- Pattern edits use the dedicated LFS policy; arbitrary filters/hooks/unsupported attributes/layouts remain blocked. Only simple whitespace-free, unquoted patterns are accepted. Nested/info rules are not edited. Removing a root pattern does not imply no other rule tracks that path.
- Edits are not staged and do not convert existing files/commits. LFS cleaning during stage/commit remains incomplete. Draft text participates in preferences leave protection.
- Tests/builds not run. TODO: first attributes file, comment/CRLF/no-final-newline preservation, duplicate/add/no-op/remove, permission preservation, changed digest and index, corrupt/oversized file, invalid patterns, failure before/after atomic replacement, backup sync/disk-full, native confirmation cancel, stale UI/reload, draft leave guard, macOS/Windows.

## Remote lock listing (2026-11-29, unverified)

- Source: https://github.com/git-lfs/git-lfs/blob/main/docs/api/locking.md (List Locks section inspected). Added bounded GET /locks with page cursor and explicit base endpoint approval. Uses existing endpoint-bound native credentials, HTTPS-only/no-proxy/no-redirect/no-retry transport.
- LFS objects window now displays paginated path/owner/time results. Unknown owner remains unknown; display names do not establish authenticated ownership. Repeated cursors, oversized JSON/pages/fields and duplicate IDs within a page are refused. Previous results are labelled as snapshots, not live lock state.
- No remote request was executed during development. Tests/builds not run. TODO: authenticated/anonymous listing, empty page, nullable owner/cursor, pagination cycles, malformed/oversized responses, 401/403/404/429/5xx, timeout, approval cancel, endpoint edits, stale repository, Windows anonymous-only credential limitation.
- Remaining: lock creation/release, authenticated ownership verification, stale-state preconditions and uncertain-write recovery. No automatic lock enforcement in push is claimed.

## Authenticated lock ownership verification (2026-11-29, unverified)

- Implemented POST /locks/verify per https://github.com/git-lfs/git-lfs/blob/main/docs/api/locking.md, with bounded JSON/cursors and native endpoint-bound credentials. Anonymous verification is refused.
- Remote locks panel offers All locks / Verify my locks. Server ours/theirs groups supply ownership badges; display names never establish ownership. Ordinary listing explicitly clears any server-provided ownership extension to prevent it masquerading as authenticated verification. Duplicate IDs across ownership groups are rejected.
- Native approval is per request/page and may select different credentials; each page is explicitly a separate snapshot. No lock mutation or Git-push enforcement is enabled by these badges.
- Tests/builds/remote requests not run. TODO: ours/theirs/empty arrays, missing credential, duplicate/conflicting IDs, unexpected ownership extension, pagination loops, changed credentials between pages, 404/403/timeout and native cancel, both platforms.
- Remaining: durable uncertain-write tracking and creation/release commands, pre-write ownership revalidation, push lock enforcement.

## Lock create/release and uncertain outcomes (2026-11-29, unverified)

- Added native-approved lock creation and non-force release, using the official Create/Delete Lock API sections at https://github.com/git-lfs/git-lfs/blob/main/docs/api/locking.md. Release traverses bounded verification pages using the same selected credential and rechecks ID/path/timestamp/ours before writing. IDs are encoded as URL path segments.
- A common-repository lease and durable pending request precede each remote write. Matching successful receipts archive the record. Network/read/status/receipt uncertainty leaves the record pending, preventing subsequent lock writes after restart. No automatic retry.
- UI adds repository-relative path creation, Release lock for server-verified ours entries, and explicit acknowledgement of uncertain outcomes after remote inspection. Native review confirmation archives local evidence without replaying any request. Force release is not enabled.
- Tests/builds/remote writes not run. TODO: create/conflict/release, changed owner/ID/path/time, pagination cap/cycle, credential changes, invalid paths/IDs, server errors and malformed receipts, timeout after remote apply, disk-full before/after send/receipt, restart pending gate, stale acknowledgement, cancellation and both platforms.
- Remaining: automatic remote observation reconciliation, force-unlock workflow if required, push lock enforcement, Windows credential support, runtime acceptance. Native writes conservatively block when no credential is selected.

## Pending lock server observation (2026-11-29, unverified)

- Added Inspect this request on server for pending lock writes. The endpoint/path come from the durable request, not editable form fields. Native credential approval precedes a bounded ownership scan; duplicate IDs across pages and pagination cycles stop observation.
- Saves timestamp, matching path-lock count, selected-credential ownership count and presence of the original release target ID beside the request. The repository lease and exact request-byte comparison prevent attaching an observation to a changed request.
- UI distinguishes current observed state from proof of the earlier request's outcome. Observation neither retries nor clears the pending gate; explicit review remains separate. Existing observations survive restart.
- Tests/builds/remote requests not run. TODO: absent/present/other-owner states, changed credentials, path lock recreated under a different ID, pagination changes, incomplete scan, failed observation publication, stale request, malformed sidecar, restart display, native cancel, both platforms.

## Restart recovery visibility (2026-11-29, unverified)

- Remote lock panel reads the local pending request after the parent panel's initial read completes, without network access or requiring an endpoint field. Explicit Reload local lock request works independently of server listing.
- Lock creation/release stays disabled until local status is successfully read. Read errors have a separate persistent explanation; changing server-list modes no longer clears that protection. Every write/inspection/review refreshes local status through the same reader.
- Tests/builds not run. TODO: restart with pending request and empty endpoint, corrupted/permission-denied local record, explicit retry, initial read ordering alongside index scan, native cancel and no-record state, both platforms.

## File-menu lock entry (2026-11-29, unverified)

- Working-file context menu opens the existing LFS panel with the repository-relative path prefilled in its shared lock editor. Repository/revision mismatch disables the menu action; no remote request or lock write occurs merely by opening it.
- Existing native endpoint approval, pending-write recovery check and explicit Create lock action remain. Toolbar/command-palette LFS entry clears the file-specific initial path. Other LFS transfer/checkout paths are unchanged.
- TODO: file menu path prefill, unicode/space path, stale menu, changed repository, ordinary toolbar entry after file entry, cancelled lock creation, pending lock record, unsupported endpoint/path, macOS/Windows. Tests/builds and actual server operations not executed. Existing shared file menu and LFS panel reused.

## HTTPS endpoint suggestions (2026-11-29, unverified)

- Shared LfsEndpointSuggestions derives opt-in default .git/info/lfs addresses from displayed HTTPS fetch URLs for locks and batch fetch/push. Selection changes only the input; existing native network approval remains required. Lock selection clears stale pages/cursors.
- Suggestions explicitly do not implement lfs.url/remote lfsurl/.lfsconfig precedence or SSH authentication; custom servers stay manually editable. Unsupported/credential-bearing/query/fragment URLs are not guessed.
- API reference: https://github.com/git-lfs/git-lfs/blob/main/docs/api/server-discovery.md . Existing shared FilterSelect reused.
- TODO: .git suffix/no suffix/trailing slash, duplicate remote URLs, HTTPS ports/encoded paths, unsupported protocols, sanitized URL display, custom server override, stale lock-page clearing, batch running state, native authorization/cancellation, macOS/Windows. No tests/builds/server requests executed.

## Endpoint selection across LFS entry points (2026-11-29, unverified)

- Reused HTTPS endpoint suggestions in single-object transfer from full file content and the LFS object panel, and in combined fetch/checkout Pull. Remote suggestions come from the active repository snapshot; no endpoint is auto-selected or contacted.
- Single-object suggestions honor the same pending/inspection/review/already-attempted lockout as the URL input. Pull suggestions are unavailable while running and remain hidden in cache-only checkout mode.
- TODO: pointer file→suggestion→transfer, selected LFS object, Pull versus Checkout visibility, manual URL override, repository switch, pending/cancel/uncertain-write states, macOS/Windows. Tests/builds and remote operations not executed. Existing shared endpoint selector and panel layouts reused.

## Clean-stage cache preparation (2026-11-29, unverified; not yet exposed)

- Added streaming clean-source preparation: freeze a bounded-length reader into an anonymous temporary file while hashing SHA-256, reject early EOF/growth/cancellation, then reuse verified no-clobber cache publication. Canonical pointer generation uses the retained object identity and size. No external git-lfs process is invoked.
- Worktree/index/ref publication is intentionally not performed by this primitive. Caller integration still must resolve attributes, preserve existing pointer files, acquire guards, revalidate the source and publish the index through the existing journal. LFS staging is not yet enabled in the UI.
- TODO: empty/large/mutating input, read/write/disk-full errors, cancellation, existing valid/corrupt cache, cache publication interruption, temporary-file cleanup, canonical pointer, frontend/native integration, macOS/Windows. No tests/builds executed. Temporary space includes the frozen source and cache publication copy.

## Explicit indexed-LFS staging (2026-11-29, unverified)

- File context menu now invokes Stage tracked LFS file. Native action requires an existing regular index entry containing an LFS pointer, then freezes/cache-publishes modified content and stages the canonical pointer. Existing pointer text is preserved rather than wrapped as another object; a missing tracked file stages removal. Non-LFS index entries are rejected.
- Uses existing operation/index/ref guards, rechecks revision after cleaning, and publishes the temporary index through the existing index journal. Recovery accepts supported LFS or signing-only policy for an existing index journal without invoking filters. Working files are not overwritten.
- Limits: not yet automatic Stage All/hunk integration, newly tracked-file attribute discovery, LFS commit policy, linked LFS staging or interactive cancellation. Current whole-file action is an incremental implementation, not full LFS support.
- TODO: modified/deleted/already-pointer files, large/empty content, mode preservation, changing source/index/HEAD, duplicate/corrupt cache, disk-full, crash before/after index publication, exact journal recovery, rejection of ordinary blobs/symlinks, frontend/native compile and macOS/Windows. No tests/builds executed. Existing file context-menu styling retained.

## Full-file unstage under LFS policy (2026-11-29, unverified)

- Unstage file, reviewed selection and Unstage All now accept supported LFS configuration. They restore index entries from HEAD using the existing index-only journal; no clean/smudge process runs and working files/cache objects remain unchanged.
- Staged FileGroup, file context menu and selection-review dialog use a separate unstage capability. Hunk/line operations are not enabled for LFS by this change. Repository recovery/merge/replay/rebase/busy guards remain; linked LFS support is still pending.
- TODO: staged modified/new/deleted pointers, mixed ordinary/LFS selection, unborn HEAD, stale reviewed selection, original worktree/cache unchanged, journal interruption/recovery, unsupported filters/hooks, frontend/native compile and macOS/Windows. No tests/builds executed. Existing shared staging controls retained.

## Batch indexed-LFS staging (2026-11-29, unverified)

- Added Stage modified tracked LFS files command. It scans the complete bounded LFS index catalog and presents changed indexed-pointer paths in the existing review dialog. Unsupported path encoding refuses the selection instead of silently omitting files.
- Native StageLfsFiles validates reviewed IDs, prepares each cache object/pointer in the temporary index, rechecks revision, then publishes one index journal. If preparation fails, earlier valid cache objects may remain, but no partially staged index is published.
- Existing selection invalidation/refresh logic remains; no automatic retry. Whole-file pointer tracking only; newly tracked-file discovery and LFS commit policy remain pending.
- TODO: multi-file and deletion batches, mixed modes, duplicate/stale IDs, failure on later file, source mutation, corrupt cache, index publication interruption/recovery, full-catalog limits, review cancellation, frontend/native compile and macOS/Windows. Tests/builds not executed.

## New-file LFS attribute resolution (2026-11-29, unverified)

- Explicit Stage tracked LFS file now also accepts new or previously ordinary files whose effective repository attributes are filter/diff/merge=lfs and text=false. libgit2 resolves nested rules using working-tree then index attributes; system attributes are disabled and global attributes are overridden by a private empty file on a separate isolated repository handle. No filter executable runs.
- Initializes a new index entry and reuses verified clean/cache/index-journal publication. Existing indexed pointers retain the previous path. General snapshot size limits still constrain newly discovered large files; automatic batch discovery of newly tracked files and LFS commit policy remain pending.
- TODO: new/previously ordinary files, nested glob precedence, info attributes, absent working attributes/index fallback, global/system exclusion, malformed/unsupported attributes, pointer preservation, new-file mode, large-file snapshot limits, compile and macOS/Windows. No tests/builds executed.

## Large newly tracked LFS snapshot hashing (2026-11-29, unverified)

- Repository revision hashing now streams files above the ordinary 5 MiB preview bound when isolated repository attribute resolution identifies canonical LFS tracking, even before their first pointer is staged. Existing indexed-pointer streaming stays enabled. Ordinary files retain their prior limit.
- Uses 64 KiB buffers, checks regular-file status and declared length, and incorporates digest/length into revision identity. No filter invocation or automatic staging is added. File previews still retain their independent display limits.
- TODO: new large tracked file→snapshot→explicit LFS stage; ordinary oversized rejection; changed attributes/index; growing/truncated/same-size-mutating sources; mode changes; nested patterns; snapshot performance; frontend/native compile and macOS/Windows. No tests/builds executed. Concurrent filesystem reads are not an atomic snapshot; existing revision rechecks remain required.

## New-file batch candidate discovery (2026-11-29, unverified)

- Added guarded native LFS staging candidate read, using the same indexed-pointer/canonical-attribute predicate as actual cleaning. Revalidates the repository revision before/after scanning and returns current unstaged file IDs only.
- Batch command now reviews new tracked files and conversions as well as existing pointers. Renderer never decides tracking from filename alone; actual mutation rechecks eligibility. No cache/index writes occur during discovery.
- TODO: mixed ordinary/new/existing-pointer/deleted paths, attribute changes during review, empty selection, unsupported mode, large repository performance, candidate/mutation agreement, IPC registration, compile and macOS/Windows. No tests/builds executed.

## Staged-tree LFS commit preflight (2026-11-29, unverified; capability not yet enabled)

- Added staged-attributes validation and index-only tracking resolution, separate from working-tree matching. Every indexed LFS target must be a regular pointer blob. New/changed pointers require a hash/size-verified local cache object; unchanged HEAD pointers do not require fetching existing remote content.
- Reuses bounded canonical attribute parsing and isolated attribute resolution without executing filters. Conflicts/unsupported attribute blobs are rejected. Commit UI/native capability integration and batched resolver performance remain pending; this is not yet usable LFS commit support.
- TODO: staged versus unstaged attributes, new/changed/unchanged pointers, malformed/raw blobs, missing/corrupt cache, unborn/amend, large index/performance, source/index races, disk errors, compile and macOS/Windows. No tests/builds executed.

## LFS Commit/Amend integration (2026-11-29, unverified)

- Compatible LFS repositories can now enter Commit/Amend. Native path checks staged attributes, pointer contents and verified cache for changed objects under operation/index guards, rechecks revision, then reuses existing commit/signing journal. No ordinary raw-file fallback is permitted for indexed LFS targets.
- Preflight reuses one isolated attribute resolver across the index. Commit recovery now accepts compatible LFS policy and restores the journal’s exact commit OID. UI uses the existing commit form.
- Limits: active standard LFS hooks remain unsupported; combined repository signing configuration plus LFS filters still needs policy integration, as do linked LFS writes. Remote push lock enforcement/automatic object upload remains separate.
- TODO: stage→commit/amend, initial/detached commits, invalid pointer/cache, staged attributes differing from working files, native signing failure/cancel, stale index, commit journal interruption/recovery, compile and macOS/Windows. Tests/builds/signing not executed.

## Standard Stage / Stage All LFS integration (2026-11-29, unverified)

- Ordinary full-file Stage, selection Stage and Stage All now accept compatible LFS repositories. Matching/new LFS files and existing pointer entries use verified clean/cache preparation; ordinary files (including .gitattributes) retain their bounded raw staging path. Deleted entries are removed. All entries publish through one index journal after revision recheck.
- Unstaged FileGroup, context menu and reviewed selection use a whole-file capability. Hunk/line controls retain the stricter policy; they are not enabled for LFS repositories.
- Limits: active hooks/combined signing config/linked LFS still blocked. Existing indexed pointers remain LFS even if working attributes are removed; conversion back to ordinary Git content requires a separate explicit implementation.
- TODO: tracking settings→stage attributes plus new file→commit; mixed ordinary/LFS batch; Stage All later-file failure without partial index; cache/disk/stale failures; working files unchanged; hunk restrictions; large-source/per-file resolver performance; compile and macOS/Windows. No tests/builds executed.

## Batch attribute resolver reuse (2026-11-30, unverified)

- Candidate discovery, explicit LFS batches and ordinary Stage All now create one isolated attribute resolver per operation instead of reopening config/empty-attribute temporary files for every candidate and cleaning pass. Paths that do not qualify for the LFS policy do not allocate this resolver.
- Eligibility checks remain in the actual clean path and snapshot freshness is checked before index publication. Resolver lifetime ends with the operation; no cross-repository/global cache was added.
- TODO: mixed/nested-rule batch equivalence, changed attributes during operation, index fallback, temporary-file lifetime on failures, large repository timing, compile and macOS/Windows. Tests/builds not executed; no measured performance claim.

## Snapshot resolver/index reuse (2026-11-30, unverified)

- Snapshot hashing now opens one index handle for changed-file inspection and lazily creates one isolated attribute resolver only when a large non-pointer-index file needs matching. Indexed-pointer paths retain streaming behavior without requiring attribute setup.
- Reuse is confined to a single snapshot; later refreshes/operation revision checks create fresh state. No cross-operation cached eligibility is trusted.
- TODO: mixed small/large files, indexed versus newly tracked objects, attribute/index changes between refreshes, failure cleanup, memory/disk timing, compile and macOS/Windows. Tests/builds not executed and no benchmark result claimed.

## Windows attribute-config replacement fix (2026-11-30)

- Windows CI 46316489376 at 59ff501: 515 native tests passed, 36 failed, 3 ignored. In addition to shared regressions documented in FEATURE-COMPLETION, staging/commit paths failed when libgit2 tried to replace an open NamedTempFile config (Access denied).
- Attributes now retains a private temporary directory containing closed preparation files. libgit2 can replace config using its own lockfile; the directory remains alive for resolver lifetime. Windows core.filemode=false is retained. Added direct resolver construction/reuse and platform config assertions (not yet run).
- Requires CI rerun; no local Rust build/test. This is a targeted fix, not a claim that all 36 failures are resolved.

## Public LFS workflow regression scenarios (2026-11-30)

Added Session-level StageAll → pointer/cache inspection → Commit → changed-file Stage → Unstage coverage with exact binary working-byte preservation and original index-blob restoration. Added missing cached object rejection before an initial commit, preserving index/worktree bytes and absent commit journal. Tests are source additions, not yet executed; active CI 46359643878 targets the earlier 0682dbc snapshot.

## 2026-12-01 — LFS commit tree validation fix

CI 46592661471 failed the stage → commit → unstage workflow on both platforms: ordinary commit tree inspection rejected canonical `.gitattributes` after the LFS preflight succeeded. Commit-only tree inspection now permits bounded canonical LFS attributes while retaining path, mode, case-collision and blob limits. Checkout inspection remains unchanged. Existing LFS pointer/cache preflight remains required.

TODO: rerun the existing workflow regression on macOS and Windows with the next completed implementation batch; verify unsupported attributes remain rejected. No local build or test was run for this fix.

## 2026-12-02 — Combined LFS and OpenPGP writes

Added a separate signed-LFS capability: canonical LFS filter declarations/attributes plus supported OpenPGP configuration. Whole-file stage/unstage and explicit LFS index preparation can use it; commit/amend require the signed action when ordinary LFS policy is blocked. Both commit paths retain staged pointer/cache preflight. Commit and index journal recovery accept the same combined policy. UI full-file staging and signed commit eligibility use the new capability; tag/merge/checkout policy is not broadened. Custom filters, hooks, executable overrides and linked LFS remain blocked.

TODO: combined config stage → signed commit/amend → verify pointer/cache and signature; unsigned refusal; key mismatch; missing cache; cancellation; interrupted index/commit recovery; unsupported filter/hook refusal; macOS/Windows regression. Source implementation only; current CI 46896992566 predates this change.

Added one synthetic end-to-end repository regression for canonical LFS + full-fingerprint signing config: ordinary StageAll cleans to a pointer, unsigned commit is refused, cancelled signing retains index/no journal, signed initial commit and amend preserve pointer tree and working bytes. Synthetic armor only; cryptographic execution is still separate. Frontend TypeScript passed after the capability wiring. Native test execution deferred to the next grouped CI (current run remains live).

## Combined-policy UI completion

The LFS file context action, command-palette bulk staging, selected-file confirmation and tracking-pattern Preferences now use the combined index-write capability. Checkout/Pull eligibility remains separate. Commit options explains the signing requirement, and outdated text claiming staging conversion is unimplemented was corrected. Reference inspected: `design/reference/screenshots/official/f71c8292b57c-lfs-tracking-patterns-2025_2x.png`; existing composition/components retained. TODO: click each entry point with signing+LFS config, verify disabled states during recovery/merge/busy, stage pointers, add/remove pattern, and signed commit. No rendered parity or native acceptance claim.

## Existing LFS screen connections (2026-12-02)

The LFS toolbar menu now links to existing tracking preferences; tracking preferences links to the existing objects/transfers/recovery panel. Both reuse current controls and navigation guards. Unsaved pattern text uses Preferences discard/keep protection; busy state blocks departure. Opening objects does not automatically upload/download or modify attributes. Toolbar order retains the observed transfer operations; the settings shortcut is a FLOE addition, not a claim of exact GitKraken menu parity. References inspected: official/0519f9b00328-lfs-actions-2025_2x.png and official/5bf13256180b-lfs-preferences-2025_2x.png. TODO: toolbar→tracking; pattern draft Keep/Discard; objects panel opens current repo and closing returns underlying workspace; native busy/read-only/linked cases. TypeScript/diff checks; no local package build.

Grouped frontend verification at 93d3e13: TypeScript and 223 tests / 63 files passed. New native LFS screen-navigation cases remain unverified; no additional package build.
