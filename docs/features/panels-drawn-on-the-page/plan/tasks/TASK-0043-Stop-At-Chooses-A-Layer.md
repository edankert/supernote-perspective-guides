---
type: "[[task]]"
id: TASK-0043
title: "Stop at chooses where panel lines come from: the template, or one layer"
status: doing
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
- [ ] Edwin sees the row on the device and the guides stop at Main Layer lines only.

## Steps
- [x] Pure choice functions and the layer filter, with tests.
- [x] Wire the row in App.tsx and the layer filter in supernote.ts.
- [x] Remove "All lines", the row description, and the dead obstacle code.
- [x] README, TST-0007, FEAT-0006 notes.
- [x] Build 1.0.4 and install. Evidence: built as 1.0.4 (commit 315fbc3); /sdcard/MyStyle/PerspectiveGuides.snplg md5 7db517c8b8965994d89da82fa107b8b8 matches the local build (checked 2026-12-11).

## Notes
Edwin adds panel lines (straight lines) and white-pen cover-ups on the Main Layer over a comic template, and draws marks on other layers. So "Stop at" is now the choice of which layer the panel lines are read from. On the device the Main Layer's elements had layerNum 0; `getLayers` gives {name, layerId}; the order of that list is not certain.

Handoff 2026-12-11: 1.0.4 (md5 7db517c8b8965994d89da82fa107b8b8) is in MyStyle; 264 unit tests pass. Left: Edwin installs it and checks that the Stop at row shows Template, his layers and Don't stop, starts on Main Layer, and that lines on another layer do not stop the guides (TST-0007). A page with many layers may wrap the row onto two lines; not seen yet.
