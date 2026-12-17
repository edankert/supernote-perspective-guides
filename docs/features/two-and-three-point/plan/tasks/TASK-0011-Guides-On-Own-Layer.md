---
type: "[[task]]"
id: TASK-0011
title: "Draw the guides on a layer of their own, as fast as the device allows"
status: done
phase:
owner: user:edwin
created: 2026-12-09
updated: "2026-12-17"
source: ["Edwin, 2026-12-09: \"Mark it as done, I have reviewed. Next steps\""]
parent: "[[FEAT-0002-Two-And-Three-Point]]"
effort: "M"
due: ""
depends: ["[[TASK-0007-Device-Probe-Shapes-And-Layers]]", "[[TASK-0010-Draw-Guides-Lasso-Button]]"]
blocks: []
related: ["[[RISK-0002-Line-Insert-Speed]]", "[[RISK-0003-New-SDK-Calls]]"]
tests: ["[[TST-0003-Guides-From-Marks-On-Device]]"]
---

# Draw the guides on a layer of their own, as fast as the device allows

## Definition of Done
- [x] Guides go onto a layer named "Guides", created if the page has none. The user can hide it or delete it in the device's layer panel, which removes every guide at once. Evidence: `drawSegments` in `src/supernote.ts` uses `chooseGuidesLayer` (`plan.test.ts`, 3 tests) and `insertLayer`. Hiding and deleting in the layer panel waits on TASK-0012 / TST-0003. Settled by [[TST-0003-Guides-From-Marks-On-Device]] steps 3, 6, 7 and 8. Run result: TST-0003 steps 3, 6 and 7 passed on the tablet (Edwin's report; the agent did not see them one by one) and step 8 passed (after deleting "Guides", page 6 showed no guides, and the X and the three bottom marks stayed). Run on 1.2.0 on 2026-12-17 (release test REL-0003, ledger WORKING-supernote.json), checked by the agent from tablet screenshots and the device log over USB while Edwin did the steps.
- [x] Guides are inserted in one `insertElements` batch: the probe measured 4.2 s for 48 lines against 17.1 s one at a time ([[TASK-0007-Device-Probe-Shapes-And-Layers]]). The report shows the line count and the total time. Evidence: one `insertElements` call; the report shows lines drawn and total time. The timing on the device waits on TASK-0012 / TST-0003. Settled by [[TST-0003-Guides-From-Marks-On-Device]], "Timings": one "PGTIME draw: insertElements" line per draw, read over USB. Replaced: the screen closes after a clean draw, so the line count and time are read from the device log instead of a report on screen, and that part counts as met (Edwin, cockpit card 603779057bf7, 2026-12-17: "Mark them replaced".) The batch and its time are still checked in the run. Run result: the draw timed from the log at step 2, and later draws wrote one "PGTIME draw: insertElements" line each (for example the draws at 15:12:21 and 15:12:58 in step 19). The batch is met.
- [x] Drawing again on a page whose "Guides" layer already holds lines first clears that layer with `clearLayerElements`, so old guides never pile up under new ones. Evidence: when the layer exists, `clearLayerElements` runs before the insert. Not yet run on the device. Settled by [[TST-0003-Guides-From-Marks-On-Device]] step 10 (old guides replaced) and [[TST-0005-Redesigned-Guides-Screen-On-Device]] step 31 (the fan clears the "Guides" layer). Replaced: the guides screen now removes only the plugin's own guides in the area drawn (the next box), and only the fan screen clears the whole layer; that counts as met for this box (Edwin, cockpit card 603779057bf7, 2026-12-17: "Mark them replaced".) The two steps above still check it in the run. Run result: step 10 passed its first part (the old guides were gone after drawing again). The second half of step 10 failed, but for ISS-0007 (guides stop at the X's crossbar), not for the replacing. The step 19 redraw removed 57 lines and drew 57.
- [x] Drawing in one panel leaves the guides in other panels alone. Only guides on the "Guides" layer that lie inside the panels being drawn are removed first (`PluginFileAPI.getElements` and `deleteElements`); a draw over the whole page still clears the whole layer. Found in review on 2026-12-09: clearing the whole layer on every draw would wipe frame A's guides when Edwin draws frame B, which breaks the FEAT-0002 decision that each frame is lassoed with its own marks. Evidence: `elementsInsideRects` in `src/plan.ts` (5 tests in `plan.test.ts`) picks the Guides-layer lines whose end points lie inside the drawn panels, 5 px tolerance; `drawSegments` takes `panels` (null for the page or the fan, which still uses `clearLayerElements`). If `getElements` or `deleteElements` fails, the draw goes ahead and the report says "Could not remove the old guides in this panel."; the report also counts old guides removed. Neither call has run on the device: that waits on TASK-0012 / TST-0003, step 8 (two frames). Settled by [[TST-0003-Guides-From-Marks-On-Device]] steps 12 and 13. Run result: the panel-only removal is covered by the computer tests TST-0003.12 and TST-0003.13 in [[TST-0013-Draws-Against-An-In-Memory-Note]], run in CI (FEAT-0011 round 2, green); on the tablet, step 19's second draw (15:12:58) removed 57 lines and left the handwritten word.
- [x] The toolbar "Perspective" fan uses the same path: one batch, onto the "Guides" layer. Edwin, 2026-12-09, after being told this: "In that case, can you start building the rest please?" Evidence: `draw` in `App.tsx` calls the same `drawSegments`.
- [x] `npm test` and `npx tsc --noEmit` pass, and the rebuilt package is on the device. Evidence: `npm test` 82 passed, tsc and eslint clean, v0.0.11 on the device (md5 9975d19c59a747ac08d1d902e57d4b17).

- [x] The plugin saves the open note with `PluginNoteAPI.saveCurrentNote()` before it changes the file, and reloads it with `PluginCommAPI.reloadFile()` afterwards, so the user's unsaved strokes are never lost or hidden. Evidence: `drawSegments` calls `saveCurrentNote()` before any `PluginFileAPI` call and stops with "Could not save the note first, so nothing was drawn." if it fails; it calls `reloadFile()` after the insert, and a failed reload only adds a sentence to the report note. A file that is not a `.note` (`isNoteFile` in `src/plan.ts`, 2 tests) takes the `insertPageElements` path with no save, layer or clearing, and the note says "PDF: guides go on the current layer; undo removes them." The stale-page check on the device waits on TASK-0012 / TST-0003. The SDK says to save first: "If APIs like replaceElements/insertElements/modifyElements operate on the currently opened file, call this API first to avoid data inconsistencies." Settled by [[TST-0003-Guides-From-Marks-On-Device]] step 19. Run result: step 19 passed on 1.2.0 (the box and the handwritten "THIS IS A BOX" lassoed together; the word stayed). Step 15 passed on a PDF: the screen said "Guides go on the current layer of this document." and the guides stayed after the PDF was closed and reopened (draw at 15:06).
- [x] Each element sent to `insertElements` is the `result` of `createElement`, not the whole response. Evidence: `makeElements` in `src/supernote.ts` uses `created.result` and throws "createElement failed" when `success` is false or there is no result. Both paths use it. That the insert now succeeds on the device waits on TST-0003.

## Notes
Undo removes one line per tap, and 48 lines take about 17 seconds ([[TST-0002-Fan-Draws-On-Device]]). A layer of its own is what makes a set of guides removable in one step. The exact calls depend on the probe; do not build this before it reports.

How to do it, from the device probe ([[TASK-0007-Device-Probe-Shapes-And-Layers]], 2026-12-09):
- Find the layer with `PluginFileAPI.getLayers(file, page)`. If none is named "Guides", add one with `insertLayer(file, page, {layerId: highest id + 1, name, isCurrentLayer: false, isVisible: true})` (about 170 ms).
- Build each line with `PluginCommAPI.createElement(700)`, then set `pageNum`, `layerNum` (the guides layer's id) and `geometry` (the same straight-line object `insertGeometry` takes). Send them all with one `PluginFileAPI.insertElements(file, page, elements)`: 48 lines took 4.2 s, against 17.1 s one at a time. The lines show at once.
- Redrawing: `clearLayerElements(file, page, layerId)` removes every line on the layer in about 150 ms and leaves the user's layers alone.
- If the layer must become current, call `modifyLayers` without the background layer (id -1), or it fails with error 107. Drawing with `insertElements` does not need the layer to be current.
- Watch for [[RISK-0003-New-SDK-Calls]]: plugin-made layers once vanished from a note that was open, for an unknown reason.

## Defects found on the device (Edwin, 2026-12-10, version 0.0.10)
- Drawing failed with "insertElements.elements[0].type is required". Cause: `drawSegments` used the whole `createElement` response as the element. The response is `{success, result: Element}`; the probe used `.result`.
- Edwin: "when exiting the screen a previously removed line was there and the cross was gone, it came back when I created a new line". Cause: the plugin changed the note file (it added the "Guides" layer) without saving the open note first. The page was then redrawn from the file, which still had a line Edwin had erased and did not yet have his new X. Drawing a new stroke redrew the page from the app's memory. This is also the likely cause of the vanished Sketchbook layers ([[RISK-0003-New-SDK-Calls]]): the app later saved its memory over the file and dropped the plugin's layer.

## Outcome
Guides now go onto a layer named "Guides" in one `insertElements` batch, after clearing the layer if it exists. The report names the layer and its id, so a vanished layer (RISK-0003) is easy to notice. The layer is not made current. Drawing in a panel removes only the guides inside that panel. Timings, the layer panel behaviour and the two-frame check wait on TASK-0012 / TST-0003.
