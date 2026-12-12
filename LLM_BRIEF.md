# LLM Brief

## Project Identity
- Name: supernote-perspective-guides
- Purpose: Supernote plugin that draws perspective guide lines on the open page. The user marks the vanishing points with straight lines (a cross, a box, lines across a horizon), lassoes the marks and taps "Draw guides". It draws straight guides for one, two or three points, curved guides for fish-eye and four-point views, and a floor grid.
- Published: public on GitHub at `https://github.com/edankert/supernote-perspective-guides`, MIT licence. Releases are the `REL-*` notes under `docs/releases/`.
- User guide: `README.md`
- Canonical runtime state: `SNAPSHOT.yaml`

## Read Order
1. `CONTEXT.md`
2. `docs/INDEX.md`
3. `SNAPSHOT.yaml`
4. `docs/ARCHITECTURE.md`
5. `docs/GLOSSARY.md` (the words the notes and the code use: mark, fan, panel, spoke)
6. `ROADMAP.md`

## High-Value Paths
- Core implementation entrypoints: `index.js` (the two buttons), `App.tsx` (the two screens), `src/marks.ts` (reads the lassoed lines as vanishing points and frames), `src/guides.ts` with `src/perspective.ts` and `src/grid.ts` (the guide lines, the fans and the floor grid), `src/pixels.ts` (finds the panel from a picture of the page), `src/plan.ts` (the screen's choices, texts and rules), `src/supernote.ts` (every device call)
- Tests: `__tests__/`, run with `npm test`
- Pictures used by the README: `docs/images/`. Plugin icon: `assets/icon.svg` and the PNG sizes made from it
- Operational tooling: `tools/`
- Optional non-lifecycle reference/source material: `docs/reference/`
- Codex adapter: `tools/adapters/codex/ADAPTER.md`
- Optional docs cockpit: `tools/cockpit/run.sh docs --bind 127.0.0.1 --port 8765`
- Documentation templates: `docs/__templates__/`

## Invariants
- `SNAPSHOT.yaml` is canonical for active work state.
- Keep traceability links coherent between features, tasks, issues, tests, workflows, and changes.
- Prefer repo-relative paths in docs and logs.
- Do not introduce secrets or proprietary binaries.
- `pluginID` in `PluginConfig.json` never changes, or the device treats a rebuild as a different plugin.
- Only `src/supernote.ts` imports `sn-plugin-lib`, apart from the button registration in `index.js` and the button listener in `App.tsx`. Everything else is plain maths that the unit tests run on a computer.
- The plugin recognises its own guides by pen: the thinnest width in black, dark grey or light grey. Changing how guides are drawn changes what a redraw removes.
- In text a user reads, the lines a Supernote straightens are "straight lines". The Supernote has no tool called a shape tool.

## Typical Commands
- Unit tests: `npm test`
- Build the plugin package: `npm run build:plugin` (raises the version, then writes `build/outputs/PerspectiveGuides.snplg`). Never `./buildPlugin.sh` alone.
- Copy the package to a Supernote on USB: `npm run install:device`
- Read the plugin's timing lines while it draws: `adb logcat -s ReactNativeJS`
- Bootstrap context: `bash tools/agents/bootstrap.sh`
- Scaffold a change note, due at close-out when behaviour changes: `bash tools/agents/start-change.sh "<short title>"`
- Validate docs-first gate: `bash tools/agents/check-docs-first.sh`
- Validate docs invariants (snapshot/notes/links/verification): `bash tools/scripts/validate-docs.sh`
- Browse docs cockpit: `bash tools/cockpit/run.sh docs --bind 127.0.0.1 --port 8765`
- Generate native adapters: `python3 tools/scripts/generate-adapters.py --install-hooks`
- Verify Codex adapter: `bash tools/scripts/test-codex-adapter.sh`
- Sync Codex adapter guidance: read `tools/skills/adapter-sync/SKILL.md`

## External Dependencies (Common)
- Node 18+, JDK 19+, Android SDK 35 for builds; `sn-plugin-lib` 0.2.5 (pinned); `pako` 1.0.11 to unpack the template's picture; `adb` and a Supernote to test on.
- Plugin API documentation: `https://docs.supernote.com/llms.txt`

## Fast Failure Checks
- Run `bash tools/agents/bootstrap.sh` and inspect alerts.
- Confirm required paths exist before running project workflows.
- Keep `SNAPSHOT.yaml` and notes aligned after every functional change.
