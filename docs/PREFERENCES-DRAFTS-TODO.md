# Preferences draft protection

Implemented: a shared PreferencesDrafts context tracks dirty General, UI Customization, commit-template and author-identity fields across visited categories. Exit Preferences and bubbled Escape request the existing discard confirmation. Keep editing restores focus; Escape in the confirmation keeps editing. Saving/discarding General settings or saving a template updates its baseline; failed saves retain dirty state. Existing provider discard dialog wording remains its default. No new design system is introduced.

Reference composition: design/reference/screenshots/live/012-preferences-general.jpg; category layout and existing controls are retained.

## Remaining integration
- App-level Launchpad and existing repository-tab navigation, settings reopening, Gitflow handoff, applying a commit template and editing repository identity now use the shared leave coordinator. The first requested transition is retained until Keep editing or Discard; later clicks cannot replace it. Global Escape from the top bar uses the coordinator too.
- Opening the repository chooser (including its initialize/clone modes) and closing an existing repository tab now pass through the coordinator before leaving Preferences. Native shutdown requests also pass through it before existing draft/workspace flush. Keep editing sends a negative shutdown acknowledgement so a later quit can be retried. A second request while confirmation is already pending is rejected rather than left waiting.
- Audit remaining indirect repository activations (worktree/submodule/open-path callbacks) and OS-forced termination separately; force quit cannot be intercepted.
- Gitflow now registers dirty state alongside author identity. Their native save/load operations also block leaving until finished; rejected shutdown is acknowledged as cancelled. Identity reload/reset and explicit template reset retain their current behavior. Other settings panels require separate review.
- UI preferences now merge incoming saved values into untouched fields while preserving local edits. Same-field conflicts retain the local value and show a warning; Save chooses local values and Discard unsaved changes restores the latest saved values. Successful saves clear the dirty baseline immediately.

## Acceptance TODO
- Edit each registered panel; Exit opens confirmation; Keep editing retains values and focus; Discard closes.
- Change categories with multiple dirty panels, save one, then Exit: remaining edits still prompt.
- Save every dirty panel successfully: close without a prompt. Storage/native save failure still prompts.
- Escape closes a nested filter first; Escape in settings prompts; Escape in confirmation returns to editing without closing settings.
- Native operation in flight, IME composition, initial async identity/template load and repository switch.
- macOS and Windows installed-app acceptance remains unverified. TypeScript no-emit and diff checks passed; no local app build.

## Coordinator checks

TypeScript no-emit and the existing 57-file / 193-test frontend suite passed after integration on 2026-11-29. This suite does not exercise the new interactive coordinator. TODO: dirty settings → each handoff → Keep editing causes no repository/request/draft mutation; Discard executes the chosen transition once; repeated navigation keeps the initial destination; General Save and Open Launchpad does not prompt for the just-saved General draft, but still protects dirty fields in another category.

### Exit/chooser scenarios

TODO: dirty settings → native quit → Keep editing → quit again → Discard; confirm existing commit/workspace drafts still flush before exit. Test another operation starting while the confirmation is open (quit must remain blocked), two quit requests, chooser open cancellation, close current/background repository tab, initialize and clone after leaving settings. No new window-destroy permission or shutdown bypass is added. TypeScript no-emit and diff checks passed after this integration; native interaction remains unverified.

## Departure coordinator regression evidence

Five focused tests passed on 2026-11-29 for the coordinator used by PreferencesDrafts: clean departure; multiple dirty categories; cancellation acknowledgement and retry; competing request rejection preserving the first destination; and clearing pending state before a throwing action. TypeScript no-emit and diff checks passed. The tests exercise actual coordinator transitions, not native window events or rendered focus behavior; those acceptance items remain pending.

## Browser interaction evidence, 2026-11-29

Vite preview without a local app build: changed Default Branch Name from main to floe-draft-check without saving; Exit showed the discard dialog and focused Keep editing. Keep editing retained the draft and restored focus to Exit. Escape reopened confirmation. Discard closed Preferences and restored the settings toolbar focus. Reopening showed main, proving the draft was not persisted. Screenshot: design/reference/reports/floe-preferences-discard-2026-11-29.png. This covers General/Exit/Escape only, not native shutdown, other panel saves or all navigation entry points.

## Busy and nested-dialog protection

Gitflow reload confirmation has settings-specific text. Shared discard dialogs consume Escape and cancel themselves, preventing accidental propagation to the entire Preferences screen. The coordinator rejects leaving while registered identity/Gitflow operations run and displays a status notice. If work begins after a confirmation opens, Discard cancels the pending departure rather than unmounting an active operation. Two additional regression tests passed (7 coordinator tests total); TypeScript no-emit passed. Native race scenarios and the displayed busy notice remain acceptance TODO.

## UI draft synchronization

Four focused merge tests passed: clean refresh, unrelated changes, same-field conflict preservation and own-save synchronization. Together with seven coordinator tests, all 11 passed; TypeScript no-emit passed. Corrected the date/time help to describe preview versus Save behavior. TODO: two app windows changing different/same fields, repeated storage events preserving conflict notices, failed Save retaining the draft, discard loading the newest saved settings, and default restoration. Browser/native interaction for this follow-up remains unverified.

## Grouped regression after settings integration

On 2026-11-29, the full frontend suite passed 59 files / 204 tests after Gitflow/busy integration and UI draft reconciliation. No local application build. Native CI and installed-app acceptance are separate gates and remain outstanding for this source version.

## Identity reload and clear

Reload identity and Clear saved identity now confirm before discarding edited name/email fields. Failed native reads/writes preserve input; successful operations apply returned state once. A synchronous latch prevents duplicate calls, and completed operations do not notify the parent after unmount. Initial identity loading blocks departure and Reload until the read settles; failures allow a manual retry. TypeScript no-emit passed. TODO: dirty reload keep/discard, read failure retaining fields, dirty clear cancellation/failure, successful clear, repeated clicks, initial read failure/retry, and native shutdown during an identity operation. No developer-machine identity was modified.

## External application operation coordination — 2026-12-02

External Tools now registers its busy state with the shared Preferences departure guard. Editor/terminal launches and manual installed-editor refresh share the same synchronous operation latch. Refresh remains available without an open repository; launch still requires one. Completion callbacks ignore an unmounted panel. Existing screen controls/styles are unchanged.

TODO: launch/refresh → attempt settings departure; rapid repeated refresh; launch failure and retry; unmount before completion; no-repository refresh; native macOS/Windows launch. Not executed in this batch.

## Visual alignment batch — 2026-12-03

Reference captures: live/012-preferences-general.jpg, live/016-preferences-external-tools.jpg, official/c4ed03a1e201-gkc-github-enterprise-server-integration.png. Preferences now share the tab/graph profile avatar, category-specific icons, consistent label/control columns, and a full-height integration-provider rail. External Tools retains the original Merge/Diff/Editor/Terminal group order; existing launch actions remain attached. Unsupported tools/providers remain disabled and explained. GitHub credentials still use the existing native dialog, never an in-page token form.

Browser preview compared General, Integrations and External Tools at 1280×720 and confirmed Launchpad GitHub → Integrations with Return available. This is not native credential or installed-app acceptance. Existing 223 frontend tests passed; TypeScript passed. TODO: light theme, 1000px window, long settings search results over the integration rail, native busy/dirty close guard, and installed editor launch after this presentation change. Category icons approximate the reference shapes; full pixel parity is not claimed.

Shared settings follow-up: SettingsSection supports inline/below/no divider variants; SettingsActions and SettingsControlRow now compose General/UI/Gitflow/signing controls. Date inputs and live previews use a common row, UI Date/Time uses the captured below-title divider, Gitflow and External Tools omit the invented inline divider. Theme/notification explanatory text moved to control tooltips to match the original compact rows. Reference: live/013-preferences-ui.jpg, live/020-preferences-gitflow.jpg and official/89ea7e3679a2-gpg-browse-button.png. Browser preview compared the UI Customization page after the change; no values were saved. TypeScript passed. TODO: narrow/light layouts, long translated date samples, signing Browse with native busy guard, Gitflow action alignment with a loaded repository. Latest screenshots are ephemeral /tmp/floe-ui-preferences-fidelity.png.

## 2026-12-03 editor and commit composition
- Compared live/014-preferences-editor.jpg and live/022-preferences-commit.jpg. Editor uses one label per checkbox, compact font/tab fields and shared settings actions. Existing diff preview/layout remains available.
- Commit template uses the reference unruled heading, summary remaining-character indicator, full-width description and shared action row. Existing device-local save/draft semantics unchanged; unsupported original preferences are not advertised as implemented.
- Browser preview inspected Editor; no preference saved. Native commit-template load/save and keyboard/overflow acceptance remain TODO.

## 2026-12-03 profile screen reference batch
- Compared official ccf369b95287 Profiles list, 258b74ac6704 Edit Profile, and 97a863df9a45 profile menu. Default identity now appears in a profile row and opens a compact Edit Profile dialog. Original local-only save/reload/clear API, optimistic revision checks, dirty-close and settings leave guards remain. No multi-profile/account/organization implementation is implied.
- Top profile control opens a current-profile/signature menu and Manage profiles route. Preferences search for author fields opens the editor. Browser preview verified list/menu/editor navigation; desktop identity save/reload failure still TODO.
- Shared floating PanelTools now portal inside its containing modal, preserving focus containment; Escape closes secondary menus before the parent dialog. Browser verified the profile menu Escape leaves Preferences open.

## LFS reference layout (2026-12-03)
- official/f71c8292b57c-lfs-tracking-patterns-2025_2x.png: stacked New Pattern input/add action, attributes disclosure and aligned pattern list. Shared SettingsSection/SettingField retained. Remove buttons appear on hover/focus.
- Existing pattern draft guard, digest check and whole-file mutation path unchanged; explanatory limitations remain in About tracking patterns. No unsupported Initialize LFS action added.
- TypeScript passed; actual Vite Settings→LFS layout checked in native-unavailable preview. Native add/remove/list refresh and conflict/error acceptance remain TODO.
