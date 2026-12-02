# FLOE current checkpoint

Updated 2026-12-03. Navigation aid, not proof of current remote/runtime state.

## Current priority and time limit
- Direct main, Polar-Little-Lab/floe; no PR. Existing non-AI functions → GitKraken-reference screens and shared components. No backend expansion in the current screen-matching session.
- User requested 3 additional hours prioritizing screen fidelity. Started 2026-12-03 00:19:34 KST; stop at **03:19:34 KST (2026-12-02 18:19:34 UTC)**. At that deadline, pause the active goal under the user's time limit and report completed changes / remaining differences. Do not claim the full goal complete.
- CI-only packages; no current local-build authorization. No real provider writes or personal-repository mutation for testing.

## Implemented screen batches
- e438059: Preferences column proportions, shared profile avatar/service marks, category icons, full-height integration service rail, External Tools groups; Launchpad Save a View position and left-aligned groups. Parent duplicate workspace notices removed; child retains error and reload.
- a62b6c0: reference commit context-menu ordering/separators, explicit Revert/Cherry-pick entries to existing preview, explicit lightweight/annotated tag form initialization. Reset exposes existing soft reset only.
- 3bd51fa: shared source rail and labeled Clone/Initialize form, compact Open dialog. Existing full-path/credential semantics retained. Provider creation/pickers remain unavailable.
- 146e9b0: shared slash-folder reference tree in local/remote lists, alphabetical siblings, filtered folders expose matches, expanded LOCAL fills sidebar body.
- bc91de8: shared settings divider variants, input/preview rows and action groups across General/UI/Gitflow/signing.
- e94cfa5 New Tab batch: + / Actions / Cmd-Ctrl-T opens reference repository home; shared Open/Clone/Create actions, recent rows, integration/settings resources. Settings round-trip retains Home; successful repository activation exits. Underlying repo controls inert; no native feature added.

- 6f8ba58 repository panel batch: shared PanelTools, compact commit details/metadata/actions, collapsed working-file groups and selection/filter tools, graph selection entry via Graph options and conditional paging. Reference live/002 and 005.

- 940aa74 toolbar/settings batch: BranchSwitcher matches live/025 with search/current highlight and existing checkout; compact Editor and Commit preferences from live/014 and 022.

- 7c534ce Diff batch: compact shared file/layout toolbar, secondary tools disclosures, collapsible search, real before/after file-line gutters from validated parser; patch headers can be shown and malformed/limited raw fallback retained. live/003 reference.

- 0dd4c63 provider-table batch: shared status symbols, compact initials and panel/action split groups across PR/Issue/workspace tables. Floating PanelTools prevents table clipping. Synthetic preview only; no provider requests.

- 02dc9fb revision/branch batch: shared commit/stash header and message, file status symbol, compact stash actions and graph-anchored create-branch form. Source callbacks unchanged; synthetic presentation proof.

- 99dc6fb context-menu batch: branch menu groups and actual direction labels, existing current-branch Pull/Push, create-branch entry, viewport-fit context menus.

- 0946d08 worktree sidebar batch: direct Remove and Lock/Unlock entries reuse manager preview/lock callbacks; reference official/1bbf40055dbf. Native entry-point acceptance remains TODO.

- c4e6b1c search batch: graph overlay preserves topology, dims nonmatching commits, cycles matches with Enter/Shift+Enter and arrows; full-history search remains in options. Command palette top-anchored and alphabetized, existing actions preserved. References live/008 and 011.

- 94c4876 file-history batch: left history / right content layout from live/030, compact shared history filters/actions, grouped blame attribution from live/031. Synthetic presentation and existing targeted tests only.

- 223d0c2 conflict-editor batch: shared A/B/Output surface for existing Merge/Replay read and draft-save routes; dirty text guard, optional ancestor, truthful nontext/partial states. live/027 reference, synthetic preview only.

- f736492 file-content batch: shared navigation toolbar across Diff/File View/Blame, compact copy/find/line tools, adaptive wrapped toolbar height; 480px synthetic presentation check.

- 8344823 Profiles batch: reference default profile table/editor + current-profile dropdown connected to existing local identity operations; modal-safe floating menus and Escape priority. Native identity writes not rerun.

- b117ea9 Repository Management batch: existing named workspaces in colored groups with local-open, Launchpad tasks and link-management routes. Reference official/3c6705142e1f; synthetic UI evidence only.

- Current Gitflow batch: sidebar-anchored Start/Finish reference panel, focused finish form, shared configuration predicate and icon; existing operation guards retained. Synthetic form preview only.

## Evidence and live processes
- Frontend consolidated suite after Profiles/File View/conflict-editor batches: **226 tests / 63 files passed**; TypeScript passed. No local package build.
- Browser preview compared General, UI Customization, Integrations, External Tools, Launchpad, commit menu, branch tree and New Tab. New Tab → Integrations → close retains Home; Cmd+T works in preview. Branch filter exposes collapsed folder and clearing restores its collapse state.
- Clone/Create rendered via temporary isolated component fixture using app styles; fixture removed. No operation invoked. This is presentation evidence only.
- CI **46910270446** at **16d107a** completed successfully on macOS and Windows; source predates latest visual batches.
- Grouped CI **46917525373** at **bc91de8** completed successfully on macOS and Windows. Later screen batches are not covered by this SHA.
- CI **46923984230** at **0946d08** was cancelled automatically by a later main push (workflow concurrency cancel-in-progress). Latest push run **46925686584** at **94c4876** has macOS success and Windows running; poll it, do not dispatch duplicates. Accumulate further local UI batches before the next push.
- Vite preview at http://127.0.0.1:1421/ (session 52454). CUA handoff tab 7, binding fidelityTab, currently Preferences. Fresh state required after compaction. Ephemeral screenshots /tmp/floe-*-fidelity.png.
- Installed native app is older one-time local build at 1564349, ad hoc signed. Latest source is not installed.

## Remaining limits and work
- Continue substantive screen batches from original captures; no pixel-perfect or full-parity claim. New Tab recent paths/native flow, provider dirty/busy guards, layout overflow/light theme and actual installed-app acceptance remain TODO.
- Scope/evidence detail: docs/LAUNCHPAD-TODO.md and docs/PREFERENCES-DRAFTS-TODO.md. Backend limits: SIGNING-TODO.md, LFS-TODO.md, WORKTREE-TODO.md.
- Broader GitKraken non-AI parity, additional providers, advanced/linked Git restrictions, native acceptance and release verification remain incomplete. No reliable overall percentage.
- Keep old local-build residue out of UI commits: Cargo.lock package ordering and untracked src-tauri/permissions/autogenerated TOMLs. Do not delete blindly.
- Avoid status-only commits, repeated no-change tests/builds, and installing/bundling reverse-engineering engines.
