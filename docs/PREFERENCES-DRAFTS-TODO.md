# Preferences draft protection

Implemented: a shared PreferencesDrafts context tracks dirty General, UI Customization, commit-template and author-identity fields across visited categories. Exit Preferences and bubbled Escape request the existing discard confirmation. Keep editing restores focus; Escape in the confirmation keeps editing. Saving/discarding General settings or saving a template updates its baseline; failed saves retain dirty state. Existing provider discard dialog wording remains its default. No new design system is introduced.

Reference composition: design/reference/screenshots/live/012-preferences-general.jpg; category layout and existing controls are retained.

## Remaining integration
- App-level Launchpad and existing repository-tab navigation, settings reopening, Gitflow handoff, applying a commit template and editing repository identity now use the shared leave coordinator. The first requested transition is retained until Keep editing or Discard; later clicks cannot replace it. Global Escape from the top bar uses the coordinator too.
- New repository open/initialization/clone and application/window-close paths still need an audit; do not claim complete navigation coverage.
- Gitflow and other panels are not yet registered. Identity reload/reset and explicit template reset retain their current behavior.
- UI preferences refreshed externally still reset the local draft; conflict handling is not implemented.

## Acceptance TODO
- Edit each registered panel; Exit opens confirmation; Keep editing retains values and focus; Discard closes.
- Change categories with multiple dirty panels, save one, then Exit: remaining edits still prompt.
- Save every dirty panel successfully: close without a prompt. Storage/native save failure still prompts.
- Escape closes a nested filter first; Escape in settings prompts; Escape in confirmation returns to editing without closing settings.
- Native operation in flight, IME composition, initial async identity/template load and repository switch.
- macOS and Windows installed-app acceptance remains unverified. TypeScript no-emit and diff checks passed; no local app build.

## Coordinator checks

TypeScript no-emit and the existing 57-file / 193-test frontend suite passed after integration on 2026-11-29. This suite does not exercise the new interactive coordinator. TODO: dirty settings → each handoff → Keep editing causes no repository/request/draft mutation; Discard executes the chosen transition once; repeated navigation keeps the initial destination; General Save and Open Launchpad does not prompt for the just-saved General draft, but still protects dirty fields in another category.
