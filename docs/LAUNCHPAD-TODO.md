# Launchpad repository management — 2026-11-22

Implemented: repository toolbar Browse / Clone / Init / New Workspace; New Workspace enters the task view and opens the existing workspace editor through the shared navigation guard. Existing editor drafts are retained. Creation selects the saved workspace through the existing persistence flow. Repository sections reuse TaskGroup for individual collapse and independent Collapse All / Expand All controls. Existing row action components and button styling are retained.

Reference inspected: `screenshots/official/e8631c247363-add-new-workspace-2025_2x.png` in the parent research workspace (GitKraken Repository Management), plus `259605735409-select-workspace-launchpad-2025_2x.png` and `7537e5a7be42-gkd-10-2-edit-workspace.png`. Reference captures are not packaged in the app.

## Deferred verification
- [x] Browse / Clone / Init open the matching existing dialogs; installed0ede05c verified2026-12-06. Escape returns to Repository Management and restores each trigger focus. Submission/native folder picker remain separate gates.
- [x] New Workspace opens the shared editor; saving persists and selects the workspace. Installed0ede05c: empty synthetic workspace created and retained after Reload workspaces (2026-12-06); normal restart also verified in the same installed package; failure remains a separate gate.
- [ ] Canceling a provider draft navigation prompt leaves the repository screen unchanged.
- [ ] An existing workspace editor draft is retained when reopening it from repository management.
- [ ] Loading, save failure, revision conflict and unavailable workspace settings prevent unsafe duplicate writes and keep errors visible.
- [ ] Collapse/expand controls affect repository groups independently of task groups; row actions remain reachable after expanding.
- [ ] Compare the rendered screen with the original reference; visual parity is not yet verified.

No local build or test run was performed for this batch. The in-flight preview packages the earlier release commit, not these subsequent UI edits.

## Local repository linking
The workspace management section now loads open repository paths when opened, uses the shared searchable FilterSelect, preserves an existing closed-repository mapping, and provides explicit loading/error/empty states. Changing links retains the existing revision-checked workspace save. Async reads are invalidated on unmount; linking is keyed by workspace and repository identity rather than row position.

- [ ] Opening management loads paths without requiring an initial manual refresh.
- [ ] Search, link, unlink, and switch workspace; confirm WIP results use the saved mapping.
- [ ] Closed mapped repositories retain their displayed path until explicitly unlinked.
- [ ] Load failure, retry, unmount during load, and repeated refresh do not apply stale responses.
- [ ] Save failure/revision conflict leaves the prior mapping visible and displays the existing error.
- [ ] Confirm rendered layout against references; this local-link panel is a FLOE-specific extension, not claimed pixel parity.

## General preferences → Launchpad
Reference inspected: parent research capture `screenshots/live/012-preferences-general.jpg`. Existing field order and shared SettingField layout are preserved. The Launchpad entry now saves the selected start view and other valid general preferences before opening Launchpad. Failed storage writes keep Settings open. Invalid branch/history-page values have explicit field/error states; unsaved changes can be reverted to persisted values. Persistence rejects unknown Launchpad view names.

- [ ] Choose each start view, Save and Open Launchpad, and confirm the selected page is shown.
- [ ] Block localStorage writes; confirm the error stays visible and Launchpad does not open.
- [ ] Invalid branch names and fractional/out-of-range history sizes disable both save actions.
- [ ] Discard unsaved changes restores persisted values without changing Git configuration.
- [ ] Confirm graph size, lazy-load and auto-prune existing consumers still receive saved preference changes.

Implementation only; no local builds or tests executed.

## Provider stale-state recovery
PR merge/reviewer and issue metadata/state preflight failures now lock further writes until an explicit item refresh, with specific recovery text. Refresh remains available for a stale description draft and uses the existing discard confirmation. Unknown write outcomes retain their stricter no-retry handling. Backend preflight checks are unchanged.

- [ ] Change the remote head/state/reviewers/labels/assignees after loading; rejected writes lock repeat submission until refresh.
- [ ] Keep editing in the discard prompt retains the draft and the stale lock; confirmed successful refresh clears the lock.
- [ ] Cancelled/failed reads do not unlock stale writes.
- [ ] Mergeability pending/conflicts give the correct recovery guidance without automatic retry.
- [ ] Update the older provider-write CI fixture to serve the merge preflight GET and subsequent write separately; current single-response fixture does not model that protocol. No test execution in this batch.

## Refresh failure preserves drafts
Item refresh no longer clears the existing detail tree before the request succeeds. Description, comment, metadata and child discussion drafts remain mounted during cancelled/failed reads. Successful refresh replaces the snapshot and clears accepted drafts together. Failed reads lock writes against the old snapshot; Refresh remains available while editing and still asks before discarding drafts.

- [ ] With description/comment/reply drafts, confirm refresh then cancel native read: old data and drafts remain.
- [ ] Repeat with network failure: old data stays visible; writes remain locked until successful refresh.
- [ ] Successful refresh replaces details and resets child drafts exactly once.
- [ ] Reject discard confirmation: no read is started and drafts stay unchanged.
- [ ] Initial detail-load failure still shows a retry action without claiming cached data exists.

Source review only; runtime verification remains deferred.

## Review reply submission
Reply editors now have a synchronous in-flight guard, sending state, handled rejected promises, and explicit success/unconfirmed messages. Failed/unconfirmed submissions preserve text. Closing an editor retains its draft and shows Continue reply; Copy reply draft allows recovering text while the parent panel is locked. Success clears only the submitted draft and requests manual discussion refresh; no write is automatically retried.

- [ ] Rapid submit/Enter triggers one reply request.
- [ ] Rejected promise and unconfirmed/cancelled write keep text and clear sending state.
- [ ] Successful reply clears text and shows refresh guidance.
- [ ] Cancel/continue preserves text; global navigation still detects the hidden draft.
- [ ] Unknown-outcome parent lock prevents resubmission while permitting draft copy.

No local build/test execution for this change.

## Discussion pagination protects reply drafts
Refreshing or loading another code-comment page now checks active/hidden reply drafts through the existing draft-presence callbacks. The shared discard dialog is shown before replacing a thread list. Confirmed drafts reset only after a successful read; cancelled/failed reads leave editors and text mounted. Parent item navigation continues receiving the same dirty state.

- [ ] Draft a reply on a later page; Refresh and Keep editing preserve page and text without a request.
- [ ] Confirm refresh, then cancel/fail the native read: draft remains and navigation still warns.
- [ ] Confirm successful refresh: removed/replaced threads no longer retain abandoned drafts.
- [ ] Load more with a draft uses the same confirmation; no repeated fetch on double click.
- [ ] Parent item refresh and close continue recognizing drafts in collapsed editors.

No local builds or tests run; visual/runtime validation pending.

## Closed linked repositories in WIPs
- WipTable now exposes Open Repo for a mapped repository in the `notOpen` state. The workspace WIP view passes this through Launchpad's existing draft-protected navigation to the existing native repository-open flow.
- Already-open entries keep View Repo. Unmapped entries do not invent a path, and missing/error states do not silently trigger opening. Existing UI controls/table styling are reused.
- Reference inspected: `screenshots/official/7575643d61d4-launchpad-highlight-2025_2x.png` for Launchpad composition. This local WIP action is a FLOE extension, not a claim of pixel parity.
- TODO: closed mapped repository → Open Repo → native approval → repository tab; cancel approval; missing/moved folder; dirty provider draft and keep/discard navigation; disabled state; unmapped rows; returning to WIPs and refreshing the open state. No local build/tests executed. Later than preview.6's source commit.

## WIP initial loading and visibility
- Shared useInitialVisibleRead now supports a changing scope key. Named workspace WIPs perform one initial read after workspace management is idle and metadata-only filters are cleared; failure requires explicit Refresh.
- Personal WIPs no longer clear results and re-read whenever unrelated parent busy state toggles. Only repository scope changes reset the list; manual Refresh remains available.
- Workspace WIPs offer Show clean repositories, matching the existing personal view. Clean entries with warnings remain visible even when this is off, so recovery/read-only warnings do not disappear.
- TODO: first entry, management-busy transition, workspace local-link changes, filter clearing, failed read without automatic retry, parent busy toggle without duplicate reads, clean-with-warning visibility, stale response after scope change, and manual retry. No local build/tests executed.

## Integrations preferences: GitHub repository access
- Enabled Integrations in Preferences with the reference provider-list/detail composition, shared ScreenNavigation/SettingsSection/SettingField/FilterSelect, and the existing GitHub remote suggestions. Reference: `screenshots/official/c4ed03a1e201-gkc-github-enterprise-server-integration.png`.
- GitHub.com Check access reads the first repository branch page through the existing native authenticated metadata command and App operation gate. Tokens stay in native credential UI/storage; this page never receives them. No automatic request is sent on mount.
- Success is labeled repository read access only, not persistent account connection or PR write permission. Cancellation and failure stay distinct. Other providers remain explicitly unavailable; OAuth/account management/disconnect are not implemented by this change.
- Added preference search for the GitHub repository field. TODO: valid/invalid scope, remote suggestion, native cancel, authentication failure, successful empty/paged branch list, read-only token, double submit, settings close during request, platform credential availability, reference comparison. No local build/tests run.

## Forget a saved GitHub API credential
- Added a main-window-only native command and macOS Integrations action for removing the Keychain entry bound to the exact validated GitHub API repository URL. Reuses credential_vault deletion and OperationGuard; a native dialog identifies the scope before deletion.
- Does not revoke the server token, change Git state, touch Git transport credentials, or return secrets to the webview. Missing entries are idempotent success. Windows persistence is unsupported, so no deletion action is offered there.
- TODO: save credential for two repository URLs, delete one and verify isolation; no existing entry; native cancel; Keychain denial; malformed owner/repo; wrong window; busy rejection; changed form input blocked during request. No credentials were deleted during development, and no local build/tests executed. New command compilation/permission generation remains for CI.

## Integrations → Launchpad handoff
- Open Launchpad from GitHub Integrations prefills the validated personal PR/Issue repository scope on a new Launchpad mount. Default view and saved workspace selection are preserved; users can select Personal to use that scope.
- If Launchpad is already open behind Settings, Return to Launchpad preserves its existing scope, view and drafts instead of forcing a remount or retargeting requests.
- No credentials enter this handoff and opening the screen does not claim remote write permissions. TODO: manual valid scope, remote suggestion, malformed scope rejected, normal Launchpad entry after close, existing draft retention, saved workspace versus personal view. No local build/tests executed.

## Review action reset

A confirmed review or successful item-detail reload now closes the review editor, clears its submitted/discarded text and resets the review action to Comment. Previously Approve/Request changes remained selected after refresh, risking an unintended review type on the next entry. Cancelled/failed reads and writes leave text/action untouched; stale/unknown-outcome safeguards are unchanged. TODO: approve → success → refresh → new review defaults to Comment; request-changes → native cancel/failure retains selection/body; refresh cancelled/failed retains draft; successful refresh after confirmed discard resets selection. TypeScript no-emit and diff checks passed; native/provider runtime verification remains pending.

## Confirmed write projection

Confirmed title/body updates now update the visible item summary immediately; a receipt explicitly confirming a merge changes the badge to Merged/closed. Previously the success message could coexist with the old title or Open badge until refresh. Metadata updates share the same projection, scoped to the matching item number. No projection runs on cancellation/failure, and unrelated server fields still require refresh. Four projection tests and TypeScript no-emit passed. TODO: native update/merge success, cancelled and unknown-outcome requests, refresh after success and provider-normalized content. No remote write was performed for these tests.

## Independent description drafts

Comment, metadata, reply and review success no longer closes the description editor. Only a successful updateIssue/updatePull completes that editor. For an existing item, dirty-description detection no longer depends on the unrelated finished flag, so review/reply completion cannot suppress discard protection for a separate description draft. Create-item fields still stop being treated as drafts after confirmed creation. TODO: edit description → save label/comment → editor/text remain; edit description → submit review/reply → refresh/close warns; successful description save shows the confirmed new body; failed/cancelled writes preserve editing. TypeScript no-emit and the 60-file / 208-test frontend suite passed, but these multi-editor interaction cases are not covered by that suite and remain unverified.

## Reply completion keeps discussion usable

A confirmed replyReview now follows comment-write completion: it does not mark the whole item finished/locked. ReplyEditor still clears only its confirmed draft and asks for explicit code-comment refresh; other reply/description/metadata drafts remain mounted. Unknown outcomes and stale failures retain their existing lock and review requirements. TODO: send a reply then refresh that thread without a full item reload; send a second reply; preserve another unsent reply; cancellation/failure retains text; unknown outcome blocks retry. TypeScript no-emit passed. Live provider interactions were not executed.

## Rejected-write refresh gate

Native PROVIDER_WRITE_REJECTED (405/409/412/422) and PROVIDER_SNAPSHOT_CHANGED now set the existing stale state, requiring an explicit refresh before resubmission. Auth/access/rate-limit/not-found errors have readable guidance and do not falsely assert an unknown applied mutation. Unknown outcomes retain the stronger panel lock. Four error-classification regressions passed alongside four receipt-projection tests; TypeScript no-emit passed. TODO: native rejection → disabled submit → refresh with dirty-draft confirmation → retry, authentication correction, and uncertain write remaining blocked. No live remote requests executed.

## Creation orchestration regression evidence

Five mocked-native orchestration tests passed: preserve existing metadata while adding selections, creation cancellation with no follow-ups, cancellation after a confirmed receipt, uncertain later write retaining prior completed steps without retry/recreation, and missing metadata stopping safely. These test the real createProviderItem function with mocked native responses; they do not prove actual GitHub permissions or network behavior. Creation failures now use the shared readable classification and unknown-outcome flag. Creation does not set the existing-item refresh gate because there may be no item number to refresh. Native outcome/receipt behavior still requires acceptance testing. TypeScript no-emit passed.

## Grouped provider regression, 2026-11-29

After reply-unlock, rejection classification and creation-orchestration coverage, the complete frontend suite passed 62 files / 217 tests. Native macOS/Windows checks and real provider mutation acceptance are separate; no local application build or remote test mutation was performed.

## PR / Issue milestone writes (2026-11-29, unverified)

- Shared metadata panel now supports setting a repository milestone number or clearing it. Editor preserves drafts on cancellation/failure and participates in parent navigation protection. Repository milestone discovery/picker remains pending; this first path uses the explicit number.
- Native request preflight rereads the exact issue/PR and compares the prior milestone. PATCH response must acknowledge the requested milestone and target; otherwise the existing uncertain-outcome flow blocks blind retry. GitHub does not provide atomic compare-and-swap here, so another writer can race between preflight and PATCH.
- Confirmed details update only milestone number and show a refresh hint for the title; unrelated metadata is retained. No actual GitHub writes were performed.
- Reference inspected: official/463e42032b25-github-pr-view-2025_2x.png (right metadata column / Milestone edit). API: https://docs.github.com/en/rest/issues/issues#update-an-issue .
- TODO: set/change/clear for issue and PR; invalid/nonexistent number; permissions; remote edits; missing/malformed/ignored response; uncertain write recovery; draft navigation and cancel; repeated submit; frontend/native compile and macOS/Windows. Tests/builds deferred.

## Milestone repository picker (2026-11-29, unverified)

- Added bounded GitHub milestone metadata reads through the existing native endpoint-scoped authorization path. Returns typed milestone number/title/open-or-closed state; validates IDs, titles, state and duplicate numbers per page. Reads up to 100 entries/page and 30 pages, including closed milestones.
- Shared MetadataOptions now supplies search over loaded milestones, refresh and pagination inside MilestoneEditor. Display labels map to native milestone numbers; typed number and clear paths remain available. Existing dirty-draft and uncertain-write safeguards remain unchanged.
- Reference: previously inspected official/463e42032b25-github-pr-view-2025_2x.png. API source: https://docs.github.com/en/rest/issues/milestones#list-milestones . No live provider requests or writes performed.
- TODO: open/closed/empty repository, duplicate titles/different numbers, multi-page/limit, refresh after title changes, malformed IDs/state/title, permission/cancellation/network failure, choose→save→refresh title, clear, draft navigation, frontend/native compilation, macOS/Windows. Tests/builds deferred. Number-based pagination can shift when remote milestones change; save still preflights the current item milestone.

## Pull request merge message (2026-11-29, unverified)

- Merge and squash paths now accept optional commit title/message; blank inputs keep GitHub defaults. Rebase omits these options and retains the draft if the user switches back. Native validation independently rejects message overrides on rebase and bounds title/body/control characters.
- Draft state lives in the parent item panel, survives tab changes, participates in navigation/refresh protection and clears only after a confirmed write or approved successful detail reload. Existing HEAD/mergeability preflight and unknown-outcome handling are unchanged.
- Existing PR detail composition and field styling reused; reference: previously inspected official/463e42032b25-github-pr-view-2025_2x.png. API source: https://docs.github.com/en/rest/pulls/pulls#merge-a-pull-request .
- TODO: merge/squash default/custom message, Unicode/size/newline input, rebase omission and draft restoration, stale HEAD, native cancellation, permissions/rules, uncertain response, tab/navigation/refresh protection, frontend/native compile, macOS/Windows. No test/build or real merge executed.

## Creation milestone integration (2026-11-29, unverified)

- New PR/Issue forms reuse MilestoneEditor and repository picker. Saved milestone selection participates in parent draft detection; an unsaved metadata edit must be saved or cancelled before Create.
- After confirmed creation, the existing sequential metadata flow reads current item metadata and applies the selected milestone with its expected prior number. Matching milestones are acknowledged without a redundant write. Cancellation/error/uncertain outcome preserves the created item number and does not repeat creation.
- Created-item summary distinguishes milestone Applied versus Not confirmed; opening the created item allows inspection before further edits. Existing reviewer/assignee/label steps retain their order and behavior.
- TODO: create PR/Issue with milestone alone and combined metadata; empty selection; unchanged number; missing detail field; native cancellation per step; stale milestone/rate-limit/permissions/unknown response; unsaved editor guard; navigation after partial completion; compile and macOS/Windows. No tests/builds/provider writes executed. Existing PR metadata reference and shared controls reused.

## 2026-12-02 — Hosting service navigation

Inspected `design/reference/screenshots/official/83adb16ca28b-connect-integration-launchpad-2025_2x.png`. The existing shared hosting service strip now opens the existing GitHub Integrations preferences instead of exposing a no-op GitHub button. PR empty states and loaded-empty Issue lists reuse that strip; unsupported providers remain disabled. Launchpad's existing navigation guard mediates the transition, preserving dirty provider-form protection. Preferences closes back to the retained Launchpad view; no new provider/backend integration is claimed. TypeScript passed. TODO: empty PR/Issue → GitHub → access check → Exit Preferences, dirty provider form cancellation, busy-state blocking, and rendered reference comparison.

Follow-up: source inspection found the generic showPreferences helper unmounted Launchpad, contradicting the intended retained-view behavior above. The new hosting-service entry now opens Integrations without clearing Launchpad; its mounted screen is hidden while Preferences is visible. Exit restores the same view instance. Return to Launchpad no longer requires a valid repository field when returning to an existing view. TypeScript passed; interactive retention/focus verification remains pending.

Browser preview evidence (2026-12-02): PR empty state → GitHub opens Integrations; closing Preferences restores the Launchpad search value `retained-view` and focus to GitHub. This verifies screen navigation/state retention only. Native access checks, Return to Launchpad button, dirty-form confirmation and busy-state cases remain unverified. No application build or remote mutation performed.

## Shared empty-state integration entry

PR and Issue feeds now share ProviderFeedEmpty. Initial Issue screens expose the same GitHub settings entry as PR screens, fixing the missing entry before a first load. Loaded-empty results keep it in the table empty state rather than duplicating a separate service strip. Filtered-out existing results describe filters instead of suggesting missing integration. Additional pages are distinguished from an exhausted empty feed. Original reference: official/83adb16ca28b-connect-integration-launchpad-2025_2x.png. TypeScript and diff checks passed; no package build. TODO: initial Issue → GitHub → return, loaded-empty and paginated-empty feeds, filtered/snoozed rows, loading/error presentation, native dirty-form guards.

## Integration navigation availability

Returning to an already open Launchpad is a screen-only operation and no longer depends on native credential API availability. Native check/forget controls retain their original availability gates. Integration access-check/credential-removal operations now register with the shared Preferences leave guard, preventing close or repository navigation from discarding an in-flight result. The return handler also checks the synchronous operation latch. TODO: preview Return to Launchpad, native check/forget then Escape/close/tab switch, cancellation/error restores navigation, and unrelated settings drafts still prompt. Existing GitKraken Launchpad integration reference reused; no style or backend change.

Grouped frontend check after these connections: TypeScript and all 223 tests / 63 files passed. These tests do not prove the newly listed native/interactive acceptance cases.

## Repository sidebar Issues entry

The existing ISSUES sidebar control now opens the implemented Launchpad Issues view instead of the unavailable notice. A newly opened Launchpad receives the current repository's first supported GitHub remote suggestion; no automatic provider request is made. Existing Launchpad instances retain their view/drafts. Normal Launchpad and Integrations entry reset the one-time view override and keep the saved default. Saved workspace selection remains authoritative over personal repository scope. Reference inspected: live/033-expanded-sidebar.jpg. TypeScript/diff checks passed. TODO: native repo with one/multiple/no GitHub remotes, Issues view entry, normal reopen uses default, retained Launchpad/drafts, active-operation guard, selected workspace scope. No local build.

## Actions settings entry points

Existing Integrations, Commit Signing, LFS tracking, Commit, Profiles and Keyboard Shortcuts pages are searchable from the shared Actions palette. Each routes through showPreferences and its existing leave/draft guard; opening settings does not execute writes or relax repository capability checks. Reference inspected: live/011-command-palette.jpg (searchable Actions entry). TODO: keyboard search/Enter for each category, busy disabled commands, draft discard/keep navigation, no-repository guidance. No new provider or Git backend capability.

## Respect handled navigation keys

The application-wide shortcut listener now ignores default-prevented events. A nested editor/dialog that handles Escape or another shortcut must not also trigger the global dismissal/navigation path, which clears Launchpad and repository panels. Existing composition handling is retained. TODO: nested command/filter/editor Escape preserves underlying screen, unhandled Escape still dismisses intended screen, IME and global shortcuts. Generic settings entry still unmounts Launchpad; only the explicit integration handoff currently retains it. A full parent/provider navigation guard is required before broadening that transition safely.

## Parent navigation draft guard

Launchpad exposes its existing ProviderNavigation request through a lifecycle-managed ref. Top-level Settings/Profile/Actions-preferences entries and repository tab select/close/open buttons now use that guard before leaving. Dirty provider forms can cancel; busy provider operations retain their existing blocking behavior. Internal Launchpad callbacks keep their original guard and are not wrapped twice. General settings still intentionally unmount Launchpad after approved departure; this change protects unsaved forms, not view retention. The explicit integration handoff remains the retained-view path. TypeScript/diff checks passed. TODO: each header entry with clean/dirty/busy PR and Issue forms, keep/discard, nested settings draft guard, unmount clears bridge, and single prompt for internal navigation. No build or native/provider mutation.

## Launchpad Escape departure

Unhandled Escape now routes through the same live Launchpad leave guard as header navigation, before the global repository-panel reset. Nested modal handling remains owned by modalFocus and default-prevented events remain ignored. A cancelled or blocked provider departure therefore leaves Launchpad mounted. TODO: no-panel Escape closes Launchpad only; dirty form Escape → Keep retains text; Discard closes; busy prevents departure; nested modal Escape closes only that modal; Preferences Escape returns through its own guard.

Grouped validation after sidebar/Actions/parent-navigation/Escape wiring: TypeScript and 223 tests / 63 files passed. Interactive cases above remain outstanding.

## Repository Actions entry parity

Actions now exposes Clone and Init through the existing repository dialog, matching the observed GitKraken searchable command entry (live/011-command-palette.jpg). Native requirements and busy gates are retained. The existing Open command and toolbar repository picker now use the Launchpad departure guard too, closing the remaining known open-dialog bypasses. TODO: command search/keyboard selection, Clone versus Init dialog mode, cancel returns without a repository mutation, dirty provider draft Keep/Discard and one confirmation only, native clone/init acceptance. No new backend or local build.

## Atomic repository dialog mode handoff

Open/Clone/Init now pass the requested mode into the existing dialog-opening function, which applies mode only after Preferences departure approval. Previously deferred approval could reset a requested Clone/Init back to Open, while cancellation could still alter mode. Launchpad Browse/Clone/Init retains the underlying Launchpad until a repository actually opens, so dialog cancellation returns to its previous view. Active native operations block opening. TODO: dirty Preferences → Clone/Init → Keep (no dialog/mode change), Discard (correct requested mode); Launchpad dialog cancel retains search/view; successful open switches to repository; native cancellation/error does not claim success. TypeScript/diff check only; no build.

## Browser interaction evidence at 16c33f6

Confirmed in the Vite browser preview: sidebar ISSUES opens Launchpad with ISSUES selected; entering `issue-retained`, opening GitHub Integrations and clicking Return to Launchpad retains both Issues selection and search; unhandled Escape closes Launchpad; Actions search `signing` + Enter opens Commit Signing preferences. Clone/Init remain disabled in non-native preview as intended. This is screen-navigation evidence only: workspace reads are unavailable without the native bridge, so provider draft/remote reads/writes and actual clone/init remain unverified. Screenshot captured locally at /tmp/floe-actions-signing.png (ephemeral evidence, not a packaged asset). No app build, credential action or repository mutation.

## Direct PR / Issue task navigation

Actions now exposes View pull requests and View issues. A new Launchpad receives the requested initial view and supported current-repository suggestion; an existing Launchpad uses a lifecycle-managed view request rather than remounting. The existing provider navigation guard mediates changing tabs and settings departure remains guarded. Existing scope/search/workspace selection is retained; switching task view increments saved-view selection version just like clicking its tab. Workspace save/load or other busy state blocks the request. The repository ISSUES entry reuses this path. Existing Actions/sidebar references apply; no provider requests are automatically started. TODO: both commands from repo and already-open Launchpad, dirty PR↔Issue Keep/Discard, busy workspace, retained search/scope, settings handoff, saved-view highlighting, keyboard focus, native provider acceptance. TypeScript/diff checks passed; no app build.

Direct-task navigation follow-up: requesting the already selected task view now returns without running provider departure guards, closing its item panel, or resetting the saved-view selection. Different-view requests still require the existing guard. TODO: open dirty PR → View pull requests retains editor/text without discard prompt; View issues prompts; same-view request from retained Settings returns to existing panel.

## Shared Launchpad destination routing

The same typed view-request path now connects Actions to PRs, Issues, WIPs and Repositories. Existing screens, provider departure guards, default normal Launchpad entry and same-view draft retention are reused. Search keywords identify the destination instead of matching unrelated provider commands. Repository list remains responsible for Browse/Clone/Init/favorites/recent entries; no new storage or backend operation. TODO: all four from a closed Launchpad, all four while mounted, same-view no-op, dirty provider departure, saved workspace scope, repository query retention, empty/native-preview states. Reference remains live/011-command-palette.jpg and existing Launchpad captures.

## Successful repository operation destination

Open, Clone and Init now share finishRepositoryOpen: first activate the confirmed snapshot (including draft restoration), then close the dialog/Launchpad/Preferences and clear the path. Retaining Launchpad during dialog cancellation exposed that Clone/Init previously did not close Launchpad on success. Null native results and failures retain the prior screen/input; if activation fails, success cleanup does not run. TODO: each operation success/cancel/error, unborn clone, current-draft save failure, restored target draft, and resulting WIP screen. OpenRepositoryWips already selects repositories through the same activation flow; no backend change.

## Unsupported entry disclosure

Cloud Patches, Teams and Upgrade retain their existing reference positions but are now disabled with specific explanations instead of opening a generic unavailable notice. The icon-only create-cloud-patch control also has an accessible label. No backend implementation is claimed. Source scan found all exported top-level feature components referenced, but that static reachability check does not prove end-to-end usability or full parity. TODO: disabled/tooltips/accessibility inspection and confirmation that implemented sidebar groups remain enabled.

## General Preferences retained-view handoff

With the parent provider departure guard now connected, all showPreferences entries retain the mounted Launchpad behind Preferences instead of clearing it. Search, selected task view, scope and repository query survive normal settings close. Provider item editors still follow their existing guard (Keep cancels departure, approved departure closes the editor); this is not a promise to retain discarded drafts. Explicit Gitflow-open, commit-template application and repository-identity editing leave Launchpad for the repository action. TODO: top Settings/Profile/Actions→close preserves view/search, dirty editor Keep/Discard, commit-template applies to visible repository, Gitflow/identity targets, busy settings, Escape and focus return. This supersedes the earlier generic-settings-unmount limitation.

## Browser grouped navigation evidence (2026-12-03, source 2e7f3ad)

Confirmed Actions → View repositories selects REPOSITORIES; entering `retained-repositories`, opening top-level General settings and closing retains both view and query. Actions → View work in progress switches the mounted Launchpad to WIPS; Actions → View repositories returns with the same repository query. Unsupported Upgrade/Cloud Patches/Teams were visibly disabled with specific accessibility help. Native data, provider drafts, repository mutation and visual parity remain outside this browser preview check. Screenshot: /tmp/floe-retained-repositories.png (ephemeral). No local app build or remote mutation.

## Shared destination catalog

Launchpad tabs and Actions now use one typed destination catalog for PRs, Issues, WIPs, All, Snoozed and Repositories. This connects the existing All/Snoozed views and prevents tab/command destination drift. Display order and existing screen components remain unchanged; no saved preference schema change. TODO: all/snoozed commands from closed and mounted Launchpad, scope and snooze preservation, same-view no-op and guarded different-view navigation.

## Start-view settings destination

General Preferences options and persisted-value validation reuse the shared destination catalog. Save and Open Launchpad now passes the selected view into guarded destination navigation, including when Launchpad is already mounted; previously it could reopen the retained old view despite saving a different default. Failed save does not navigate. Normal top-tab entry still preserves an already-open view. TODO: choose each destination, save failure, already mounted versus closed Launchpad, other unsaved settings, workspace busy, and persisted default after reopen. Existing preference keys/IDs remain unchanged.

Browser check at 16d107a (2026-12-03): with Launchpad already open, General → Launchpad Start View All → Save and Open selected ALL immediately. Reopened settings, restored original Pull requests, and Save and Open selected PULL REQUESTS. No native/provider writes or builds. This verifies the normal mounted-view handoff; failed persistence, dirty provider/other settings and busy paths remain TODO. Screenshot /tmp/floe-start-view-all.png is ephemeral.

## Active-screen keyboard boundary

While Launchpad is open, the underlying repository toolbar, graph/staging workspace and status bar are inert. Top repository tabs, global settings and the global Actions shortcut remain available. The repository commit-search shortcut no longer opens a hidden repository search behind Launchpad. This changes interaction availability, not the reference layout or native permission checks. TODO: Tab/Shift-Tab stays in active Launchpad/header, Actions keyboard entry, provider modal focus, Settings round-trip, closing Launchpad restores repository controls, repository search works after close. Existing full Launchpad reference composition applies.

## Empty-feed reference composition

PR/Issue empty feeds now opt into a shared card presentation instead of rendering an empty table header. The card uses left-aligned heading/explanation and compact horizontal provider buttons that wrap on narrow windows, based on official/83adb16ca28b-connect-integration-launchpad-2025_2x.png. Populated tables, other table consumers and existing service-navigation behavior retain their paths. No visual parity claim until rendered comparison. TODO: initial/loaded-empty/filter-empty PR and Issues, narrow/light themes, service settings click and return, loading/error presentation, populated table columns unchanged.

Rendered preview check (2026-12-03): empty PR card has no table headers and uses horizontal provider actions. Added scoped button border/background after comparison showed text-like controls; existing theme variables reused. GitHub click opens Integrations and Return restores the card. Underlying graph/staging/toolbar/status controls are absent from Launchpad's accessibility tree after the inert change. This is not proof of native data, full keyboard traversal, narrow/light layouts or complete visual parity; browser preview displays native-workspace-unavailable messages. Screenshot /tmp/floe-empty-service-card.png is ephemeral.

Visual follow-up 2026-12-03: Save a View sits immediately after task tabs; group headings align left; duplicate workspace loading/failure notices are removed from the parent because LaunchpadWorkspaces already renders the actionable notice and Reload control. Hosting buttons share ProviderIcon with integration preferences; unavailable providers retain disabled state and explanatory tooltips. Browser reload confirmed the GitHub service entry still opens Integrations. TODO: loading/warning/reload recovery with the native workspace bridge, saved-view overflow, narrow windows and populated workspace groups.

## Repository menu presentation — 2026-12-03

Commit context menus use reference order and separators from live/006-commit-context-menu.jpg, with checkout first, grouped branch/reset/replay, comparison, then tag actions. Revert and Cherry-pick open the existing preview with the requested operation. An existing conflict draft overrides that initial choice. Lightweight and annotated tag entries explicitly initialize their form modes, preventing the previous form's state from leaking into the next entry. Unsupported commit-worktree/edit-message/drop operations were not added as pretend actions. Reset exposes only the existing soft-reset review.

Shared menu separators preserve direct menuitem keyboard traversal. Browser preview checked menu layout and viewport fit at 1280×720; writes are disabled in preview. The focused replay regression suite passed 9 tests, including initial Revert and persisted draft precedence. TODO: native context entry → preview selected operation; cancel/no mutation; tag modes and signing-only capability; reset submenu keyboard traversal; scrolling/edge placement and light theme. No local build or real repository mutation.

## Clone / Initialize dialog composition — 2026-12-03

Based on live/028-clone-dialog.jpg and live/029-create-repo-dialog.jpg, the existing repository dialog now has a full header, a shared source rail, right-side labeled fields and a right-aligned submit action. Open remains compact with recent repositories. Existing mode switches are retained in the header. Provider browsing/creation is unavailable; source entries communicate this and cannot trigger actions. Existing literal full-path semantics, HTTPS credential flow, busy lock and callbacks remain unchanged. Name/parent folder separation, templates/licenses, shallow and sparse cloning were not added as nonfunctional controls.

TypeScript and the 4 existing repository-dialog tests passed. An isolated browser fixture rendered Clone and Create using the real component and application styles; no repository operation was invoked. The fixture was removed afterward. Screenshots in /tmp are ephemeral. TODO: native Open/Clone/Init success and cancellation, mode changes retaining entered values, long path/error overflow, narrow/light theme, keyboard focus and pending system dialog state. This is composition alignment, not complete original-feature parity.

## Reference sidebar folders — 2026-12-03

Local and remote branch lists now use a shared ReferenceTree with slash-separated folders, alphabetic sibling order, original full reference names for callbacks/tooltips, and the existing ReferenceFolder collapse/search behavior. Rendering bounds folder nesting to 32 levels and leaves the remaining suffix intact. LOCAL's expanded body fills available sidebar space, keeping the other groups below it as in live/033-expanded-sidebar.jpg. Repository operations and capability checks are unchanged.

Browser preview: collapse feature, search sidebar → matching feature/sidebar exposed, clear search → feature returns to its collapsed state; expanded tree screenshot saved temporarily. TypeScript and existing RemoteList regression tests (3) passed. TODO: native multi-level local/remote refs, identical leaf names in separate folders, large reference sets, narrow sidebar scrolling, remote symbolic HEAD, keyboard context-menu entry and light theme.

## New Tab repository home — 2026-12-03

The top +, Actions New Tab and Cmd/Ctrl+T open a repository-home screen based on live/001-new-tab.jpg: Open/Clone/Create, recent paths, integration entry and resources. RepositoryStartActions is shared with Launchpad repositories. The Home recent-row menu uses the shared reference menu and existing open/forget callbacks. Integration/shortcut/preferences resources route to implemented settings pages; no fake documentation or provider actions. The underlying repository controls are inert. Settings close retains Home; switching to Launchpad/repository or completing Open/Clone/Init exits it. Open dialog cancellation retains it. Repository-specific template/identity/Gitflow settings actions return to the repository destination. Branch-filter shortcut uses the provider leave guard before returning to the repository. No new native capability.

Browser preview verified + and Cmd+T → New Tab, Connect Integrations → correct settings page → close → retained New Tab. The screenshot has empty recents because the browser has no native workspace bridge. TypeScript passed; consolidated frontend suite 224 tests / 63 files passed. TODO: native recent loading and forget recovery; Open/Clone/Create success/failure/cancel; switching/closing real repository tabs with drafts; Escape/Tab traversal and Actions from Home; dirty provider Keep/Discard on New Tab; Windows Ctrl+T; light/narrow layout and long recent paths. No package build.

## 2026-12-03 repository panel screen batch
- Compared live/002-graph-wip.jpg and live/005-commit-details.jpg. Commit message card, author/parent row and WIP return banner now follow reference order; existing actions are in a shared compact PanelTools disclosure. Metadata/copy/signature information remains under Commit information.
- Changed-file filters/sort moved to a compact tools disclosure; Path/Tree stays primary. Working groups now collapse, select/invert moved to group tools, selection checkboxes appear on hover/focus/selection. Existing operations and safeguards retained.
- Graph paging row only shows when paging/search has context; commit selection opens through Graph options rather than a permanent extra row.
- TypeScript and consolidated frontend 224 tests / 63 files passed. Browser demo confirmed Commit actions open/Escape close, View Changes return, group collapse/expand, filter application/clear. Screenshots /tmp/floe-commit-details-fidelity.png and /tmp/floe-working-changes-fidelity.png (ephemeral).
- TODO: actual changed commit files, native selection mutations, light theme and narrow-pane overflow; demo does not prove native operations.

## 2026-12-03 toolbar branch picker
- Compared live/025-branch-picker.jpg. Toolbar branch label now opens a searchable dropdown with current branch highlight; existing checkout and current-commit navigation are wired. Sidebar entry remains available.
- Preview verified search filtering and Escape restores trigger focus. Demo checkout stays disabled. Native dirty/worktree-occupied checkout acceptance remains TODO.

## 2026-12-03 diff composition
- Compared live/003-diff-unstaged.jpg. File path/whole-file stage/close remain in header. Edit, file/diff/history, hunk arrows and layout controls now share one compact toolbar; secondary file navigation, before-file/image/reveal and patch tools remain in disclosures. Search opens via toolbar or Cmd/Ctrl+F.
- Validated unified patches now show before/after file line numbers derived from the parser, including context. Raw patch headers are hidden by default but retained and available from Diff actions; searching exposes them. Unsupported/limited patches retain raw text/line fallback. Backend hunk/line identifiers are unchanged.
- Frontend suite 224/63 passed before two new gutter regression cases; targeted DiffView/lineSelection/splitDiff 20 tests passed including new cases. Browser confirmed search results, Escape/return focus, Unified/Split and restore. Screenshot /tmp/floe-diff-fidelity.png.
- TODO: native stage/unstage from header/hunks, export patch, long paths/narrow panels, multi-file provider diffs. No actual repository mutation or local package build used for this batch.

## 2026-12-03 provider table composition
- Compared official/2267b0d77fe1-launchpad-open-pr-panel-2025_2x.png and 630625d13d3b-github-pr-view-launchpad.png. Shared ProviderItemStatus, compact avatar fallback and split action group now apply to single-repository PR/Issue and workspace task tables. Existing open-panel, pin, snooze and copy operations retained. No unsupported Open in GitHub action was added.
- PanelTools can float via portal to escape table clipping; outside click, viewport/ancestor scroll and Escape close it, with Escape returning focus.
- Isolated synthetic visual fixture confirmed table composition, menu escaping short table, local pin toggle and Escape focus return. Fixture files removed; /tmp/floe-launchpad-table-fidelity.png is presentation proof only. No provider requests or actual preferences changed.
- TODO: native feed/action acceptance, table column preferences and narrow-window horizontal scrolling.

## 2026-12-03 revision and branch composition
- Compared live/034-stash-details.jpg and live/007-create-branch.jpg. Commit/Stash share RevisionPanelHeader and RevisionMessage; file status symbols share FileChangeIcon. Stash apply/pop/drop/restore-index remain in actions; base/copy/filter and area-separated file selection remain available. Author metadata is not invented for stash payloads lacking it.
- Create branch uses an inline graph-anchored form instead of the central modal. Existing mutation, refresh-on-failure, current-checkout semantics and modal guard remain. Enter submits and Escape cancels unless busy.
- TypeScript and existing StashPanel selection/escaping case passed. Synthetic fixture confirmed presentation, anchor placement and Escape dismissal; fixture removed. Screenshots /tmp/floe-stash-fidelity.png and /tmp/floe-inline-branch-fidelity.png.
- TODO: native branch creation/failure/retry from toolbar and commit menu, virtualized/offscreen anchor, stash writes and area/filter interaction. No native mutation performed.

## 2026-12-03 reference context menus
- Compared official/1b16f25e2590-gkd-10-5-create-worktree.png. Local branch context menu follows upstream, merge/rebase, checkout, worktree and branch grouping; action text states the actual source/target direction. Current-branch Pull/Push and Create branch here reuse existing handlers. Non-current Pull/Push stay disabled with an explanation.
- Reference row menus suppress redundant headings; long menus fit upward within the viewport. Browser demo confirmed full menu and Escape returns to its branch trigger. /tmp/floe-branch-menu-fidelity.png. Native network/branch writes remain TODO.

## 2026-12-03 worktree sidebar entry points
- Compared official/1bbf40055dbf-gkd-10-5-worktrees-actions.png. Sidebar menu now exposes existing Remove this worktree and Lock/Unlock directly, with original grouping; duplicated branch/name descriptions are removed.
- Sidebar and manager reuse the same removal preview and lock handlers. Existing archived-removal confirmation/receipt, expected lock state, write restrictions and busy guards remain. No backend capability added.
- TypeScript passed; native removal/lock flow from this new entry point remains TODO. No personal repository was mutated.

## 2026-12-03 graph search / command palette reference batch
- Compared live/008-search-results.jpg and live/011-command-palette.jpg. Graph search now overlays the graph, retains all rows and edges, dims nonmatching labels, exposes count and previous/next navigation. Enter/Shift+Enter selects matches with existing commit read path. Search options retains bounded native full-history search. Counts explicitly cover loaded commits; no global-history completeness claim.
- Command palette now sits below the toolbar, has a single input header and alphabetized existing actions; disabled commands remain truthful. Arrow navigation/Enter and existing modal Escape focus handling retained.
- TypeScript passed. Browser demo verified search count/selection, graph topology, Escape, command query → Integrations route. Native full-history search and large/offscreen result navigation remain TODO. No Git/provider writes.

## 2026-12-03 file history / blame reference batch
- Compared live/030-file-history.jpg and live/031-file-blame.jpg. Repository file history now uses a full-width title with left history list and right Diff/File/Blame content; ordinary sidebar and panel dividers are hidden only in history mode. Close and Escape clear the history surface.
- Compact history rows show author initials, summary, date and SHA. Page-scoped filters, copy actions, scan metadata and full-commit route remain in shared menus. Real pagination, scan-limit warnings and rename path remain visible/available. End-of-history shown only when backend nextOffset is null and limitReached is false.
- Blame groups repeated attribution visually, keeps per-line commit access/title, line numbers and source data; search is explicitly opened and wrap/copy stay accessible. API does not provide commit summary for blame, so no summary is fabricated.
- Synthetic component preview confirmed two-column layout and attribution grouping; no native history reads or writes were run. Existing escaping/attribution and history paging tests passed (2), TypeScript passed. Native rename/page/large-list acceptance remains TODO.

## 2026-12-03 shared conflict editor reference batch
- Compared live/027-merge-editor.jpg. New shared ConflictEditor presents Current (A), Incoming (B), optional Base and lower Output; Merge and Replay previews expose Open merge editor for each real conflict. Existing immutable content API is reused with the original snapshot/revision and scope. Whole-file resolution writes reuse existing draft callbacks; no backend hunk merge/AI feature added.
- Read-only mode remains until a draft is started. Read failure is shown inside editor, absent/binary/oversize/encoding/truncated versions remain explicit, pending reads disable actions. Dirty text asks before closing; save failure does not mark text clean before a saved matching draft is observed.
- Synthetic browser fixture verified both reads, output edit, Escape → Keep editing protection and reference composition. Fixture removed. Existing Merge/Replay tests: 16 pass; TypeScript passed. Native save/failure/reopen/Continue and version-read races remain TODO; synthetic evidence is not a repository mutation test.

## 2026-12-03 File View toolbar batch
- File View / Blame now receive the same existing navigation toolbar as Diff; duplicate rows removed. Copy/source metadata/go-to-line live in shared menus; Find is explicit and Cmd/Ctrl+F opens it, Escape clears/closes. Existing image, Markdown, LFS, truncation and encoding behavior remains.
- Shared toolbar height measurement keeps the find row below wrapped controls; compact controls verified in a 480px synthetic panel. Search returned 2 matching lines and displayed code remained escaped. Existing FileContent/Blame/Merge tests (9) and TypeScript passed. Fixture removed. Real native file/Markdown/LFS screen interactions still TODO.

## 2026-12-03 Repository Management workspace groups
- Compared official/3c6705142e1f-workspaces-tab-2025_2x.png. Repositories now shows existing saved named workspaces as colored collapsible groups, repository/owner/local-path columns, task and management shortcuts; local state is labeled Local rather than falsely Cloud. New integrations shortcut uses existing settings route.
- Existing selected-workspace save API connects a group to Launchpad tasks or local-link management; existing local-path open callback opens linked repositories. Unlinked rows route to link management. No multi-repository fetch or provider features added. Reload can recover absent/failed workspace settings without requiring a loaded state.
- Synthetic component preview verified column layout, long names, expand/collapse and link callback. TypeScript passed. Actual native saved-workspace navigation, revision-conflict failure and open-path failure remain TODO.

## 2026-12-03 Gitflow reference panel
- Compared official/60bf00d3402f-giflow-panel and f0c2daa4767f-finish-release captures. Gitflow is positioned beside the sidebar with shared arrow mark, Start/Finish button grids and focused finish form. Existing target plan is retained in Review merge targets; reload/preferences move to shared tools. All readiness, signing/identity, tag reuse, dirty-tree, recovery and retry gates are unchanged.
- Shared configuration predicate fixes sidebar/panel disagreement about absent branch names/prefixes. Unconfigured (both main/develop absent) and demo Gitflow sections are hidden; existing preferences/Actions entry remains. Incomplete or warning configurations still expose Configure.
- Synthetic browser preview checked initial and release-finish forms. No start/finish operation executed. Native anchoring at alternate window widths and actual retry/finish flows remain TODO. TypeScript passed.

## Changed-file tree fidelity (2026-12-03)
- Reference: live/036-commit-options.jpg. Shared Expand All / Collapse All control in working and committed file trees; hover/focus folder staging actions. Collapsed working-file groups release their height instead of leaving empty space. Selection menu floats outside clipped list.
- Preview: tree → collapse folders → collapsed Unstaged group visibly removed rows and reclaimed its space. TypeScript passed. Native stage/unstage is unchanged and not rerun in this presentation batch.

## Remote configuration screen (2026-12-03)
- References: official/ebe449fd1f21-add-remote_2x.png and 1752a23049b7-remote_2x.png. REMOTE header hover/focus + entry opens a sidebar-adjacent Add/Edit Remote form. Existing URL operation retained; hosted pickers visibly unavailable. Separate push URL remains accessible in disclosure.
- Shared useSidebarPanelPosition now positions both Remote and Gitflow panels. Existing endpoint replacement and credential-entry notices retained.
- Synthetic browser fixture: name/fetch URL/separate push URL reached the exact callback, no network or repository writes. TypeScript passed. Native save/cancel/revision failure acceptance remains TODO.

## Rebase conflict screen reuse (2026-12-03)
- live/027-merge-editor.jpg: Rebase resolution now opens the same A/B/Output editor as Merge and Replay. Existing bounded rebase contents are presented directly without extra reads or invented object IDs. Quick resolution remains available in a disclosure.
- Shared editor can load a complete source version into editable output; saved whole-file side/text/delete output is displayed when available. Existing write callbacks, busy gates, pending-step and Continue/Abort rules retained.
- Synthetic browser fixture: open editor → Edit this version → Save edited resolution updated saved state and cleared dirty indication. Existing rebase/merge/replay tests: 19 passed; TypeScript passed. Native rebase conflict application/restart remains TODO.

## PR / Issue detail composition (2026-12-03)
- official/463e42032b25-github-pr-view-2025_2x.png: shared detail summary (number/title/status/branches), GitHub header mark, refresh in header, compact item action menu, common pencil edit controls for description and metadata. Removed duplicate repository/copy rows; repository stays in action details. Reviewed commit remains in disclosure.
- Synthetic expanded detail checked against reference; metadata sections use a single divider and compact right rail. Edit labels opens the existing edit form. Native provider loading/writes and dirty navigation remain TODO; no GitHub request or write was made in this check.

## Worktree creation entry flow (2026-12-03)
- Reference official/1b16f25e2590-gkd-10-5-create-worktree.png confirms branch → Create worktree entry. That existing entry now opens a focused Create Worktree view, instead of placing its form after all worktree and recovery records. View worktrees returns to management without discarding form input.
- Management entries are compact; Name / Location / Branch are labeled. Existing filters, inspection, recovery and creation callbacks retained.
- TypeScript passed. Live GitKraken form comparison was blocked by locked macOS; no claim that the creation form matches an unseen original. Native folder selection/create/return and keyboard acceptance remain TODO.

## Light-theme screen pass (2026-12-03)
- Actual Vite app: UI Customization → Light → Launchpad → View Settings checked. Found white GitHub service marks disappearing on light panels; shared ProviderIcon now marks monochrome assets and the light adapter darkens them. Verified visible marks after reload. Returned preview to Dark.
- Screenshots: /tmp/floe-light-preferences-fidelity.png, /tmp/floe-light-launchpad-fidelity.png. Browser/native-unavailable state is explicit; this does not validate native APIs.

## Pull / Fetch menu (2026-12-03)
- official/035c981a3a21-fetch-menu-2025_2x.png: radio rows, selected green band, toolbar-aligned dropdown. Shared PanelTools now supports opt-in close-on-change; Pull retains existing mode persistence and repository-settings option.
- Actual preview verified menu layout and outside-click dismissal when opening commit search. Shared label column styling initially stacked radio/text; scoped row layout corrected and visually rechecked. TypeScript passed. Native operation semantics are unchanged and not rerun.

- Worktree follow-up: synthetic branch→create form → View worktrees → Create worktree preserved name/location/selected branch; submit reached callback with all three values. No native folder picker or repository mutation invoked. Added worktree-create.png to evidence index.

### 2026-12-03 inline Stash composer
- Reference: official/61aa97bcbf05-stash-commit-panel-2025.png, 8ee4f32cb7d1-custom-stash-wip_2x.png, 09ecffde8786-custom-stash-panel_2x.png. Commit/Stash tabs now share the right-hand composer; existing toolbar modal and inline form use the same save callback. Existing single-line/1000 UTF-8-byte backend message boundary retained; no unsupported rich stash description.
- Draft survives Commit/Stash switching; include-untracked and keep-index controls use shared floating PanelTools. Repository switch resets this session-only stash draft, explicitly disclosed. Detached/unborn/empty/read-only snapshots cannot submit.
- Actual browser preview: typed name, switched tabs and returned, toggled untracked option and observed scope text; Commit layout retained. No native mutation was performed. Evidence: design/reports/fidelity-2026-12-03/stash-compose.png.
- Grouped validation: TypeScript and 226 frontend tests passed. TODO native save/failure draft retention, keep-index and untracked scope, detached/unborn gating, modal/inline handoff.

### 2026-12-03 tag navigation and comparison workspace
- Original tag references: e44e384e3354-tag-branch_2x.png, f7108e777c3f-tag-right_2x.png. Tags now reuse ReferenceTree/ReferenceRow with tag-specific folder labels. Context menu connects existing branch creation, cherry-pick/revert preview for loaded commits, soft-reset review, comparison, deletion, copy and detail callbacks. Tag push/delete-remote and tag merge/rebase are not added; they require separate supported backend contracts.
- Original comparison reference: 3734213e708e-diff-2-commits-2025.png. Existing comparison now uses the shared full workspace surface: diff left, selected revisions and changed files right. Existing direction selectors/swap, scope/count caveats, copy controls and Before/After file callbacks retained; editor reuses DiffView/FileContentView toolbar.
- Actual tag menu preview captured; synthetic comparison checked visually and Swap cleared the previous patch/changed-file list until recomputed. Temporary fixture removed. TypeScript and 226 frontend tests passed. TODO native tag operations, unloaded-tag navigation then replay, comparison file/content/image flows and small-window/keyboard acceptance.

### 2026-12-03 submodule sidebar
- Reference: official/08182b2a0039-update-submodule_2x.png (sidebar rows and context entry points). SUBMODULES now expands its existing revision-scoped read listing instead of opening the management dialog immediately. Shared ReferenceGroupHeading/ReferenceRow and useSidebarRead retain operation gating and stale-result guards.
- Open and inspect callbacks use the existing native path validation/trust path and checkout read; missing directories/invalid paths disable open. Declaration-only paths remain visible with unavailable status. Detailed declarations and checkout information remain in the existing dialog. No add/update/delete backend was added.
- Synthetic browser fixture confirmed exact relative path callback, disabled missing directory, full nested tag names, collapsing folders and filter-forced expansion. Shared sidebar descriptions now occupy their own line. Fixture removed. TODO native submodule open/trust, checkout inspection, external revision refresh, invalid declarations and linked read-only acceptance.

### 2026-12-03 replay sequence workspace
- Reference: official/3064c952dc98-interactive-cherry-pick.png. Existing ReplaySequenceDialog uses the shared workspace, operation selector left, commit rows right, compact reorder/remove controls and shared bulk-action menu. Existing mainline parent selection, preview reset, blocker/partial-result details and Start callback retained. This is cherry-pick/revert replay, not a claim of Reword/Squash/interactive-rebase parity.
- Synthetic browser fixture verified merge-parent gate, reordered commits, reset callback and exact ordered selections/mainline sent to preview. Screenshot is synthetic, not native Git acceptance; temporary fixture removed. TODO native sequence preview/start/continue/abort entry points, focus/restart and failures.

### 2026-12-03 graph reference context menus
- Graph tag/branch labels now open their matching reference menus, rather than the enclosing commit menu. Sidebar and graph tags share one action factory; branch graph labels use the existing branch menu. Unrecognized/remote labels retain the existing commit menu. Reference: e44e384e3354-tag-branch_2x.png and the already-captured branch menu.
- Actual Vite preview verified right-click v0.2.0 opens Tag actions; Escape closes and restores graph focus; right-click feature/sidebar opens Branch actions. No mutations. TODO native enabled actions, reference updates and keyboard/sidebar equivalence.

### 2026-12-03 provider creation surface
- Reference: official/07cc617344af-pull-request-create_2x.png. Create PR/Issue now shares ProviderCreateScreen/WorkspaceScreen docked on the right. Provider strip, aligned source/target repository and branch columns, title/description, metadata and draft controls retain existing behavior. MarkdownEditor accepts a display-only label without changing accessible control names.
- Synthetic fixture mounted the real ProviderItemPanel (no API mock/write): typed title, Close opened existing discard guard, Keep editing preserved the title. Browser demo Launchpad correctly kept provider operations disabled when workspace loading is unavailable; it is not native provider acceptance. TODO native create/metadata partial failure, Issue layout, guard and keyboard acceptance within actual app. Fixture removed.

### 2026-12-03 stash context menu
- References: official/bd32b713a274-stash-options_2x.png and 8daf928d4bda-stash-left-2025.png. Stash rows use ReferenceRow and Apply/Pop/Delete ordering, plus existing details/copy actions. Apply/Pop preserve the existing toolbar default of restoring staged state, disclosed in tooltips; the details panel still offers the option.
- Fixed preview-only hard-coded stash count: header now reports actual snapshot length and expanded empty state says No stashes. TypeScript passed. TODO native menu opening and operation/confirmation behavior; actual browser demo has no stash records, so enabled stash-menu acceptance was not performed.

### 2026-12-03 remote branch menu connections
- Extended the shared reference menu composition to remote branches: existing Merge/Rebase preview, local branch creation, comparison and copy actions. Current and target branch names are explicit. Backend merge::reference_name was checked to accept the existing remote:refs/remotes contract; no backend changes.
- Synthetic browser fixture confirmed Merge passes remote:refs/remotes/origin/feature/navigation intact (including nested branch name). Native preview/apply and stale refs remain TODO. Temporary fixture removed; screenshot is synthetic.

### 2026-12-03 repository tab menu
- Reference: official/88e143959680-repository-alias.png. Right-click/keyboard tab menu exposes Close tab / Close other tabs / Close tabs to the right using the shared menu. Unsupported alias action is not added. Portal rendering avoids the tab-strip overflow boundary.
- Existing per-repository draft persistence and close API are composed for multiple tabs: save all requested drafts first, switch active repository only if it is closing, then close sequentially; report each successful close so a partial failure leaves remaining tabs available. Existing dirty confirmation now names the number of tabs.
- Synthetic browser fixture verified only right-hand handle c was requested/removed. Added failure-path tests for save failure preventing all closes, partial close failure, and keeping the active repository unchanged when background tabs close. TODO native close/reopen draft recovery and OS restart; fixture removed.

### 2026-12-03 PR merge split button
- Reference: official/b0282299fb62-merge-options_2x.png. PR merge uses readiness row and green split button; merge/squash/rebase choices have explanatory text and selected checkmark. Existing server mergeability/draft/state/locked gates retained. Custom title/body controls moved into a disclosure, still omitted from rebase payload by existing parent logic.
- Shared PanelTools supports opt-in start alignment and a containing anchor for split-button menus; existing menus keep default alignment.
- Synthetic browser fixture verified strategy change closes menu, changes primary action and retains the message draft notice for rebase. No provider write was invoked. TODO native merge outcomes, required-check rejection, stale-head and unknown-outcome acceptance. Temporary fixture removed.

### 2026-12-03 bounded graph references
- Reference: live/039-graph-dark-final.jpg. Shared GraphReferences renders current branch first and additional references as +N, keeping badges within the reference column. Full names remain available in the count menu and forward to existing branch/tag actions; unknown references retain the existing commit-action fallback.
- Graph rows use a keyboard-operable non-native-button container to avoid nested HTML buttons; Enter/Space and existing directional navigation retained. Synthetic fixture verified full long reference callback and no accidental enclosing commit selection. Actual app preview verified Down/Enter selects the next commit. No native Git writes.
- TODO native same-commit multi-reference menus, keyboard focus restoration and live reference refresh. Temporary fixture removed.

### 2026-12-03 workspace edit surface
- Reference: official/7537e5a7be42-gkd-10-2-edit-workspace.png. Editor header, identity grid, description and save action now follow the captured composition. Color selection reuses FilterSelect with inline swatches and keyboard options. Repository membership is expanded for creation and available under a counted disclosure while editing; local-only scope and draft retention remain explicit.
- Synthetic fixture verified color selection, existing repository text retained after expansion, and exact state passed to the existing save callback. No native persistence writes. TODO native workspace reload, invalid membership error path and draft preservation across navigation. Fixture removed.

### 2026-12-03 provider comment presentation
- Reference: official/463e42032b25-github-pr-view-2025_2x.png. Shared comment card now has author header, shaded Markdown body, and upper-right action menu. Existing conversation Edit/Delete callbacks moved into the same menu; code/review comments retain URL-copy action. Provider summary and people list reuse local-initial ProviderAvatar without new network image loading.
- Shared PanelTools restores trigger focus when a clicked action closes its panel and focus is still inside it; actions that have already moved focus elsewhere are respected.
- Synthetic fixture verified Edit callback and menu closure. Native provider edit/delete confirmation, permissions, cancellation and stale-body conflict remain TODO. Temporary fixture removed.

### 2026-12-03 repository management entry and layout
- References: official/305e05a94322-repo-mgmt-2025_2x.png and a65eaaa3d511-open-repo-2025_2x.png. Top-left folder now enters existing repository management instead of immediately opening the path dialog. This view has its own heading and hides task tabs; clicking Launchpad returns to its configured task view (pull requests if the configured start is repositories). Existing provider/preferences leave guards still mediate changes.
- Groups ordered Open / Favorites / Recent / named workspaces. Existing shared ReferenceRow uses an explicit label span for aligned name/path columns; menus remain unchanged. Browse/Clone/Init controls and filled group headers follow the capture. Sorting remains available in the shared display menu. Fixed lowercase GitHub icon key that showed the fallback diamond.
- Actual app preview verified folder → management → Launchpad → management. Synthetic populated rows verified Close repository callback and aligned names/paths. No native repository writes; TODO native draft guard, saved favorites/workspaces and open/close acceptance. Temporary fixture removed.

### 2026-12-03 commit file status summary
- Reference: live/005-commit-details.jpg. Existing commit detail file list can show modified/added/deleted status totals above Path/Tree via shared FileChangeSummary. Counts use the supplied revision diff, not guessed repository state; other list consumers keep their existing heading.
- Synthetic fixture verified totals and file selection callback. TODO native large/truncated revision list and filtered status-summary acceptance. Fixture removed.

- Final sidebar check removed remaining demo-only LOCAL/Viewing numbers. LOCAL reports snapshot branches; Viewing explicitly reports distinct reference labels in the loaded graph (tooltip explains page scope). No whole-repository count is implied.

### 2026-12-06 loaded task counts, quick actions and review workspace
- References: official/b5e42e0b76cf-launchpad-prs.png, d40bbd218b22-snooze-tab-launchpad-2025_2x.png, 83419bbf06d2-code-review-comment.png.
- Launchpad navigation reports loaded/filter-matching task counts. Unknown views show an em dash, incomplete pages/sources show +, failed refreshes retain a stale caveat. Saved snoozes are scoped to the selected workspace. Counts do not claim whole-account totals.
- Shared TaskQuickActions adds left-column pin and snooze entry points to personal/workspace lists through existing persistence callbacks. WIP groups now participate in Collapse All/Expand All and remain mounted after their first visit; navigating tabs no longer drops the loaded WIP snapshot.
- Review Code expands the existing detail surface into a file-rail/diff workspace; leaving review restores the prior docked/expanded preference without remounting files. Read marks, filters, selection, existing stale-head checks and native confirmations remain intact. No new provider writes or inline code-comment API were added.
- Synthetic component fixtures verified pin callback, snooze duration/menu closure/count change, and review → overview → review retaining viewed marks/filter. These are not native/provider acceptance. Screenshots: design/reports/fidelity-2026-12-06/.
- TODO native persistence/restart of task preferences; workspace switch and pagination/failure count acceptance; real PR file loading/refresh and review submission; keyboard/focus on the expanded review surface. Temporary fixtures removed.

### 2026-12-06 native menu and conflict list integration
- Installed GitKraken 12.7 File-menu ordering inspected through native accessibility. FLOE now dispatches supported File menu entries and Preferences to existing guarded UI actions on macOS/Windows. Standard Edit/Window menus remain; Quit uses the existing draft-save handshake. Close Tab has no accelerator so the standard Window Close shortcut is not shadowed. Reopen Closed Tab/sign-out are not implemented by this change.
- Shared ConflictFileList groups merge, cherry-pick/revert and rebase rows into Conflicted Files/Resolved Files. File rows open the existing conflict editor; version reads and quick resolutions remain available under a disclosure. Saved choices retain draft semantics, not an implied applied merge. Merge close is now disabled while busy. Removed outdated replay text saying sequences were not implemented.
- Worktree rows show the registration/directory name when it differs from the branch, preserving lock/missing status and original path tooltip.
- TypeScript and 232 frontend tests passed after this source batch. Synthetic conflict fixture verified exact path callback and saved resolution regrouping. Native menu compilation/acceptance is pending CI; no local build. TODO installed macOS/Windows menu clicks, draft guard and busy/modal blocking, quit persistence; native conflict editor round trips and recovery.

### 2026-12-06 repository destination and preference entry points
- Clone/Init now reuse the guarded native parent-folder picker (repository title, allowlisted purpose) and a portable folder name to fill the full destination path. Direct path entry remains available. Clone suggests a safe folder name from HTTPS URL until the user edits it; traversal, encoded separators and Windows device names are rejected by the folder helper. Existing clone/init overwrite and confirmation policies remain authoritative.
- Reference: live/028-clone-dialog.jpg. The Browse button is aligned beside the path; optional branch choice is in Clone options. Synthetic component capture verified suggested name, selected path and exact clone callback payload; native folder dialog cancellation and real clone/init remain TODO.
- Preference search now finds GPG executable/fingerprint, LFS patterns and notification controls and filters unavailable optional pages. Actual Vite app verified fingerprint result opens Commit Signing. Native View menu connects Toggle Left Panel to the existing preference; other modal/home views remain guarded.
- Grouped TypeScript and frontend checks passed. Native menu and picker API changes require their own macOS/Windows CI and installed-app acceptance; no local build was run.

### 2026-12-06 support routing and native chooser guard
- Status-bar Support no longer opens unrelated General preferences. Its shared modal lists project issue/documentation/release destinations with explicit copy-link controls and routes to the existing keyboard-shortcut page. The unimplemented 100% zoom control is disabled rather than routing to settings. Native Help entries reuse support/shortcut destinations.
- Actual Vite app observed Support → release address copy success. No diagnostics were uploaded and no external browser opener was introduced. TODO native clipboard denial and Help menu focus/draft guard.
- Worktree parent chooser now executes through App's existing operation guard, matching Clone/Init. This keeps global Escape/navigation blocked while a native picker is pending. Component-level name validation and cancellation path are retained. TODO native picker cancellation and Escape while pending.

### 2026-12-06 workspace-read failure isolation
- Personal PR/Issue inputs no longer remain indefinitely disabled solely because local workspace preferences failed to load. Workspace editing and saved pin/snooze writes remain locked; personal views receive no preference-write callbacks until settings recover. An explicit message explains that saved filters are not applied. Snoozed counts stay unknown when settings carry a warning.
- Actual Vite app (without native workspace storage) confirmed failure notice plus editable personal repository field, replacing the misleading permanent "temporarily unavailable" state. No provider request/write was sent. TODO native unreadable/corrupt workspace file, reload recovery and real read request; do not treat this fallback UI check as provider acceptance.
- Actual Vite Settings verified unsaved General edit → exit confirmation → Keep editing retains value → Discard and continue → reopen restores saved default. This does not prove native preference persistence or native menu dispatch.

### 2026-12-06 menu focus and conflict-save recovery
- Tab and graph-reference menu portals now remain under the application root so the shared modal focus trap can see them while still escaping scroll containers. Context menus own their nested Escape behavior; the shared handler keeps busy protection and focus trapping but no longer prematurely closes the whole menu.
- Synthetic keyboard fixture verified Right opens submenu, Escape closes only the submenu and restores its trigger, second Escape restores the original invoker. Real RepositoryTabs component verified Shift+F10 enters the portal menu and Escape restores the tab.
- Conflict editor now replaces manual output and clears its dirty flag only when a requested save is acknowledged through a changed saved-resolution value. Cancelled/failed saves keep the manual draft; edits after a save request cancel pending reset tracking. Unloaded saved whole-file choices explain how to preview their content.
- Synthetic fixture verified successful Current choice replaces manual text, and cancelled Incoming choice retains manual text plus close confirmation. TODO native confirmation cancellation, persistence and reopening the saved resolution. These presentation checks are not native merge acceptance.

### 2026-12-06 installed-app flow corrections
- CI artifact b43b34b was verified with archive checksum, Developer ID signature, stapled notarization and Gatekeeper assessment, then launched. Synthetic-repository acceptance covered open, stage, commit, native menus, preference draft discard, linked-worktree create/open/commit isolation and lock/unlock. No personal repository was mutated.
- Native testing exposed three integration defects: successful Worktree creation remained on its now-invalid creation form; removal confirmation appeared behind the manager; normal merge conflicts disabled the conflict-resolution entry point. The source now returns to the worktree list only after successful creation, renders removal above its manager, and uses a native canStartResolution flag separate from publication blockers.
- Removal recovery also rejected libgit2's absolute commondir, accepting only Git CLI's ../... Recovery now accepts either ../.. or the exact main repository .git path; other destinations remain rejected. Removed-worktree roundtrip, prune restoration and wrong-destination regression cases were added for CI.
- TODO: new SHA CI and installed-app confirmation of all four corrections. Existing b43b34b evidence does not validate these later fixes.

### 2026-12-06 preferences top-tab navigation
- Reference live/012-preferences-general.jpg retains the application tabs above Preferences. Preferences now behaves as a workspace region, leaving that tab bar usable while making covered repository controls inert. Nested confirmation dialogs still use the shared modal focus trap.
- Actual Vite UI verified edited Default Branch → top Launchpad → Keep editing preserves the draft and restores focus to Launchpad → Discard and continue opens Launchpad. Escape while focus is in the tab bar prioritizes the settings leave guard; repository search/actions shortcuts do not open behind Preferences.
- TODO installed-app confirmation on the final SHA; browser preview does not prove native window behavior.

### 2026-12-06 native Launchpad reads and failure presentation
- Installed b43b34b: FLOE repository returned an empty PR feed; desktop/desktop returned 62 PRs. Searching #23284 reduced the displayed count to 1 of 62 and updated tab badges. Pin then unpin persisted locally; the temporary pin was removed. No provider write was performed.
- Public list reads work anonymously. Detailed reads currently require a credential even when the native dialog offers Anonymous; anonymous selection produced PROVIDER_AUTH_REQUIRED. No token was accessed or sent for this check. Detail/review success is still unverified.
- Source now reuses the existing provider failure mapper in read surfaces, explaining authentication/retry instead of exposing a bare code. Loading/failed initial feeds no longer show a misleading empty-success/onboarding panel. Authentication policy is unchanged.
- Installed b43b34b also verified Create Pull Request → type a local title → close → Keep editing retains title → close/discard returns to the same filtered list and restores focus to Create Pull Request. No branch lookup, credential use or submission occurred.

### 2026-12-06 installed conflict/worktree acceptance and side-panel composition
- Signed/notarized CI artifact 09bf3f4 passed local checksum, codesign, stapler and Gatekeeper checks. It restored both synthetic repository tabs. The previously blocked Worktree backup restored its exact 842f600 commit and linked-only file; main did not gain that file. Removal preview now appears above the manager and Cancel returns correctly. Successful creation of flow-after-create returned to the list with a success notice.
- Native merge: Start conflict resolution enabled → both sides read → manual output entered → Current save cancelled → manual text retained and close prompted → Current save approved → Resolved Files 1 → Continue created two-parent commit 4961f022d4e51d1acbb5e031efeef3c95fed7ef4 with the expected current-side content and a clean worktree.
- Windows check 47538884162 passed 565 tests but failed the two newly added archive roundtrips with WORKTREE_BACKUP_LINK_CHANGED. Source now compares ordinary/verbatim Windows drive prefixes while retaining exact remaining path components and rejecting other drives/parent traversal. This requires fresh Windows CI. macOS check at that SHA passed.
- Following live/026-merge-conflicts.jpg, Merge and Cherry-pick/Revert share RepositoryOperationPanel at the detail side, leaving graph context visible. Conflict entries are excluded from regular changed-file summaries and their incomplete merge-index diff is not presented as deletion. File → full conflict editor → Escape restores file-row focus in a synthetic fixture. New layout still requires installed acceptance.
- Frontend consolidated check: 238 tests / 67 files and TypeScript passed. Temporary visual fixture files removed.

### 2026-12-06 branch-tip menu completion
- Reference official/ecdff0fa4e11-cherrypick-left-panel_2x.png: local branch menus now expose existing Cherry-pick, soft Reset and Revert previews. Tag replay actions resolve commits through the existing bounded history search when they are outside the loaded graph page, instead of requiring a manual page change first. No new Git write implementation.
- Rebase conflict resolution now shares RepositoryOperationPanel with Merge and Cherry-pick/Revert. Sequence previews suppress incomplete conflict-index diffs just like individual replay previews.
- Actual Vite menu layout and Escape/focus return checked in read-only preview. TypeScript passed. Native actions and off-page lookup remain TODO; Mac locked during this batch.

### 2026-12-06 remote reference actions and rebase preview
- Reference official/be61ddddcf58-rebase-N-commits.png shows remote-reference Reset/Revert entry points. Remote branches now reuse the same Cherry-pick/Reset/Revert action factory as local branches and tags. Existing writable/detached/current-tip gates and bounded off-page lookup remain in force. No remote write is implied: these previews act on the current local checkout.
- Rebase preview now shares the repository operation panel used by merge/replay/resolution, keeping the graph visible and matching its confirmation layout.
- Synthetic browser fixture verified remote Reset submenu forwards the target SHA, Rebase opens the right panel, Resolve invokes the existing callback, and Escape restores the remote-row menu trigger. Fixture removed. TypeScript and 238 frontend tests passed after the main batch; final visual footer-only adjustment checked in browser.
- TODO installed final-SHA remote-reference actions, clean/conflicted rebase publication and cancellation. This synthetic capture does not prove native acceptance.

### 2026-12-06 linked-worktree tab groups
- Reference official/7a188ba72dc0-gkd-worktree-tab-groups-01-v4_2x.png. Snapshot metadata now includes an opaque common-directory group identity and a linked-worktree flag independent of write capability. Linked checkouts use the Worktree icon; related tabs share a boundary and main checkout precedes linked tabs. Display names never determine membership. The marker is visual grouping only, not a drag/reorder control.
- Shared RepositoryTabs owns its layout CSS. Close tabs to the right follows the displayed grouped order; existing parent draft-save/close flow is retained.
- Synthetic browser fixture verified four out-of-order input tabs become main → linked1 → linked2 → unrelated, and closing to the right of linked1 requests only linked2/unrelated while retaining focus. 240 frontend tests / 68 files and TypeScript passed. Added native identity/isolation regression for CI; not run locally.
- TODO final-SHA native grouping after open/restart and tab close with saved commit drafts; Windows native display.

### 2026-12-06 worktree-aware branch picker
- Reference live/025-branch-picker.jpg. Opening the branch picker in a main checkout lazily reads the existing Worktree listing through the shared operation gate. Occupied branches show Worktree rows and open their checkout path instead of attempting checkout in the current directory. Missing/invalid Worktrees remain disabled, while a removal lock does not disable opening. Ordinary branches retain the existing checkout path.
- Listing failures are explicit and do not invent Worktree availability; backend checkout restrictions remain authoritative. Linked-checkout listing itself is still unsupported here and is not requested. The existing manager is available directly from the picker.
- Synthetic fixture verified exact Worktree path callback, no duplicate checkout row for its branch, invalid row disabled, manager callback, ordinary branch checkout, and trigger focus return. Repository tab Arrow/End navigation was also checked without automatic activation. Fixture removed; native picker → approval → saved-draft tab switch remains TODO.

- Follow-up: picker re-opening invalidates its prior listing; Retry restores the search-field focus before replacing the error controls. A synthetic hook fixture verified failed lookup → retry/read 2 → Escape → reopen/read 3, without a retry loop. Native snapshots now explicitly report whether Worktree listing is supported; linked checkouts and absorbed submodules show main-checkout guidance instead of attempting unsupported metadata reads. Added capability assertions to native fixture tests for CI.

### 2026-12-06 developer preview startup
- Installed developer-test builds opened Web Inspector on every launch, covering the app until manually dismissed. Developer-test now keeps it closed on launch and adds Help → Toggle Developer Tools (Cmd+Option+I on macOS, Ctrl+Shift+I on Windows). Production builds do not gain the developer menu or devtools feature. Updated developer-test instructions.
- No local native build; both normal and developer-feature compilation are delegated to CI. Installed startup/toggle/shortcut acceptance remains TODO while the Mac is locked.

Installed0ede05c additionally verified closing the workspace editor and Continue workspace draft preserves name/description. Reopening via Repository Management with an existing draft remains a distinct unverified route.

## Repository column navigation — implementation pending acceptance
- Shared repository-column links now open explicitly linked local repositories through the existing guarded Launchpad navigation. Selected workspace links take precedence; ambiguous clones remain text rather than choosing an arbitrary path. Applies to PR/Issue tables using ProviderRepositorySummary.
- Reference: official/b5e42e0b76cf-launchpad-prs.png repository/branch column; existing table composition retained.
- TODO: linked PR/Issue navigation, dirty draft Keep/discard, missing/ambiguous links, storage warning and busy state. No tests/build/package executed for this change per user instruction.

- The same local repository action is now available in personal/workspace PR and Issue row menus and item detail action menus. Uses OpenLaunchpadRepository and the shared destination resolver; existing navigation guards still handle edited descriptions/comments/reviews. TODO: menu-to-repository navigation with dirty nested drafts and in-flight operations. No checks executed.

- Unlinked or ambiguous repository menu actions now route to workspace local-link management (or Repository Management when no unique workspace exists). A selected workspace with no link no longer silently opens a clone from another workspace. TODO: missing-link and multiple-clone routing, dirty-draft cancellation and unavailable workspace storage. No checks executed.

- Workspace local links now expose Locate in filesystem and Clone repository via shared repository-start navigation, using the existing native open/clone dialogs and draft guards. No arbitrary folder path is stored as a valid linked repository; selection still comes from opened repositories. After opening, return to workspace and refresh to link. TODO: cancellation/return, clone failures and pending workspace drafts. Reference: official/7537e5a7be42-gkd-10-2-edit-workspace.png locate/clone entry points. No checks executed.

- Integrations settings now has a compact Launchpad destinations menu for Pull Requests, Issues and Repository Management. Initial opening uses the entered repository; an existing Launchpad uses its view request/dirty-draft guard and retains scope. Existing Return to Launchpad keeps the current view. TODO: settings draft and Launchpad draft cancellation, selected workspace scope, empty repository management route. No execution checks.

- Workspace local-link management now includes repository/path search, Unlinked only and visible counts. Linked rows share the existing menu components for Open local repository, Copy local path and Unlink from workspace. Unlink only saves the workspace association; no repository/file deletion. TODO: filtered selection, link-save failure, clipboard failure and saved link reopening. No tests or builds run.

- Saved pins/snoozes now use shared TaskGroup/ProviderTable composition with shared toolbar search, collapse controls, view-column preferences and local repository navigation menus. Snoozed entries show their saved expiry. IDs remain explicitly Saved ID, not guessed issue/PR numbers; remote details are still not loaded by this fallback list. TODO: expiry, filtering, group collapse, linked/unlinked navigation and failed unpin/unsnooze persistence. Reference: official/d40bbd218b22-snooze-tab-launchpad-2025_2x.png. No execution checks.

- Implemented Snooze until tomorrow at 9:00 AM in shared quick actions and task preference menus, including workspace results. Computes next calendar day at 09:00 in the current local timezone, then saves an absolute timestamp through existing persistence. Existing 1h/4h behavior retained. TODO: DST transition, year/month rollover, timezone change after saving, invalid timestamps and persistence failure. No tests/build executed.

- Snoozed quick menus now allow rescheduling directly to 1h, 4h or tomorrow 09:00 while keeping Unsnooze available. Saved task rows share pin/snooze controls, including re-pin and expiry changes through existing persistence. TODO: failed reschedule leaves previous expiry, concurrent clicks, expired-entry disappearance. No checks executed.

## UI matching resumed — no CI/package checks
- Shared preferences rail/profile rows and General label/control geometry aligned to live/012-preferences-general.jpg. Submodule checkbox explanation is inline; Remember tabs no longer repeats its label.
- Launchpad title spacing, table vertical alignment/headers, repository/branch badges and row selection use shared reference styling. References: official/b5e42e0b76cf-launchpad-prs.png and 2267b0d77fe1-launchpad-open-pr-panel-2025_2x.png.
- Not yet visually accepted in installed app; no test/build/CI/package executed. Continue matching remaining pages; do not claim full parity.

- Repository Management composition: compact title, Browse/Clone/Init action band, single search band, denser group/row spacing and inline open/close/recent-removal actions. Shared ReferenceRow gained optional trailing actions; other uses retain their current structure. Original reference: official/305e05a94322-repo-mgmt-2025_2x.png. No synthetic branch/status badges were added when data is unavailable. Visual acceptance deferred; no CI/package/tests.

- Launchpad tab underline/count badges, joined Personal/Team controls, View Settings entry, collapse/search band, workspace-filter spacing and task-group headings aligned to official/2267b0d77fe1. Repository search flex selectors corrected to actual shared provider-search class (previous launchpad-search selector matched no element). Existing behavior and unsupported-feature boundaries unchanged. No tests/build/CI/package execution.
