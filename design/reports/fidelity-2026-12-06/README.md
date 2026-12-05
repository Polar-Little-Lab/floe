# FLOE UI evidence — 2026-12-06

Five-hour session begun 2026-12-05 23:58:42 KST. These captures use real presentation components with synthetic data. No native Git or provider writes were executed by the fixtures. They do not prove installed-app acceptance or pixel-perfect parity.

| Capture | Source reference | Observed interaction |
| --- | --- | --- |
| launchpad-quick-actions.png | official/d40bbd218b22-snooze-tab-launchpad-2025_2x.png | Pin callback; 4-hour snooze closes menu and updates loaded-count badges |
| provider-review.png | official/83419bbf06d2-code-review-comment.png | Split diff; mark viewed/filter; overview and back retains state |

| conflict-file-groups.png | live/026-merge-conflicts.jpg | Exact file callback; saved Incoming choice moves row/count to Resolved Files |

Native File-menu reference was read through the installed GitKraken 12.7 accessibility menu on 2026-12-06: New Tab, Close Tab, Reopen Closed Tab, Clone Repo, Init Repo, Open Repo, Open Repo Management, external editor, external terminal, file manager, Sign Out. Only existing FLOE actions were connected; Reopen Closed Tab and Sign Out were not invented. Menu screenshot capture was unavailable.

Temporary fixture source/pages removed. Distribution resources exclude this directory.

- `clone-destination.png`: real Clone component with synthetic parent-folder callback; no native clone. Reference: live/028-clone-dialog.jpg. URL suggestion → Browse → full destination → submit payload observed.

- `support-navigation.png`: actual Vite app Support destination and release URL copy success. This is FLOE-specific support content, not a claim to reproduce GitKraken support.

- `conflict-cancelled-save.png`: cancelled synthetic resolution save retains manual text and close confirmation. Successful choice save separately verified replacement output and clean state.
- Keyboard fixture: context submenu Right → Escape returns to parent; second Escape returns to invoker. Real RepositoryTabs portal: Shift+F10 focuses Close tab; Escape restores the invoking tab. No repository close or mutation was invoked.
