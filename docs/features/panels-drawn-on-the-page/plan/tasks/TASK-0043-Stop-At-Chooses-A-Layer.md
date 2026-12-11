---
type: "[[task]]"
id: TASK-0043
title: "Stop at chooses where panel lines come from: the template, or one layer"
status: done
phase:
owner: user:edwin
created: 2026-12-11
updated: 2026-12-11
source: ["Edwin, 2026-12-11: \"I don't understand the Stop at option now anymore, why did you change this? I think we really want to set the layer here ... also remove the extra stop at text ...\"", "Edwin, 2026-12-11, earlier: \"I created the marks in the wrong layer, normally I would not do that on the same layer I augment the panel lines.\""]
parent: "[[FEAT-0006-Panels-Drawn-On-The-Page]]"
effort: "M"
due: ""
depends: ["[[TASK-0040-Panel-Edges-From-The-Page]]"]
blocks: []
related: ["[[TASK-0041-Run-Drawn-Panels-On-Device]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0007-Drawn-Panels-On-Device]]"]
---

# Stop at chooses where panel lines come from: the template, or one layer

## Definition of Done
- [x] The "Stop at" row shows "Template", one choice per layer the page has (named as in the Layers panel, leaving out the layer the guides go on and any layer named "Guides"), and "Don't stop". Evidence: `stopAtChoices` in `src/plan.ts`, unit tests (`__tests__/plan.test.ts`, "Stop at choices").
- [x] "Template" reads the template box only and no page strokes. A layer choice adds that layer's dark straight lines to the template's ink and lets that layer's white strokes clear it; strokes of other layers add and clear nothing. Evidence: `elementOnLayer` filter in `readPageStrokes`, unit tests; on a template page `prepareTemplateRegion` reads no strokes at all.
- [x] The default when the screen opens is "Main Layer" if the page has it, else the layer with id 0, else "Template". The last choice is remembered by layer name and falls back to the default when that name is not on the page. Evidence: `defaultStopAt`, `resolveStopAt`, unit tests.
- [x] "All lines" and the obstacle cutting from strokes are gone; "Don't stop" is unchanged. `applyPageStrokes` no longer returns `dark`, `RegionTarget` has no `blocked`, App passes null to `cutCurves` and `cutGuides` (their `blocked` parameters stay).
- [x] The row has no description text under it; the other rows keep theirs (`rowDescription('stopAt')` is empty; `ROW_DESCRIPTIONS` has no `stopAt`).
- [x] The report says "from the template and <layer name>" when that layer gave lines or white covers (`panelSentence`).
- [x] README and TST-0007 describe the new choices.
- [x] `npm test` (8 suites, 264 tests, all pass), `npx tsc --noEmit` and eslint pass; 1.0.4 is built and installed.
- [x] The row is named "Panel edges" and shows the current choice with a ›. Tapping it opens a "Panel edges" sub-page (‹ back, ticked choice, same components as the "Layer" sub-page) listing the layers top first, then "Template only", then "None". The description is back under the row (`ROW_DESCRIPTIONS.stopAt`). Evidence: `stopAtChoices` order and labels in `__tests__/plan.test.ts` ("Panel edges choices"); `subPage === 'edges'` in `App.tsx`. Built as 1.0.5 (md5 807a159f998b238db81338cef43c56f1, matches /sdcard/MyStyle/PerspectiveGuides.snplg; npm test 264 passed, tsc and eslint clean).
- [x] Edwin sees the row on the device and the guides stop at Main Layer lines only. Evidence (Edwin, 2026-12-11, build 1.0.5, screenshot over USB): the "Panel edges" page lists Sketch above Main Layer as his Layers panel does, a straight line on Sketch did not stop the guides ("the order is correct, sketch lines are ignored"), and Main Layer dividers and white paint shaped the panels. See [[TST-0007-Drawn-Panels-On-Device]] Evidence.

## Steps
- [x] Pure choice functions and the layer filter, with tests.
- [x] Wire the row in App.tsx and the layer filter in supernote.ts.
- [x] Remove "All lines", the row description, and the dead obstacle code.
- [x] README, TST-0007, FEAT-0006 notes.
- [x] Build 1.0.4 and install. Evidence: built as 1.0.4 (commit 315fbc3); /sdcard/MyStyle/PerspectiveGuides.snplg md5 7db517c8b8965994d89da82fa107b8b8 matches the local build (checked 2026-12-11).

## Notes
Device check done (2026-12-11, build 1.0.5): the layer order matches Edwin's Layers panel, so `layersTopFirst` stays as it is.

Change 2026-12-11 (build 1.0.5), after Edwin: "Add text again under the Stop at option. And make sure the layers are defined in the right order, also having a layer selection tool here makes most sense? (I am not sure about the term Stop at ...)". The row is renamed "Panel edges", works like the "Layer" row, and lists layers top first, then "Template only", then "None" ("Don't stop" is now "None"). The first, fourth and fifth boxes above describe 1.0.4 ("Stop at", "Template", "Don't stop", no description) and are superseded by this change. Layer order is not confirmed: `layersTopFirst` keeps the order `getLayers` returns (TASK-0032 saw "Guides" before "Main Layer", like the panel, on one note only). Edwin should compare the sub-page with his Layers panel; Sketch should be listed above Main Layer if it is above it in the panel. If upside down, reverse `layersTopFirst`.

Edwin adds panel lines (straight lines) and white-pen cover-ups on the Main Layer over a comic template, and draws marks on other layers. So "Stop at" is now the choice of which layer the panel lines are read from. On the device the Main Layer's elements had layerNum 0; `getLayers` gives {name, layerId}; the order of that list is not certain.

Handoff 2026-12-11: 1.0.4 (md5 7db517c8b8965994d89da82fa107b8b8) is in MyStyle; 264 unit tests pass. Left: Edwin installs it and checks that the Stop at row shows Template, his layers and Don't stop, starts on Main Layer, and that lines on another layer do not stop the guides (TST-0007). A page with many layers may wrap the row onto two lines; not seen yet.

Handoff 2026-12-11 (build 1.0.5, md5 807a159f998b238db81338cef43c56f1, in MyStyle; commit ff16c40; 264 tests pass). Waiting for Edwin to install 1.0.5 and check: the "Panel edges" sub-page lists Sketch above Main Layer if his Layers panel does (if upside down, reverse `layersTopFirst`); lines on Sketch do not stop guides; Main Layer straight lines and white paint shape the panel; the horizon runs the full panel width through the "+" marks. Then fill TST-0007's Evidence and close TASK-0043, TASK-0041 and TASK-0040 together. Edwin on the setting's name, in his words: "I am not sure about the term Stop at, what does this mean in this case".

First look at 1.0.5 (2026-12-11, screenshot over USB of Edwin's test page after redrawing): in the left half of the split middle box the guides stay inside the half and the horizon runs the full width of the half through the "+" mark. In the joined bottom panel the guides cross the painted-out line, stay inside the panel, and the horizon runs edge to edge through both "+" marks (it slopes because the two marks are at different heights). The top box still fills the whole page because of Edwin's white test cut through its bottom line, as expected. Not yet confirmed: the order of the layers on the "Panel edges" page against Edwin's Layers panel, and that a line on Sketch does not stop the guides.
