---
type: "[[task]]"
id: TASK-0078
title: "The lasso and the panel search skip the plugin's tagged guides, at any width"
status: backlog
phase:
owner: unassigned
created: 2026-12-16
updated: 2026-12-17
source: ["Edwin, 2026-12-16: \"Create the following features: We need to be able to select the layers (including the template layer) used for the panels. This also means that we need to be able to ignore the template layer as well. We need to be able to specify the thickness of the lines (this needs to be standardised across the plugins).\""]
parent: "[[FEAT-0010-Line-Width]]"
effort: "M"
due: ""
depends: ["[[TASK-0073-Guide-Lines-Carry-A-Tag]]"]
blocks: ["[[TASK-0079-Line-Width-Lists-Every-Pen-Size]]", "[[TASK-0074-Panel-Edge-Choices-Become-A-Set]]"]
related: ["[[TASK-0074-Panel-Edge-Choices-Become-A-Set]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0013-Draws-Against-An-In-Memory-Note]]"]
---

# The lasso and the panel search skip the plugin's tagged guides, at any width

Today a guide is skipped as a mark and as a panel wall only when it is drawn in the thinnest pen (`isPluginGuide`). After this task a line with the `pg1` tag is skipped too, whatever its width, so guides drawn at any pen size from FEAT-0010 (up to 2.0, 2304 units) never turn into marks or walls.

## Definition of Done
- [ ] Marks are read from `getLassoGeometries` and `getLassoElements` together. A geometry whose element carries a `pg1` tag is left out of the marks. Matching works as in Figure Guides' `readLassoMarks`: by the element's geometry, with the untagged type 700 elements as the fallback when a tagged element matches no geometry.
- [ ] When `getLassoElements` fails, the geometries are used alone and the pen rule applies, as today. The device log says so.
- [ ] `pageStrokeKind` returns `'skip'` for an element with a `pg1` tag, at any width. Unit tests at 144 (0.075) and 2304 (2.0).
- [ ] Untagged lines in the guide pen (100 or 200, guide colours) are still skipped in both places. Unit tests unchanged.
- [ ] A line with another plugin's tag (`fg1|…`, `tf1|…`) is read like any user line: a mark in the lasso, a wall in the panel. Unit test.
- [ ] The matching is a pure function in `src/plan.ts` or `src/marks.ts` with unit tests; `src/supernote.ts` only makes the calls.
- [ ] The device-check harness (`__tests__/device-checks/`) answers `getLassoElements`. A computer test in `draw.test.tsx` (TST-0013): a lasso that holds three marks and a tagged guide at 2304 units reads three marks, and a lasso whose `getLassoElements` fails still reads the marks from the geometries.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Steps
- [ ] Read Figure Guides' `readLassoMarks` (`/Users/Edwin/Dev/repos/supernote-figure-guides/src/supernote.ts`, around line 625) and copy what applies.
- [ ] Add the tag check to `pageStrokeKind`.
- [ ] Release every lasso element after reading, as Figure Guides does.

## Notes
- [[TASK-0073-Guide-Lines-Carry-A-Tag]] says "the lasso's own reading of marks goes on using the pen". That stays true for untagged lines; this task adds the tag for tagged ones.
- Built before [[TASK-0074-Panel-Edge-Choices-Become-A-Set]], which changes `pageStrokeKind` to take a set of layers and keeps the tag check this task adds.
- `getLassoElements` is new to this plugin ([[RISK-0003-New-SDK-Calls]]). How long it takes on a busy lasso is not known; the log line should record it.
