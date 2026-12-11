---
type: "[[task]]"
id: TASK-0040
title: "Find the panel from the page as it looks: template ink, plus dark lines, minus white"
status: backlog
phase:
owner: user:edwin
created: 2026-12-11
updated: 2026-12-11
source: ["Edwin, 2026-12-11: how comic pages are made today (quoted under Goal)", "Edwin, 2026-12-11, asked whether the added lines are straight lines: \"I am not sure if I used straight lines but could do from now on if really required but ideally not, I used white pen to cover the lines.\"", "Agreed with Edwin, 2026-12-11: fix it inside Perspective Guides first; the panel is found from the page as it looks"]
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
- [ ] The panel's walls are the template's ink cells, plus the cells every dark stroke or straight line crosses (every pen colour except white, 254), minus the cells white strokes cover. The lassoed marks and the plugin's own guides (`isPluginGuide`) are never walls, and the layer called "Guides" is skipped, as today.
- [ ] White strokes never stop guides, with "Template lines" or "All layers below". With "All layers below", dark strokes inside the panel still stop guides.
- [ ] Drawing again removes old guides only inside the found panel's cells, so the other half of a split box keeps its guides.
- [ ] The report names where the panel came from and its extent, for example "Panel: the box around your marks, from the template and your lines, x 168 to 1824, y 700 to 980."
- [ ] The "Stop at" labels and row description in `src/plan.ts` say what the choices now do, in plain words, or Notes says why they still fit.
- [ ] Unit tests on hand-made grids in `__tests__/pixels.test.ts` (and `plan.test.ts` where the report sentence is built): white clears template ink; a dark stroke adds a wall; a split box gives the half that holds the marks; a merged box gives both boxes as one panel; the lassoed marks and the plugin's guides add no wall; a dark stroke with a one-cell gap to the template line still closes the panel (open question 2, option a).
- [ ] `npm test`, `npx tsc --noEmit` and eslint pass.

## Steps
- [ ] Probe pen width on the device. Edwin draws, on a template page, one white stroke over a template line and one dark line beside it. Read their `penWidth` from `getElements` and compare with the template picture (`generateNoteTemplatePng`, as in [[TASK-0016-Probe-Page-Pictures]]) or a page picture. Remove any probe code afterwards.
- [ ] Add pure functions to `src/pixels.ts`: rasterise strokes with a width in cells, clear white cells from the ink map, add dark cells to it.
- [ ] Split the page's strokes in `src/supernote.ts` into white and dark (by `penColor`), keeping their `penWidth`. Read them on every "Template lines" and "All layers below" draw; if `getElements` fails, fall back to the template alone and say so in the report.
- [ ] Use the combined grid in `prepareTemplateRegion` for the flood fill and for cutting guides at the panel's walls.
- [ ] Pass the panel's cells, not only its bounding rectangle, to the code that removes old guides before drawing again.
- [ ] Reword the report sentence and, if needed, the "Stop at" texts.
- [ ] Write the unit tests listed above.

## Acceptance checks reopened
- [[TST-0004-Curved-Guides-On-Device]] step 6 and [[TST-0005-Redesigned-Guides-Screen-On-Device]] steps 5 and 6 use a template page. On a page with no drawn lines their expected results do not change, so they are not reopened unless the 1.0.1 build carries this feature.

## Notes
- Today the panel comes from the template only (`readTemplateInkMap`, `floodFill`), and "All layers below" turns every stroke into blocked cells regardless of colour and width (`readObstaclePolylines`). Both are in `src/supernote.ts` and `src/pixels.ts`.
- Assumptions and open questions are on [[FEAT-0006-Panels-Drawn-On-The-Page]]. Build "accept it" for a drawing that traps the marks (open question 1) and "widen dark strokes by one cell" for gaps (open question 2) until Edwin answers.
- Pen colours: black 0, dark grey 157, light grey 201, white 254 (`PEN_COLOR` in `src/supernote.ts`).
