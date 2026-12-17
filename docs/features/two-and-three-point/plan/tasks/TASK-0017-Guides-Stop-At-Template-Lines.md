---
type: "[[task]]"
id: TASK-0017
title: "Stop guides at the template box that holds the marks"
status: done
phase:
owner: user:edwin
created: 2026-12-10
updated: 2026-12-17
source: ["Edwin, 2026-12-10: \"1. option, template only or all the layers underneath. 2. yes\""]
parent: "[[FEAT-0002-Two-And-Three-Point]]"
effort: "M"
due: ""
depends: ["[[TASK-0016-Probe-Page-Pictures]]"]
blocks: []
related: ["[[RISK-0003-New-SDK-Calls]]", "[[RISK-0004-Png-Decoding-Dependency]]"]
tests: []
---

# Stop guides at the template box that holds the marks

## Definition of Done
- [x] The plugin screen has a setting "Stop at": "Template lines" or "All layers below". It remembers the last choice. Evidence: built in v0.0.14: "Stop at" with "Template lines" (default) and "All layers below", kept in module state (`stopAtMemory` in `App.tsx`), shown when the lasso holds no hand-drawn frame. Not yet seen on the device (TST-0003). The row is now "Panel edges", with a list of layers, "Template only" and "None"; Replaced, 2026-12-17: Edwin's own change of 2026-12-11 in [[FEAT-0006-Panels-Drawn-On-The-Page]] ("I think we really want to set the layer here") turned "Stop at" into "Panel edges". The row, its choices and that it remembers the last one are checked by the computer tests TST-0005.11, TST-0005.13 and TST-0005.14 (`__tests__/device-checks/screen.test.tsx`), green in CI run 50039268632. On the tablet, 1.2.0 cut guides at the template's boxes with "Panel edges" on "Main Layer" (TST-0005 step 9 and TST-0004 step 13, 2026-12-17). [[TST-0005-Redesigned-Guides-Screen-On-Device]] steps 11 to 14 check the row and that it remembers the last choice.
- [x] Every guide starts at its vanishing point's side and stops at the first line it meets inside the box that holds the marks; it never crosses into a neighbouring box. The marks and the plugin's own guides are not lines for this purpose. Evidence: `cutSegment` and `cutGuides` (`pixels.test.ts`, `plan.test.ts`) walk each line from the end nearer its vanishing point, start where it enters the box, and stop at the first cell outside the box, the first stroke, or a diagonal corner. The marks are no obstacle (`lineKey` removes them from the stroke list; the template picture does not hold them) and the Guides layer is skipped. Not yet run on the device. On the device (v0.0.15, "Template lines"): the screenshot shows every guide ending at the box's edge, none crossing into the next box, and the guides running straight through Edwin's marks.
- [x] When the marks sit in a template box, that box is the panel: redrawing replaces only the guides inside it. A four-line frame drawn by hand still works as before. Evidence: `prepareTemplateRegion` flood-fills from the marks' centre, `drawSegments` is given the box's bounding rectangle so only guides inside it are removed; hand-drawn frames skip the template entirely. Not yet run on the device. On the device (v0.0.15, Edwin, 2026-12-10: "that works now"): a screenshot over USB shows the second box filled from its own point while the top box kept its two-point guides.
- [x] Marks that sit in no box (an empty template) draw over the whole page, as now. Evidence: when the region touches all four page edges, or no empty cell is near, `prepareTemplateRegion` answers no target and the guides cover the page, with a sentence in the report (`touchesAllEdges`, tested). Not yet run on the device. Settled by [[TST-0003-Guides-From-Marks-On-Device]] step 2 (a page with the blank template). Run result: TST-0003 step 2 passed on 1.2.0 on a blank-template page on 2026-12-17: the fan from the X reached the page edges.
- [x] Unit tests cover finding the box and cutting a line at the first dark pixel, on small hand-made pixel grids. Evidence: `__tests__/pixels.test.ts` (25 tests): PNG unfilter with all five filter types on a hand-made image, ink map pooling, nearest empty cell, flood fill, rasterising strokes, cutting at walls, strokes, a neighbouring box and a diagonal corner; `plan.test.ts` for `markCentre`, `lineKey`, `cutGuides`.
- [x] `npm test`, `npx tsc --noEmit` and eslint pass, and the rebuilt package is on the device. Evidence: `npm test` 116 passed, tsc and eslint clean, v0.0.14 on the device (md5 fe4622d443eb7d378b8a7654cf41c496).

## Notes
How it works, from [[TASK-0016-Probe-Page-Pictures]] (2026-12-10):
- The template: `generateNoteTemplatePng` into the plugin's folder (about 1 s), `fetch('file://…')` (under 0.4 s), then decode to an ink map with one cell per 4 × 4 pixels; a cell is ink if any of its pixels is opaque and dark. Keep the map in memory, keyed by the template's md5 from `getNotePageTemplate`. The SDK has no call to write a file, so the map is lost when the plugin restarts; module state did survive closing and reopening the plugin screen in [[TASK-0007-Device-Probe-Shapes-And-Layers]]. Decoding took 26 s with `UPNG.decode` plus `toRGBA8`; skip the RGBA step and try `pako` with a tight unfilter loop to make the one-time cost smaller. The screen says "Reading your template (only the first time)…" while it runs.
- The box: flood-fill the template ink map from the marks' centre (moved to the nearest empty cell if the centre is ink). The filled region is the panel; it may be any shape, so diagonal comic borders work.
- "All layers below": the user's strokes are lines too. Take their points from `PluginFileAPI.getElements` (never run on the device yet); skip the lassoed marks and the "Guides" layer. If the call fails, draw with the template only and say so in the report.
- Cutting a guide: walk along each guide from its vanishing point's side; it starts where it enters the region and stops at the first template cell outside the region or the first stroke it meets.
- Redrawing removes the old guides that lie inside this region's bounding box, as frames do now.

## Outcome
Built in v0.0.14, not yet run on the device. Decoding uses `pako` and a row-by-row unfilter that builds the 4 x 4 ink map without an RGBA copy; the report shows generate, read and decode times for Edwin's run. "All layers below" reads strokes with `getElements` (never run on the device); if it fails, the guides stop at template lines only and the report says so. The ink map is cached by template md5 until the plugin restarts.

## Device run 1 (Edwin, 2026-12-10, version 0.0.14)
Edwin: "I first tried for the top panel with 2 points in the template box, this worked. Then I tried the second panel where I created a vanishing point and horizon line, this resulted in the top panel guides to be rewritten and no lines in the second panel below where the selected vanishing point was."
- A screenshot over USB shows the top panel now holds a fan from the second panel's vanishing point: the right point, but the top box was used as the panel.
- Running the plugin's own box search on Edwin's template file (`/sdcard/MyStyle/a5/Panels/Comic-Template-Note.PNG`) with the second panel's marks finds the second box (y 700–1252). So the search works; the centre it started from was probably wrong.
- Cause, found from the raw lasso ("Inspect shapes"): the device stores `ellipseCenterPoint: {x: 0, y: 0}` on every straight line. `markCentre` counted that (0, 0) as a mark, so the centre moved from (998, 865) to (914, 456), which lies in the top box.
- Fixed in v0.0.15: `markCentre` uses the ellipse centre only for a circle or ellipse. A test with Edwin's exact lasso is in `plan.test.ts` (117 tests pass; tsc and eslint clean). The report now names the template box it used and the marks' centre.
- The first panel worked only by luck: its centre was also pulled toward (0, 0) but stayed inside the top box.

## Next Actions
- v0.0.16 changes only the plugin description in `PluginConfig.json` (Edwin: "yes, update the description too"). It now says how to use the plugin instead of "Prototype: one-point fan only."
- Edwin installs v0.0.15 and redraws the second panel. Expect guides only in the second box, the top box untouched, and the report line "Panel: the template box from x 168 to 1824, y 700 to 1252".
- Then try "All layers below", and a mark in a box of an empty template, to tick the remaining boxes.
- Open question to Edwin (2026-12-10): they asked why "horizontal lines" appear. The evenly spaced up-and-down lines are the vertical guides that `guideSet` adds for one or two points. Edwin was offered a "Vertical lines: on / off" choice and has not answered yet. If they want it, that is new work and needs its own task note.
- Nothing since commit e3ed3dc is committed; Edwin has not asked for a commit yet.
- Edwin's decisions, in their words: "1. option, template only or all the layers underneath. 2. yes" (a "Stop at" setting with both choices; the box that holds the marks is the panel).
- Set aside: suspecting the lasso had caught the top panel's guides. The raw lasso held only the two marks.
