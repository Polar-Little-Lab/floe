# Launchpad View Settings — implementation and acceptance

Implemented: View Settings now opens a non-modal anchored panel without inserting a settings row above the task table. The reusable `SettingsPopover` owns focus entry, Escape/Done focus restoration, outside pointer dismissal, Tab departure and disabled-state dismissal. Existing column visibility, compact rows, persistence, restore defaults and save-error handling remain in `LaunchpadViewSettings` and its existing preference hook. No new remote request or Git mutation is introduced.

Reference evidence inspected:
- `design/reference/screenshots/official/259605735409-select-workspace-launchpad-2025_2x.png`: compact Launchpad toolbar and anchored filter surface.
- `design/reference/screenshots/official/313a6b9d2faa-customize-columns-2025.png`: column-selection popup styling. This capture is the graph column menu, not proof of the exact Launchpad settings layout.

Validation: TypeScript no-emit check and diff whitespace check passed. No local app build was run. Exact visual parity and native interaction are not yet verified.

## Acceptance TODO

- Open View Settings on PRs, Issues and a selected workspace: table position does not jump; popover anchors to its entry.
- Toggle each optional column and compact rows; close/reopen and restart; saved values and table layout agree.
- Restore defaults returns all optional columns and regular row density.
- Escape and Done close only this popover and focus its entry; Launchpad stays open.
- Clicking a checkbox or scrolling inside keeps the panel open. Clicking outside closes it and preserves the clicked destination's focus.
- Tab/Shift+Tab can leave this non-modal panel without trapping focus; leaving closes it.
- Busy/disabled transition closes the panel and prevents reopening until available.
- Storage failure shows the existing warning and retains the prior applied layout.
- Check narrow window, zoom, long text, light/dark themes and a docked detail panel for clipping and toolbar wrapping on macOS/Windows.

## Shared search entry

Task and repository views now use `LaunchpadSearchField`, keeping the reference toolbar's search icon/input/clear entry consistent. Cmd/Ctrl+F focuses and selects the visible search only. Modal dialogs and focused non-modal dialogs retain their shortcut context. Escape clears the current search before blurring an empty search, and does not bubble to the global Launchpad close handler. Clearing with the button restores input focus. Query storage and filtering remain with each caller.

TypeScript no-emit and diff checks passed after this change. Native acceptance TODO:
- Cmd+F on macOS / Ctrl+F on Windows selects the search in the active task/repository view; hidden views do not steal focus.
- Search, switch views, and return: each view's existing query scope is preserved.
- Escape clears a nonempty query without closing Launchpad; a second Escape in the empty input blurs it.
- A modal or focused View Settings popover does not redirect its Find shortcut to the background search.
- IME composition and modified shortcuts (Alt/Shift+Find) are not intercepted.

## Browser preview observation, 2026-11-29

Using the Vite development server (no app build), the actual UI opened View Settings and focused Last activity. Escape closed the panel, returned focus to View Settings and kept Launchpad open. Entering a task search and pressing Escape cleared the query while preserving Launchpad and search focus. Screenshot: `design/reference/reports/floe-launchpad-view-settings-2026-11-29.png`.

This browser lacks Tauri APIs, so workspace-load errors in the capture are expected; native repository/provider acceptance is not covered. Other TODO cases remain unverified. The 1280px capture also shows navigation wrapping, which remains a layout follow-up.

## Navigation overflow adjustment

Task navigation keeps its tabs on one line and scrolls horizontally when space is limited. On wide windows, Save a View and scope controls share the navigation row; narrow windows stack the control groups. The settings popup remains outside the tab scroll container. TODO: verify narrow windows, keyboard tab visibility and docked detail at native window sizes.

## Saved view rename preservation

Manage View now preserves the selected view’s saved conditions by default. Replacing them with the current task type/search/filters requires checking an explicit option; Create View still captures current conditions. The option resets whenever the editor opens. Existing save errors keep the editor open. Reference inspected: official/259605735409-select-workspace-launchpad-2025_2x.png for the saved-view entry and surrounding screen; this functional safeguard is not a claim about the original management dialog.

TODO: modify active filters then rename and reopen the saved view (original conditions retained); opt into replacement (current conditions retained); cancel and reopen (replacement unchecked); save failure (draft retained); removal/reload while editing (no missing view recreated). Native macOS/Windows acceptance remains pending.

### Focused regression evidence

`savedViewUpdate.test.ts`: five tests passed on 2026-11-29, covering preservation of all conditions during rename, explicit replacement with stable identity, removed-view rejection, capacity rules and UTF-8/control-character name validation. TypeScript no-emit also passed. These are data-operation tests; dialog focus, failed asynchronous storage and installed macOS/Windows behavior remain TODO. No app build was performed locally.

### Rendered layout follow-up

At 1280×720, verified all six task tabs, Save a View and scope controls occupy one row, with View Settings opening below its trigger. Capture: `design/reference/reports/floe-launchpad-navigation-2026-11-29.png`. This corrects the unnecessary second toolbar row seen in the previous iteration. Browser-only workspace errors remain expected; saved-workspace and native interactions are not validated by this capture.

### Grouped frontend regression

After the navigation layout adjustment, `npm test` passed all 57 files / 193 tests on 2026-11-29 (1.25s). This runs Vitest only, without a local application build. Native CI is separate and was still running when this result was recorded.
