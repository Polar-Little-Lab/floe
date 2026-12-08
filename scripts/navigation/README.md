# Navigation fixture

Developer-only fixture, not imported by the application entry point or included in `dist`.
Run the existing Vite dev server, then open `/scripts/navigation/harness.html`.
It uses the real WorkspaceScreen, OpenRepositoryDialog, FilterSelect, SettingsPopover,
PanelTools and modal focus coordinator with local fixture state; no Git mutations or network credentials.

## One consolidated check
With Vite already running on 127.0.0.1:1421, call Playwright `browser_run_code_unsafe` with `filename` pointing to this directory's `check.js`. It contains eleven grouped behavior checks and the evidence boundary. The original ten passed together on Dec 8; the added modal destination check passed separately. Do not repeat the whole run for documentation-only changes; run after a related implementation batch. When forwarding tool output, show the Result section only, not the echoed full script.

Acceptance flows:
1. Browse fixture: repository dialog is visible above Management. Its close button
   is the element at its centre hit-test point; clicking returns to Management.
2. Open detail fixture: focus Detail focus and press Escape. Only Detail closes.
3. Open controls fixture → Fixture choice → Escape: only listbox closes. Second
   Escape closes the dialog.
4. Fixture settings → Escape closes the popover, preserving Controls.
5. Fixture tools → focus Tool action → Escape closes floating tools and restores
   focus to Fixture tools; next Escape closes Controls.
6. Tab/Shift+Tab stay in the active modal; underlying Management is inert only while
   a modal is open and becomes interactive after close.

2026-12-08: browser checks 1–5 passed against current source. These are component
integration checks, not native app or external-provider acceptance.

7. Detail fixture → Start detail operation → Escape: both detail and Management remain. Finish detail operation → Escape: only detail closes. Passed Dec 8; protects the parent from a busy child’s Escape event.

8. Close visible workspace fixture uses the same native Close Tab resolver: busy detail keeps both screens; idle detail closes alone. Passed Dec 8. This does not exercise GitHub/GitLab network writes.

9. Open Fixture choice → Tab focuses Fixture settings; reopen → Shift+Tab focuses Fixture choice. Modal remains open. Passed Dec 8 after fixing focus traversal from tabindex=-1 listbox.

10. Synthetic composing Escape retains SettingsPopover and floating PanelTools; ordinary Escape then closes only that popup. Passed Dec 8. This is event-routing evidence, not an OS IME acceptance test.

## Terminal navigation fixture
`/scripts/navigation/terminal.html` mounts the real EmbeddedTerminal with explicitly stubbed API methods. It does not start a shell, call native IPC, or ship in dist.
Open terminal → Toggle workspace → Finish startup must keep terminal hidden/inert and focus on the fixture control. Toggle back restores the terminal with one open and no closes; Close session records exactly one close. Passed Dec 8. Native process/PTY cleanup is not proved by these stubs.

Terminal recovery: Fail next output read pauses polling with an error; Retry reading output clears the error and resumes the same session (one open, zero closes). Passed with stubbed IPC; no command replay is performed.

Terminal close edge cases (stubbed IPC, Dec 8): closing before delayed startup unmounts immediately and closes the late session once. Injected close failure retains the pane and re-enables Close session; a second close succeeds (two close attempts, one open). No additional production change required for these paths.

11. Open context fixture above Management: menu layer must exceed workspace layer, action is clickable, and selecting it closes only the menu. Old z-index 25 allowed workspace text to paint over the menu (screenshot Dec 8); 110 > 40 passed.

Non-modal detail close now restores the opener when focus would otherwise fall to body. Direct Escape case passed Dec 8; the first consolidated case also requires opener focus after Close Tab routing.

Inline branch fixture: enter 작업-브랜치, dispatch composing Escape (text/form retained), then ordinary Escape (form closes, Management retained). Passed Dec 8; no branch mutation occurs in this fixture.

Modal-to-screen transition: Go to destination fixture removes the modal/Management and mounts an autofocus input. The old coordinator focused the first root button; the fix retains destination input. Ordinary close must still restore Open controls fixture. Added as the eleventh grouped check; separately checked Dec 8.

## Repository tab close fixture
`tabs.html` uses real RepositoryTabs with local tab state and an explicit Finish close fixture control (no repository IPC). Remove the active tab, finish asynchronously without focusing the finish button, and require focus on the surviving active tab. Remove another tab, focus Unrelated input before finishing, and require that focus to remain. Both passed Dec 8. Native acceptance was pending at that point; see the later native result below.

`check-tabs.js` consolidates three tab cases, including activation while a different input had focus before the close. All three passed together Dec 8. The fixture does not prove native WebKit focus.

Tab focus: check-tabs.js covers suspended animation frames. Native macOS X → surviving tab → Shift+F10 passed on the local index-DQwr4124.js build. Do not restore requestAnimationFrame-based focus scheduling.

check-editors.js uses editors.html/tsx with in-memory views and injected save failure. Covers Markdown selection, saved-view save/remove/cancel focus without animation frames. No native storage/provider calls.

## GitLab failure recovery fixture
`check-gitlab.js` uses gitlab.html/tsx with in-memory API overrides, never native IPC or GitLab network calls. Three flows passed Dec 8: malformed discussions retain rows and retry; malformed diffs retain rows and retry; uncertain comment write retains draft and disables repeat. This is not live provider acceptance.
