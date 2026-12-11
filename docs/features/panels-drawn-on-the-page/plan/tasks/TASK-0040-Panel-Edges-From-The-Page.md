---
type: "[[task]]"
id: TASK-0040
title: "Find the panel from the page as it looks: template ink, plus dark lines, minus white"
status: doing
phase:
owner: user:edwin
created: 2026-12-11
updated: 2026-12-11
source: ["Edwin, 2026-12-11: how comic pages are made today (quoted under Goal)", "Edwin, 2026-12-11, asked whether the added lines are straight lines: \"I am not sure if I used straight lines but could do from now on if really required but ideally not, I used white pen to cover the lines.\"", "Edwin, 2026-12-11, correcting the earlier answer: \"Sorry, the panel lines are always using straight lines, I am not sure about the white pen covering the template lines though.\"", "Agreed with Edwin, 2026-12-11: fix it inside Perspective Guides first; the panel is found from the page as it looks"]
parent: "[[FEAT-0006-Panels-Drawn-On-The-Page]]"
effort: "M"
due: ""
depends: []
blocks: ["[[TASK-0041-Run-Drawn-Panels-On-Device]]"]
related: ["[[TASK-0017-Guides-Stop-At-Template-Lines]]", "[[RISK-0008-Panel-Found-From-The-Page-May-Be-Wrong-Or-Slow]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0007-Drawn-Panels-On-Device]]"]
---

# Find the panel from the page as it looks: template ink, plus dark lines, minus white

## Definition of Done
- [ ] The device probe of pen width is done and its numbers are in Notes: for a white stroke and a dark stroke of known `penWidth`, how many page pixels wide each is, measured against the template picture. If it cannot be measured, white strokes are widened by one cell and Notes says so.
- [x] The panel's walls are the template's ink cells, then the page's strokes in drawing order (`numInPage`): a dark straight line (every pen colour except white, 254) adds the cells it crosses (changed 2026-12-11 after Edwin's correction "the panel lines are always using straight lines": a freehand dark stroke adds no wall, only an "All layers below" obstacle) and a white stroke clears the cells it covers, template ink or an earlier dark stroke (changed 2026-12-11, see Notes). Done in `applyPageStrokes` (`src/pixels.ts`), used by `prepareTemplateRegion`. The lassoed marks and the plugin's own guides (`isPluginGuide`) are never walls, and the layer called "Guides" is skipped, as today.
- [x] White strokes never stop guides, with "Template lines" or "All layers below". With "All layers below", dark strokes inside the panel still stop guides. The blocked cells are the dark cells left after later white strokes (`dark` from `applyPageStrokes`); a white stroke adds no blocked cell.
- [x] Drawing again removes old guides only inside the found panel's cells, so the other half of a split box keeps its guides.
- [x] The report names where the panel came from and its extent (`panelSentence` in `src/plan.ts`; it is in the notes the draw returns, so it shows when a draw fails or finds no guide, because a clean draw closes the screen as before), for example "Panel: the box around your marks, from the template and your lines, x 168 to 1824, y 700 to 980."
- [x] The "Stop at" labels and row description in `src/plan.ts` say what the choices now do, in plain words, or Notes says why they still fit. The row description is reworded; the labels stay (see Notes).
- [x] Unit tests on hand-made grids in `__tests__/pixels.test.ts` (and `plan.test.ts` where the report sentence is built): white clears template ink; a dark stroke adds a wall; a split box gives the half that holds the marks; a merged box gives both boxes as one panel; the lassoed marks and the plugin's guides add no wall; a dark stroke with a one-cell gap to the template line still closes the panel (open question 2, option a).
- [x] `npm test` (7 suites, 250 tests, all pass), `npx tsc --noEmit` and eslint (`npx eslint src App.tsx __tests__`, no problems) pass.

## Steps
- [ ] Probe pen width on the device. Edwin draws, on a template page, one white stroke over a template line and one dark line beside it. Read their `penWidth` from `getElements` and compare with the template picture (`generateNoteTemplatePng`, as in [[TASK-0016-Probe-Page-Pictures]]) or a page picture. Remove any probe code afterwards.
- [x] Add pure functions to `src/pixels.ts`: rasterise strokes with a width in cells, clear white cells from the ink map, add dark cells to it.
- [x] Split the page's strokes in `src/supernote.ts` into white and dark (by `penColor`), keeping their `penWidth`. Read them on every "Template lines" and "All layers below" draw; if `getElements` fails, fall back to the template alone and say so in the report.
- [x] Use the combined grid in `prepareTemplateRegion` for the flood fill and for cutting guides at the panel's walls.
- [x] Pass the panel's cells, not only its bounding rectangle, to the code that removes old guides before drawing again.
- [x] Reword the report sentence and, if needed, the "Stop at" texts.
- [x] Write the unit tests listed above.


## Outcome
Built 2026-12-11, not yet run on a device (none was connected). What changed:
- `src/pixels.ts`: `applyPageStrokes` (template ink, then strokes sorted by `numInPage`; dark adds cells, white clears them; returns the walls and the dark cells that remain), `growCells`, `pointInRegion`, and the constants `DARK_GROW_CELLS` and `WHITE_GROW_CELLS` (both 1).
- `src/supernote.ts`: `readObstaclePolylines` became `readPageStrokes`, which keeps pen colour and `numInPage`; `prepareTemplateRegion` reads strokes on every "Template lines" and "All layers below" draw, floods from the marks on the combined grid, and falls back to the template alone with a note if `getElements` fails. `drawSegments` takes the panel's cells (`extra.region`) and removes only guides inside them.
- `src/plan.ts`: `panelSentence`, `guideElementsToRemove` and `elementsInsideRects` take the panel's cells, and the "Stop at" row description is reworded. `App.tsx` passes the cells.
- Tests: `__tests__/pixels.test.ts` and `__tests__/plan.test.ts`.
- Not unit-tested: that the lassoed marks and the plugin's own guides add no wall. That filter is in `readPageStrokes` (it calls the device), and it is the same code that skipped them before (`isPluginGuide`, mark keys, the "Guides" layer).

Readings chosen: dark strokes are widened by one cell (open question 2, option a) and a stroke that traps the marks gives the inner panel (open question 1, option a), as the note said. A stroke with no `numInPage` takes its position in the list. The report sentence has three wordings: "from the template", "from the template and your lines", "from the template and your white covers", and one for both.

Still open: the pen-width probe and the `numInPage` order check, both on the device (see Notes).
- [[TST-0004-Curved-Guides-On-Device]] step 6 and [[TST-0005-Redesigned-Guides-Screen-On-Device]] steps 5 and 6 use a template page. On a page with no drawn lines their expected results do not change, so they are not reopened unless the 1.0.1 build carries this feature.

## Notes
- Today the panel comes from the template only (`readTemplateInkMap`, `floodFill`), and "All layers below" turns every stroke into blocked cells regardless of colour and width (`readObstaclePolylines`). Both are in `src/supernote.ts` and `src/pixels.ts`.
- Assumptions and open questions are on [[FEAT-0006-Panels-Drawn-On-The-Page]]. Build "accept it" for a drawing that traps the marks (open question 1) and "widen dark strokes by one cell" for gaps (open question 2) until Edwin answers.
- Pen colours: black 0, dark grey 157, light grey 201, white 254 (`PEN_COLOR` in `src/supernote.ts`).
- **Order rule changed (2026-12-11, Edwin's workflow).** The first plan let white clear template ink only. Edwin trims a divider that overshoots a template line by drawing white over the overshoot, so white must also clear an earlier dark stroke. Strokes are therefore applied in `numInPage` order after the template. The rule rests on `numInPage` following drawing order, which is not verified: no device was connected when this was built. The probe: on a new note page made for it (not one of Edwin's notes), draw a dark line, then a white stroke over part of it, and read both elements' `numInPage` with `getElements`. The white stroke's number should be the higher. If it is not, switch to the first rule (white clears template ink only; a dark stroke stays a wall) by making `applyPageStrokes` clear only cells that are in the template. The fallback widening of white strokes by one cell is in place, because pen width is also unmeasured.
- **Labels kept.** "Template lines" and "All layers below" still fit as short names: the row description now says that the edges are the template's lines plus the dark lines drawn, minus white covers. Renaming them would also change the wording in TST-0003 to TST-0007, for little gain.
- **Device steps left for Edwin** (the Steps box "Probe pen width" and the first Definition-of-Done box are unticked): (1) the `numInPage` order probe above; (2) the pen-width probe: on the same new page draw one white and one dark stroke of known `penWidth`, read them with `getElements`, and compare with a page picture to find their width in pixels; then change `WHITE_GROW_CELLS` and `DARK_GROW_CELLS` if one cell is wrong; (3) [[TST-0007-Drawn-Panels-On-Device]] after `npm run build:plugin` and `npm run install:device`.

Handoff (2026-12-11): the code and unit tests are in (411db80; npm test 250 passed). No Supernote was connected, so nothing was built or installed and the version is unchanged. Next, once Edwin connects the device: on a new note page, Edwin draws a dark line and then a white stroke over part of it; the agent reads both with getElements to check that numInPage follows drawing order and to measure pen widths in pixels against a page picture, adjusts DARK_GROW_CELLS and WHITE_GROW_CELLS if needed, builds with npm run build:plugin, installs, and runs TST-0007 with Edwin on a comic page. Edwin's words on the panel lines: "I am not sure if I used straight lines but could do from now on if really required but ideally not, I used white pen to cover the lines."

Straight lines only (2026-12-11): Edwin corrected the earlier answer: "Sorry, the panel lines are always using straight lines, I am not sure about the white pen covering the template lines though." `PageStroke` now has `straight` (true for a geometry element from getElements, false for a freehand stroke). In `applyPageStrokes` only a dark straight line adds a wall; a dark freehand stroke still lands in `dark`, so it stops guides with "All layers below". A white stroke clears cells whether freehand or straight, since Edwin is not sure how he draws the covers. The report sentence counts only dark straight lines as "your lines", and the "Stop at" description says "the straight lines you drew". Three new unit tests: a freehand dark stroke is no panel edge but still an obstacle; a freehand white stroke clears a template line; a freehand white stroke clears an earlier straight divider. npm test 253 passed, tsc and eslint clean. The device steps above are unchanged.

Handoff (2026-12-11, probe build): Edwin drew a test page on the 4-panel comic template (Main Layer): a split middle box with a doubled divider and a white line across its gutter, a white straight line across the line under the top box, and a wide white freehand stroke painting out the line between the two bottom boxes. A temporary probe (`src/probe.ts`, called when the toolbar "Perspective" screen opens, marked TEMPORARY in `App.tsx`) logs every element's numInPage, layer, pen colour, pen width and points to logcat with the prefix PGPROBE, and writes probe-template.png and probe-page.png into the plugin's folder. Built as 1.0.1 (md5 b1c0aaa251e3891090b5ade78b274573) and pushed to MyStyle; logcat was cleared. Next: Edwin installs 1.0.1 and taps "Perspective" on the test page; the agent reads `adb logcat -d | rg PGPROBE`, pulls the two pictures from the plugin folder, checks drawing order and pen widths in pixels, sets the grow constants, removes the probe, rebuilds and runs TST-0007.
