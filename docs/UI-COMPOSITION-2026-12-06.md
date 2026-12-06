# FLOE connected UI composition — 2026-12-06

Scope: UI implementation for existing, connected non-AI screens. This is an implementation inventory, not a claim of pixel-perfect equivalence or a native acceptance result. No new backend features, test runs, type-check runs, native builds, CI runs or release packages were requested or executed in this pass.

## Screen coverage

| Family | Connected surfaces | Shared implementation / disposition | Reference |
|---|---|---|---|
| Application shell | Tabs, repository/branch toolbar, reference sidebar, graph, WIP and status bar | Existing reference shell retained. Active merge/sequence content moved from a full-width banner to the details column. | live/002, 005, 025, 026, 033 |
| New Tab / repository setup | Home, recent repositories, Open, Create, Clone | RepositoryHome, RepositorySourceNavigation, SettingField. Removed the extra mode tab bar from setup; secondary mode switching uses PanelTools. Clone options are a disclosure. | live/001, 028, 029 |
| Repository management | Open/recent repositories, groups, workspace links, locate/clone actions | ReferenceRow with trailing open/close actions; compact header/search/group rows. Existing guarded repository navigation retained. | official/305e05a94322-repo-mgmt-2025_2x.png |
| Launchpad | Pull requests, Issues, WIPs, All, Snoozed, repositories; Personal/Team scope; search, filters, View Settings and saved views | WorkspaceScreen, ScreenNavigation, ProviderTable, TaskGroup, SettingsPopover, PanelTools. Shared navigation/filter/table geometry applied in preceding local commits. | official/2267b0d77fe1, b5e42e0b76cf, d40bbd218b22 |
| Workspace management | Create/edit workspace, repository membership/local links, saved-view create/manage/remove | Existing reference workspace editor and grouped repository rows retained; link controls use shared repository entry points and row menus. | official/7537e5a7be42-gkd-10-2-edit-workspace.png |
| Provider create | Pull request / Issue creation, branch/repository selection, metadata | Existing ProviderCreateScreen left-offset surface, provider strip, paired fields and common MarkdownEditor retained. | official/07cc617344af-pull-request-create_2x.png |
| Provider detail | PR/Issue overview, description/comment editing, metadata, checks, review submission, merge options | DetailWorkspaceScreen now uses a compact expand/dock icon. ProviderDetailSummary and shared metadata/comment sections retain conversation-left / metadata-right composition. | official/463e42032b25-github-pr-view-2025_2x.png |
| Code review | File rail, patch, viewed state, inline comments, review summary | Compact state/title/number/author/action summary; shared review file/diff layout. Status badge foreground explicitly overrides ordinary detail status colors. | official/83419bbf06d2-code-review-comment.png |
| Preferences | General, Profiles/editor, Integrations, External Tools, Notifications, UI Customization, Signing, Editor, Shortcuts, Gitflow, Commit, LFS | WorkspaceScreen, SettingField, SettingsSection, SettingsActions, SettingsControlRow; added SettingsHelp. General/UI/table geometry applied earlier. GPG help/actions align to the form column; activity rows share hierarchy. | live/012–017, 020, 022; official/7df6fe9f07e4, 89ea7e3679a2 |
| Commit and file views | Commit/stash detail, staged/unstaged files, Path/Tree, all-files tree, diff/unified/split, file content, Markdown, blame, history, compare | Existing reference-specific shared file toolbars, file lists, history and comparison layout retained. Image comparison adopts the shared dialog header. | live/003, 005, 030–032; official/3734213e708e |
| Patch preview | Whole patch, selected file, target check, staged-index apply | Replaced centered comparison modal with WorkspaceScreen: diff left, patch details/actions/files right, reusing commit-comparison layout. | official/3734213e708e-diff-2-commits-2025.png (adapted for imported patches) |
| Git operations | Merge/rebase/replay preview, resolution, external merge, running sequence, interactive selection | Existing RepositoryOperationPanel and ConflictEditor retained. Active merge/sequence now live in the right detail column; normal details stay mounted while hidden. Sequence uses author nodes, connected commit bands and compact controls. External merge uses message/options/footer composition. | live/026, 027; official/3064c952dc98-interactive-cherry-pick.png |
| Gitflow / references | Gitflow start/finish, branch create/rename, remote add/edit and context menus | Existing anchored reference forms and Gitflow panel retained. Remote branch creation and remote settings/inspection dialogs share DialogChrome. | live/007, 006; official/49e9c253c1f2, 6352d4a36125 |
| Worktrees / submodules | Worktree listing/create/removal/recovery/prune, submodule listing/checkout inspection | Existing worktree reference rows retained; removal uses DialogChrome. Submodule primary rows use ReferenceRow/context menus; recorded commits and declarations use disclosures. | official/1b16f25e2590, 1bbf40055dbf; repository reference-row composition adapted to inventory |
| LFS | Object inventory, selected object, download/upload, checkout, batch operations, locks and recovery | Shared dialog header, inventory rows, form spacing and section hierarchy. Existing LFS preference pattern list retained. These inspection/recovery screens are FLOE-specific adaptations, not captured one-to-one GitKraken screens. | official/0519f9b00328, 5bf13256180b, f71c8292b57c |
| Supporting dialogs | Push remote/destination/preview; remote HEAD/tag policy/rename/remove/details; tag detail/create; identity; discard; stage selection; stash fallback; reset/undo/redo; restore/close tabs; saved-draft reload/discard; recovery checkpoints; search; activity; support | DialogHeader and DialogActions plus shared input/footer styling replace inconsistent standalone chrome. Existing domain content, error messages, guards and action handlers remain. Profile/workspace editors retain their existing reference-specific shells. | live/028, 029 common chrome; feature-specific inspection/recovery content is adapted |
| Leave/recovery guards | Provider draft discard, unsaved conflict exit, saved-resolution reload | Shared DialogChrome, preserving the original available choices. A recovery screen with no close action still has no close action. | Shared application dialog hierarchy |

## Implementation details that matter

- Active operation panels are moved, not duplicated. Their component instances remain mounted when browsing a commit/history/stash; normal detail content likewise remains mounted while the operation view is shown.
- Backend operations, approvals, saved drafts and native credential/signing flows were not replaced by preview behavior.
- Shared dialogs preserve their form submission handlers, busy states, autofocus decisions and error content.
- Submodule context menu actions call the same inspect/open/copy handlers previously used by inline buttons.
- Unsupported providers, AI, team accounts and unavailable operations remain unavailable; no fabricated content or successful connection state was added to imitate the reference.

## Visual working evidence and limits

`design/reports/ui-composition-2026-12-06/` contains browser composition images of real production components with synthetic data and inert action callbacks. They are layout evidence only. The temporary composition entry was removed after use. These images do not establish native Git behavior, authenticated provider behavior, installed package fidelity, or all error/empty/long-content states.

The live development app was inspected for the main shell, New Tab, settings and Launchpad composition. Existing reference-based screens were also reviewed in source; they were not all exercised in a native build. Native system prompts are outside this app composition work.

## Deferred checks (TODO only)

- Installed macOS/Windows rendering at multiple window sizes and text scales; current source is not the installed CI package.
- Active merge/sequence transitions: WIP ↔ commit/history/stash, retained conflict drafts, focus restoration, recovery and disabled states after the panel relocation.
- Shared dialog keyboard navigation, long translated labels/paths, error wrapping and busy close behavior.
- Provider review compact header with real metadata, open/closed/merged/draft states, dock/expand and inline editor overflow.
- Patch whole-file navigation, rename paths, empty/error patches and staged-index check/apply guards after layout relocation.
- Submodule row menus and declaration/commit disclosures with unavailable directories and long paths.
- Preferences and inventory screens with native data, including GPG configuration, LFS pagination, locks and recovery records.

No tests or CI/package verification were performed to close these TODOs.
