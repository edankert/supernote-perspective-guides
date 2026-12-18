---
type: "[[task]]"
id: TASK-0075
title: "The panel is read from the ticked layers in stacking order, with the shared wall rules, and the template only when ticked"
status: done
phase:
owner: unassigned
created: 2026-12-16
updated: 2026-12-18
source: ["Edwin, 2026-12-16: \"Create the following features: We need to be able to select the layers (including the template layer) used for the panels. This also means that we need to be able to ignore the template layer as well. We need to be able to specify the thickness of the lines (this needs to be standardised across the plugins).\"", "Edwin, 2026-12-18, cockpit card d3f206582ddb: \"Wait in 1.3.0: Keep it in 1.3.0 and wait until the shared picker files are finished, then build on them\"; condition met 2026-12-18"]
parent: "[[FEAT-0009-Panel-Edges-From-Several-Layers]]"
effort: "M"
due: ""
depends: ["[[TASK-0074-Panel-Edge-Choices-Become-A-Set]]", "[[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]]"]
blocks: ["[[TASK-0077-Run-Panel-Edges-From-Several-Layers-On-Device]]"]
related: ["[[TASK-0040-Panel-Edges-From-The-Page]]", "[[TASK-0044-One-Page-Read-Per-Draw]]", "[[RISK-0010-Copied-Panel-Files-May-Change-In-Their-Own-Repos]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0013-Draws-Against-An-In-Memory-Note]]", "[[TST-0014-Template-Tests-On-A-Built-Template-Picture]]"]
---

# The panel is read from the ticked layers in stacking order, with the shared wall rules, and the template only when ticked

When the template is unticked, a draw no longer reads the template picture, so it skips the "Reading the template" step. When several layers are ticked, their lines all make walls, applied from the bottom layer to the top. The rules come from the shared `src/panels.ts` that TASK-0074 copies; this task wires them into this plugin's device code in `src/supernote.ts`, which stays this plugin's own.

## Definition of Done
- [x] `prepareTemplateRegion` takes the `PanelSources` set. With the template unticked it does not call `readTemplateInkMap`, and the walls start from the shared `emptyGrid` the size of the page (`wallsFromEntries` with `template` null). The progress bar has no template step (`drawShare`'s `withTemplate` already handles this). With the template ticked, `readTemplateInkMap` is unchanged: the native decode of FEAT-0016 (`TemplateDecoderModule.kt` and `unpackInkBits`), the JavaScript fallback, and the cache by template md5 all stay.
- [x] With nothing ticked the draw behaves as "None" today: nothing is read and the guides cover the page.
- [x] `readPageStrokes` keeps the elements of every ticked layer from the one `getElements` call, using `pageStrokeKind` from TASK-0074. No extra device call is added; the list is still handed back for removing old guides (TASK-0044). Each `PageStroke` gets `layer` from the shared `stackRanks` (0 is the bottom layer), so the shared `applyPageStrokes` applies the strokes bottom layer first and by `numInPage` within a layer. White clears walls from the template, its own layer and lower layers. Unit tests in `__tests__/pixels.test.ts` or `__tests__/panels.test.ts`: white on an upper layer clears a lower layer's line; white on a lower layer does not clear an upper layer's line; one layer ticked gives the same walls as before (the comic-page test still passes unchanged).
- [x] The panel search uses the shared `findPanel` (flood fill from the marks' centre, the whole-page test, then `fillInkIslands`) in place of the four calls in `prepareTemplateRegion` today. Its answers map to today's sentences: `no-empty` is "The marks are not inside a panel", `whole-page` is "No panel around the marks". The device log keeps one `PGTIME` line for the search.
- [x] A panel built from drawn lines alone, with no template, is found when the lines close a box, and the guides cover the page when they do not. Unit test.
- [x] The lone-line rule of [[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]] still holds, now from the shared `fillInkIslands`, on the walls from every ticked source. Edwin's rule of 2026-12-17 (TASK-0092, "Which ink can stop the guides") holds with several layers. Computer tests in `__tests__/device-checks/draw.test.tsx`: a closed square on a ticked second layer keeps the guides out; the same square on an unticked layer does not; an X on a ticked second layer does not stop the guides.
- [x] What only this plugin does stays in `src/supernote.ts` and `src/plan.ts`: a hand-drawn four-line frame in the lasso wins over every panel-edge source; the lassoed marks are never walls; a PDF, a page with no marks, and a template picture of the wrong size give their sentences as today; `panelSentence` names the sources.
- [x] A recognition note still draws with no panel edges (TASK-0104 passes nothing ticked in place of `{kind: 'none'}`).
- [x] `__tests__/device-checks/template.test.tsx` (TST-0014): the test "TST-0005.12 (step 46)", which picks "None", is rewritten to untick everything and still expects no template read and guides across the page. A new test: with "Background Layer" unticked and a box of straight lines on Main Layer, the screen never shows "Reading the template…" and the guides fill the box.
- [x] The device log (`PGTIME`) names the ticked sources and the stroke count per layer.
- [x] `src/panels.ts` and `src/pixels.ts` are not edited; the shared-files test from TASK-0074 still passes.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Steps
- [x] Pass the set into `prepareTemplateRegion` and branch on `template`.
- [x] Give each `PageStroke` its `layer` from `stackRanks`, and build the walls with `wallsFromEntries`.
- [x] Replace the flood fill, island fill and whole-page test with `findPanel`.
- [x] Tests, then the log line.

## Notes
- Builds on [[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]], which added the island fill to the same function.
- Layer order: `stackRanks` takes the layers top first, as `getLayers` gives them; Edwin confirmed on 2026-12-11 that this order matches his Layers panel (TASK-0043).
- This plugin does not call the shared `wallsAndCrosses`. It takes two short crossing lines out of the walls, which the picker plugins need for their own marks; here the lasso gives the marks, and an X left on the page is filled into the panel by `fillInkIslands`.
- Any fault found in the shared code while building is reported as a follow-up for Composition Guides and Comic Panels, not fixed in the copy.

## Outcome
Built in 1.2.19 (see the version lines in `package.json`). The draw now reads every ticked layer from the one `getElements` call and gives each stroke its `layer` from the shared `stackRanks`, so a lower layer is applied first and white on a lower layer no longer clears an upper layer's line. `wallsFromEntries` builds the walls: with the template unticked, `readTemplateInkMap` is not called and the walls start from an empty page. The panel search is the shared `findPanel` and logs one `PGTIME panel: find panel` line. After the strokes are read the log also gets one line such as `PGTIME panel: sources template, Main Layer; strokes per layer Main Layer 4`.

What the user sees: with "Background Layer" unticked a draw never shows "Reading the template…", and a box of straight lines on a ticked layer holds the guides. A second ticked layer's closed square keeps the guides out, and its X does not stop them. The answer words are as before. Nothing was run on the tablet; TASK-0096 checks these on it.

Tests: `npm test`, 18 suites, 780 tests, all pass; `npx tsc --noEmit` is clean; eslint on `App.tsx`, `src`, `__tests__` and `test-support` has 0 errors. New tests: three in `__tests__/pixels.test.ts` for layer order, two for a panel from drawn lines alone, and in the device checks a closed square and an X on a ticked second layer, the log line, and the template-unticked box (TST-0014). TST-0003.10's log test now looks for "panel: find panel" instead of "panel: fill islands". `src/panels.ts` and `src/pixels.ts` are untouched.

Notes on choices: the note's "TST-0005.12 (step 46)" test already unticked everything after TASK-0074, so it was kept. An unread-strokes failure with no template now says the panel comes from "an empty page". No fault was found in the shared files.
