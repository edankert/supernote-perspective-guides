---
type: "[[task]]"
id: TASK-0010
title: 'Add a "Draw guides" lasso button that draws from the selected marks'
status: done
phase:
owner: user:edwin
created: 2026-12-09
updated: "2026-12-17"
source: ["Edwin, 2026-12-09: \"Mark it as done, I have reviewed. Next steps\""]
parent: "[[FEAT-0002-Two-And-Three-Point]]"
effort: "M"
due: ""
depends: ["[[TASK-0006-Vanishing-Points-From-Marks]]", "[[TASK-0007-Device-Probe-Shapes-And-Layers]]", "[[TASK-0009-Guide-Sets-For-Two-And-Three-Points]]"]
blocks: ["[[TASK-0011-Guides-On-Own-Layer]]"]
related: []
tests: ["[[TST-0003-Guides-From-Marks-On-Device]]"]
---

# Add a "Draw guides" lasso button that draws from the selected marks

## Definition of Done
- [x] A new lasso-toolbar button, "Draw guides", appears when the selection holds shapes. "Inspect shapes" stays. Evidence: `index.js` registers id 400 (`BUTTON_GUIDES`) with `editDataTypes: [5]`; id 200 is unchanged. On the device, 2026-12-10 (0.0.11): Edwin used it to draw guides from an X: "It works".
- [x] Tapping it reads the lasso, works out the points and panel ([[TASK-0006-Vanishing-Points-From-Marks]]), and opens the plugin screen showing what it found: for example "2 vanishing points, panel 800 × 600 px" or the error sentence. Evidence: `App.tsx` reads the lasso with `readLassoShapes`, runs `readMarks`, and shows `describeMarks` (tested in `__tests__/plan.test.ts`, 4 tests). On the device, 2026-12-10 (0.0.11): it read Edwin's X and drew the guides ("It works").
- [x] When [[TASK-0006-Vanishing-Points-From-Marks]] returns more than one possible grouping of the lines, the screen shows the choices and asks which one is meant before drawing. Edwin, 2026-12-09: "Maybe we have to ask, I don't mind about that." Evidence: a 'choose' result lists each candidate label as a button and the Draw button stays disabled until one is picked (`App.tsx`). Seen on the device on 2026-12-10 (v0.0.16): it listed five readings. Edwin found the list confusing ("I then get this set of questions with numbered lines which do not make sense"), so [[TASK-0019-Vanishing-Points-From-A-Box]] (v0.0.18) removed the question: loose lines are no longer paired by guessing, and a box drawn in perspective gives off-page points.
- [x] With several panels in the lasso, "Draw" draws the guides in each panel. Evidence: `targetRects` returns every panel and `drawGuides` calls `guideSet` in each (`plan.test.ts`, 2 tests).
- [x] The screen keeps the line-count and grey choices from the prototype and a "Draw" button. Drawing uses the panel if there is one, otherwise the page. Evidence: shared `options` block (12 / 24 / 48, Dark / Light grey) and a Draw button; no panel falls back to `pageRect`.
- [x] The report (inserted, failed, total time, slowest line) still shows after drawing. Evidence: the report still shows inserted, failed and total time. It no longer shows the slowest line, because a single batch call has no per-line time; it shows the layer name and id instead ([[TASK-0011-Guides-On-Own-Layer]]).
- [x] The toolbar "Perspective" button still draws the prototype's fixed fan: same point, same lines. How it inserts them changes in [[TASK-0011-Guides-On-Own-Layer]]. Evidence: `draw` still calls `onePointFan` at the same point; only the insert path changed.
- [x] `npm test` and `npx tsc --noEmit` pass, and the rebuilt package is on the device. Evidence: `npm test` 82 passed (5 suites), `npx tsc --noEmit` and `npx eslint App.tsx index.js src __tests__` clean; v0.0.11 built with `npm run build:plugin` and copied with `npm run install:device`, md5 9975d19c59a747ac08d1d902e57d4b17 on both sides.

## Notes
Device calls go in `src/supernote.ts`, the screen in `App.tsx`, the button in `index.js` with a new id in `src/buttons.ts`. A second lasso button does show ([[TASK-0007-Device-Probe-Shapes-And-Layers]], 2026-12-09), so "Draw guides" gets its own button and "Inspect shapes" stays. Do not reuse id 300; the probe used it.

This task draws on the current layer, as the prototype does. Drawing on a layer of its own is [[TASK-0011-Guides-On-Own-Layer]].

## Outcome
The "Draw guides" lasso button (id 400) reads the lasso, shows what it found, asks when several readings fit, and draws the guides in each panel or on the page. Version 0.0.11 is on the device. Not yet seen by Edwin: the button, the screen and the drawing wait on TASK-0012 / TST-0003.

## Next Actions
- 2026-12-17: the work is done and only the gate holds it: the validator (VERIFY-ACCEPTANCE) will not accept `done` until TST-0003, the linked device check is settled. Set it to done when that check is run.
- 2026-12-10: 0.0.11 works on the device (Edwin: "It works"). His feedback is in [[FEAT-0002-Two-And-Three-Point]], "First use on the device" and "Open questions": redraw replaces all guides when there is no frame; he wants panels from his template's boxes and guides that stop at lines.
- 0.0.12 adds any number of points ([[TASK-0015-Any-Number-Of-Points]]); not yet tried on the device.
- Waiting on Edwin: (1) should guides stop only at template lines or also at his own drawing (recommended: template only); (2) is the panel the template box that holds the marks (recommended: yes). After his answers: a device probe of `generateNotePng` (does the picture include the template, and is reading its pixels fast enough), then a task for template panels.
- The 'choose' screen was seen on the device and then removed by [[TASK-0019-Vanishing-Points-From-A-Box]].
- Nothing since commit e3ed3dc is committed; Edwin has not asked for a commit yet.
