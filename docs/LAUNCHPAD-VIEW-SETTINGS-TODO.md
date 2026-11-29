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
