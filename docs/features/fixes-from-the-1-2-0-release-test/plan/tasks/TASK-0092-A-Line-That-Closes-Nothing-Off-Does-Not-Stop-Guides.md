---
type: "[[task]]"
id: TASK-0092
title: "Guides run past a straight line or an X inside the panel that closes nothing off"
status: done
phase:
owner: user:edwin
created: 2026-12-17
updated: "2026-12-18"
source: ["Edwin, 2026-12-17, release test of 1.2.0, TST-0003 step 10: \"I would have expected the lines to continue since there was no panel in the way.\"", "Edwin, 2026-12-17: \"Plan the fixes for the 1.3.0 release\"", "Edwin, 2026-12-17, cockpit card 99d4db789a1d: \"Stop at it ... Only for a closed shape which is in a layer which is marked as a layer which contains the panels to stop drawing at.\""]
parent: "[[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]"
effort: "M"
due: ""
depends: []
blocks: ["[[TASK-0075-Panel-Read-From-The-Ticked-Layers-In-Layer-Order]]"]
related: ["[[ISS-0007-Guides-Stop-At-A-Lone-Straight-Line-Inside-The-Panel]]", "[[FEAT-0006-Panels-Drawn-On-The-Page]]", "[[FEAT-0009-Panel-Edges-From-Several-Layers]]", "[[TASK-0040-Panel-Edges-From-The-Page]]", "[[RISK-0008-Panel-Found-From-The-Page-May-Be-Wrong-Or-Slow]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0013-Draws-Against-An-In-Memory-Note]]", "[[TST-0003-Guides-From-Marks-On-Device]]", "[[TST-0007-Drawn-Panels-On-Device]]"]
---

# Guides run past a straight line or an X inside the panel that closes nothing off

Fixes [[ISS-0007-Guides-Stop-At-A-Lone-Straight-Line-Inside-The-Panel]]. Today a lone straight line drawn inside the panel, such as the crossbar of an X, cuts every guide that reaches it, and leaves a gap behind it. After this task, ink inside the panel that closes nothing off is treated as part of the panel, so guides run across it. A line that touches the panel's edge still splits the panel. A closed shape still keeps guides out, but only when it is drawn on a layer chosen under "Panel edges", or is part of the template.

## Why it happens
The panel is found by a flood fill (fill outward from the marks until ink stops it) over a grid of 4-pixel cells, in `prepareTemplateRegion` (`src/supernote.ts`). Every straight line on the "Panel edges" layer is ink in that grid (`applyPageStrokes` in `src/pixels.ts`). The fill flows around a lone line, so the line's cells are left out of the panel. `cutSegment` then stops each guide at the first cell outside the panel, which is the line. The guides screen passes `blocked: null` to `cutGuides` and `cutCurves` (`App.tsx`), so the panel grid is the only thing that cuts.

## The fix
After `floodFill`, add to the panel every patch of non-panel cells that is enclosed by the panel and is made only of ink. Concretely, in a new pure function in `src/pixels.ts` (for example `fillInkIslands(region, walls)`):
1. Group the cells that are not in the panel into connected patches, counting diagonal neighbours (8-way), so a diagonal line is one patch.
2. A patch is filled into the panel when it touches no edge of the page, and every cell in it is ink in `walls`.
3. A patch that holds an empty cell is left out. An empty cell outside the panel means the patch encloses an area: a closed shape such as a window or an inset panel. Guides stay out of it, as today.
4. A patch that reaches the page's edge is left out. That is the outside of the panel.

Call it in `prepareTemplateRegion` straight after the flood fill, before `regionBounds`, so the cut guides, the curves and the removal of old guides in the panel (`guideElementsToRemove` with `region`) all use the filled panel. Log its time as `panel: fill islands <ms>` beside `panel: flood fill`.

The issue suggests filling every hole, which would also let guides run through a closed shape inside the panel. Edwin decided against that on 2026-12-17 ([[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]], open question 1): this task fills only ink that encloses nothing. A lone line that touches a closed shape belongs to that shape's patch, so it still stops guides; this is accepted.

## Which ink can stop the guides (Edwin, 2026-12-17)
Edwin's answer: a closed shape stops the guides "only for a closed shape which is in a layer which is marked as a layer which contains the panels to stop drawing at". "Marked" is read as chosen under "Panel edges", the row that was first called "Stop at" (its code name is still `stopAt`). The rule, as built:
- **Ink that closes nothing off never stops the guides**, on any layer. A lone line or an X is filled into the panel by this task.
- **A closed shape stops the guides only on a panel-edge source.** Today the sources are the template, plus the one layer picked on the "Panel edges" page, or the template alone with "Template only". With [[FEAT-0009-Panel-Edges-From-Several-Layers]] they become the ticked layers and the "Background Layer" tick.
- **A closed shape on any other layer never stops the guides.** For example, with "Panel edges: Template only", a window drawn on Main Layer inside the panel has guides running through it.

Most of this rule already holds, because of where the walls come from. `prepareTemplateRegion` builds the wall grid from the template and the chosen layer's straight lines only (`readPageStrokes` with `pageStrokeKind`). Strokes on other layers are never read, so they cannot stop a guide. The new pass runs on that wall grid, after the flood fill, so it needs no layer information of its own. This task adds tests that pin each part of the rule, so FEAT-0009 cannot break it.

Unchanged: dark freehand strokes are never walls, on any layer ([[FEAT-0006-Panels-Drawn-On-The-Page]]). A window drawn freehand rather than with straight lines does not stop the guides, today or after this task.

## Definition of Done
- [x] `__tests__/pixels.test.ts` has a test for the new function on hand-made grids: (a) a lone line inside a box is added to the panel; (b) an X inside a box is added; (c) a line from the box's edge into the box is not added; (d) a closed square inside the box, away from the start, is not added and its inside stays out of the panel; (e) a diagonal line is added whole; (f) a patch touching the page's edge is not added.
- [x] `__tests__/pixels.test.ts`: `cutSegment` on a panel with a lone line, after the new function, returns the full length to the panel's edge.
- [x] `__tests__/comic-page.test.ts` still finds the same panels on Edwin's page; if a panel's area changes, the test says why.
- [x] A new computer test in `__tests__/device-checks/draw.test.tsx`, named for TST-0003 step 10 (for example "TST-0003.10 (computer part): an X on Main Layer inside the template box does not stop the guides"): a template box, an X on Main Layer in the middle, three marks lower down; every vertical guide under the X reaches the box's top edge. It fails on today's code.
- [x] A closed shape of straight lines around the marks still becomes the panel (FEAT-0006, open question 1): one test, in `pixels.test.ts` or `draw.test.tsx`.
- [x] Edwin's rule, as computer tests in `__tests__/device-checks/draw.test.tsx` (TST-0013), each a template box with three marks low in it and a closed square of straight lines in its middle: (a) with "Panel edges: Main Layer" and the square on Main Layer, no guide enters the square; (b) with "Panel edges: Template only" and the square on Main Layer, the guides run through the square; (c) with "Panel edges: Main Layer" and the square on a second layer that is not chosen, the guides run through the square. Test (a) passes on today's code and must still pass; (b) and (c) pin what holds today.
- [ ] The device log shows `panel: fill islands` with its time.
- [x] [[TST-0003-Guides-From-Marks-On-Device]]: the computer-test row for step 10 in "Where each step is checked" names the new test. The Expect line for step 10 adds: "The guides run past the X of step 1 without a gap."
- [x] `npm test`, `npx tsc --noEmit` and eslint pass.

## Steps
- [x] Write the failing tests first (the hand-made grids and the draw test).
- [x] Add the function to `src/pixels.ts`; call it in `prepareTemplateRegion`.
- [x] Update TST-0003 as above.

## Order with FEAT-0009
This task does not depend on [[FEAT-0009-Panel-Edges-From-Several-Layers]] and is built first. The new pass works on whatever wall grid `prepareTemplateRegion` builds. Today that grid comes from one chosen layer; after [[TASK-0075-Panel-Read-From-The-Ticked-Layers-In-Layer-Order]] it comes from the ticked layers. The pass and its tests are the same in both cases. Building it first also fixes the only fault that fails a release check ([[TST-0003-Guides-From-Marks-On-Device]] step 10). Its tests then guard the panel while TASK-0075 rewrites `prepareTemplateRegion`. TASK-0075 keeps the call to the new pass straight after the flood fill.

## Acceptance checks reopened
- [[TST-0003-Guides-From-Marks-On-Device]] step 10 (hand step): the bottom-quarter guides on page A, which stopped at the X's crossbar on 1.2.0. Rerun in [[TASK-0096-Run-The-Fixes-On-The-Tablet]].
- [[TST-0007-Drawn-Panels-On-Device]] steps 1 and 4: a divider that touches the box still splits it, and a white cover still joins two boxes. Covered by the computer tests above; a look on the tablet is in [[TASK-0096-Run-The-Fixes-On-The-Tablet]].

## Notes
- Cost: the new pass visits each cell outside the panel once. The flood fill took 586 ms on the tablet for the 1.2.0 repro, so expect about as much again in the worst case ([[RISK-0008-Panel-Found-From-The-Page-May-Be-Wrong-Or-Slow]]).
- Watch the crossing of an X drawn at a shallow angle. The flood fill moves only up, down, left and right, so an empty cell in the narrow wedge next to the crossing can be cut off from the panel. Such a cell would make the X look like a closed shape. If a test shows this, count a patch as enclosing an area only when its empty cells exceed a small number (for example 4 cells), and test with a shallow X.
- The cell size and the widening of dark strokes by one cell (FEAT-0006, open question 2) are unchanged.

## Outcome
Done on 2026-12-18; built into 1.2.6 for the 1.3.0 line (`npm run build:plugin`). A lone line or an X inside the panel no longer cuts the guides.
- `fillInkIslands(region, walls)` is new in `src/pixels.ts`. `prepareTemplateRegion` calls it straight after the flood fill and logs `panel: fill islands <ms>`. Cut guides, curves and the removal of old guides all use the filled panel.
- Tests: `__tests__/pixels.test.ts` has a `fillInkIslands` block (lone line, X, line from the edge, closed square and its inside, diagonal, ink at the page edge, a shallow X, the input grid left unchanged, `cutSegment` before and after, a closed frame still gives the panel). `__tests__/device-checks/draw.test.tsx` has a new block on a template box: an X and a shallow X on Main Layer (TST-0003.10, step 10), Edwin's three cases (a), (b), (c), and the log line. With the call to the new function switched off, the two X tests fail (the vertical guides stop at 1209 and 1153 px instead of the box top at 308); (a), (b) and (c) pass both ways, as the note said. The `panel: fill islands` line shows in the test log at 9 to 11 ms on the 1920 x 2560 page.
- `npm test`: 16 suites, 655 tests, all passed. `npx tsc --noEmit` and eslint on the four changed code files: no output. `comic-page.test.ts` passes unchanged, so its panels are the same.
- Readings chosen. The new box tests are in `draw.test.tsx` as the note says, with their own template picture (one box, built with `encodePng`), not the comic picture of `template.test.tsx`. "Three marks" is the step-10 trio: a nearly level line and two lines crossing it, low in the box. The vertical guides lean a little (about 37 px over 2000), so the tests find them by length and lean, not by an exact x. A vertical guide that leaves through the box's side wall is not counted as stopped short.
- Not ticked: "The device log shows `panel: fill islands` with its time". The computer test proves the line is logged and its form; the tablet's own log (`adb logcat | rg PGTIME`) is read in [[TASK-0096-Run-The-Fixes-On-The-Tablet]]. On the tablet it must show `PGTIME panel: fill islands N ms` after `panel: flood fill`, with N near the flood fill's time or lower.
- Tablet still owes ([[TASK-0096-Run-The-Fixes-On-The-Tablet]]): TST-0003 step 10, where the bottom-quarter guides on page A must run past the X of step 1 without a gap; and TST-0007 steps 1 and 4, where a divider touching the box still splits it and a white cover still joins two boxes.
