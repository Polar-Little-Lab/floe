# FLOE development

## Priorities
- Current scope and evidence live in docs/WORK-STATE.md. Prioritize the latest explicit user request; do not resume older feature expansion automatically.
- User workflow: implement feature batches directly on main without opening PRs. Defer test execution until the implementation batch is complete; keep outstanding validation in TODO documents. Do not trigger repeated builds for small edits.
- Match observed GitKraken screen composition, navigation and entry points, including Settings and Launchpad. Reuse shared components and existing button styling. AI features are excluded.
- Inspect a relevant original capture before changing a screen; do not claim visual fidelity without comparison. Keep reference provenance.
- Implement in complete screen/feature batches. Record unexecuted validation as TODO; never present implementation or historical tests as current acceptance.
- Default to CI-only builds/packages. An explicit one-time local-build request authorizes only that invocation; do not repeat it automatically. Public preview release is authorized. macOS CI uses Developer ID signing and notarization; publish only after the required CI and package verification checks pass. Windows signing is not configured.
- Use isolated synthetic repositories for mutation checks. Do not mutate personal repositories. Never commit credentials, signing keys, caches or build artifacts.

## Repository skills
The installed upstream skills are vendored in `.agents/skills/`:
- `reverse-engineering`: artifact triage and platform-specific analysis.
- `ghidra-headless`: Ghidra headless analysis when Ghidra/JDK are available.
- `reverse-engineer-anything`: evidence-based REA workflows when its tools are available.

Read the relevant SKILL.md when applicable. Resolve skill-relative paths against its directory in this checkout; do not assume a user's global skill path. Installing skill instructions does not install analysis engines or register MCP servers. Ordinary source implementation and CI packaging do not require running reverse-engineering engines.

Analysis engines are developer-only tools. Never add REA, Ghidra, their MCP servers, installers, or skill directories to application runtime dependencies, bundled resources, sidecars, or install/update hooks. End users must not download or run them to use FLOE. Vendored skill instructions do not authorize automatic engine installation. Keep development analysis setup separate from desktop release packaging.

`skill-sources.json` preserves upstream repository, pinned commit, local compatibility changes and file hashes. `docs/agent-context/` preserves the parent workspace instructions as historical context, not overriding the current priorities above. Research captures referenced there remain in the original research workspace unless explicitly included here.

## Start cheaply
- Work from this repository root, not the user's home. Start with `git status --short` and `docs/WORK-STATE.md`; verify only the live facts relevant to the task.
- Use docs/CODE-MAP.md to choose feature entry points. Do not read all mapped files.
- Use targeted `rg` and bounded file reads. Do not reread the full chat, every TODO, all skills, or historical reports on every turn.
- Keep this file for stable instructions. Replace the compact current checkpoint in `docs/WORK-STATE.md` after meaningful batches; do not append a running transcript there.
- Finish a complete feature/screen flow before a consolidated check. Do not turn every button, assertion or documentation edit into a separate build/report cycle. Preserve required checks; defer and label unexecuted checks honestly.
- Poll an existing CI run by ID; do not launch another while it is live merely because observation is slow. Cite the tested SHA when reporting results.

- Do not expose unimplemented features as disabled placeholder controls. Only show connected features; retain disabled states for real operations awaiting prerequisites. Do not copy GitKraken commercial/AI/provider entries without implementation.

## Shared UI ownership
- Repository sidebar headers use src/ui/ReferenceGroupHeading.tsx; rows/trees use ReferenceRow/ReferenceTree/ReferenceFolder. Keep operation callbacks in feature owners. Do not duplicate inline heading markup in App.tsx.
- Component extraction alone does not prove visual fidelity. Check the actual expanded/collapsed/hover/focus state against a named original capture. Never infer that blank space is a bug from a crop alone.
- Avoid repeated build/test/report cycles. For a scoped refactor, run a single relevant static check; record runtime checks as pending unless executed. Explicit build requests do not authorize repeated builds in later turns.

## Source map and commands
- UI: `src/App.tsx`, `src/PreferencesScreen.tsx`, `src/Launchpad*.tsx`; share presentation components, keep Git/provider operations in feature logic.
- Native operations: `src-tauri/src/repository.rs` and `src-tauri/src/repository/`; IPC/approval: `src-tauri/src/main.rs`.
- Original UI evidence: `design/reference/screenshots/`. Feature scope/history: `docs/FEATURE-COMPLETION.md`; open only the relevant `docs/*-TODO.md` for detail.
- Frontend batch: `npx tsc --noEmit`, `npm test`. CI: `.github/workflows/check.yml` (macOS/Windows tests, clippy, build); distribution: `developer-test.yml`, `package.yml`.
- Done means implemented behavior plus scoped evidence for normal/failure/recovery paths. Source code, passing mocks, and a launched demo are not proof of full product parity.
