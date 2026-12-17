---
type: "[[task]]"
id: TASK-0074
title: "Panel edge choices become a set: the template and any number of layers"
status: backlog
phase:
owner: unassigned
created: 2026-12-16
updated: 2026-12-17
source: ["Edwin, 2026-12-16: \"Create the following features: We need to be able to select the layers (including the template layer) used for the panels. This also means that we need to be able to ignore the template layer as well. We need to be able to specify the thickness of the lines (this needs to be standardised across the plugins).\""]
parent: "[[FEAT-0009-Panel-Edges-From-Several-Layers]]"
effort: "M"
due: ""
depends: ["[[TASK-0078-Marks-And-Panel-Edges-Skip-Tagged-Guides]]"]
blocks: ["[[TASK-0075-Panel-Read-From-The-Ticked-Layers-In-Layer-Order]]", "[[TASK-0076-Panel-Edges-Page-With-Ticks]]"]
related: ["[[TASK-0043-Stop-At-Chooses-A-Layer]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Panel edge choices become a set: the template and any number of layers

Today "Panel edges" holds one value (`StopAt` in `src/plan.ts`). After this task it holds a set: whether the template is ticked, and which layers are ticked. This task changes only the pure code and its tests; the screen and the device calls follow in TASK-0075 and TASK-0076.

## Definition of Done
- [ ] A new type replaces `StopAt`, for example `PanelEdges = {template: boolean; layers: {name: string; layerId: number}[]}`. Nothing ticked means "None".
- [ ] The list of choices (today `stopAtChoices`) gives the page's layers top first, leaving out the guides layer and any layer named "Guides", then "Background Layer". Unit test.
- [ ] A toggle function turns one choice on or off and keeps the layers in Layers-panel order. Unit test.
- [ ] The starting choice is "Background Layer" plus Main Layer (by name, else layer id 0), else "Background Layer" alone. Unit test for each case.
- [ ] The remembered choice keeps the template tick and the layer names this page has. When that leaves nothing ticked although something was ticked before, the starting choice is used. Unit tests.
- [ ] The row summary gives "None", "Background Layer", "Background Layer, Main Layer", "Main Layer, Sketch", and "Background Layer + 2 layers" when the full text is longer than a cut-off constant. Unit tests.
- [ ] `pageStrokeKind` takes the set of ticked layer ids in place of one id. Its existing cases still pass, and one new test shows a line on a second ticked layer counts while a line on an unticked layer is skipped.
- [ ] `panelSentence` names the sources: "from the template and Main Layer, Sketch", "from Main Layer, Sketch", "from the template". Unit tests.
- [ ] `ROW_DESCRIPTIONS.stopAt` is reworded for ticks and stays within `ROW_DESCRIPTION_MAX` (85). Suggested: "The guides stay in one panel. Tick the layers and template that make its edges." (79 characters).
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Steps
- [ ] Replace `StopAt`, `sameStopAt`, `defaultStopAt` and `resolveStopAt`, and update their tests in `__tests__/plan.test.ts`.
- [ ] Add the toggle and the summary functions.
- [ ] Change `pageStrokeKind` and `panelSentence`.

## Notes
- The template's line is labelled "Background Layer" (Edwin, 2026-12-16). The value behind it is still the template picture; the summary uses the label, the report sentence keeps "the template".
- Keep the type small: the template tick is a boolean, not a fake layer with id -1. `pickableLayers` already drops the background layer, and `modifyLayers` fails when id -1 is in a list (RISK-0003).
- Built after [[TASK-0078-Marks-And-Panel-Edges-Skip-Tagged-Guides]] (FEAT-0010), which adds a tag check to `pageStrokeKind`. This task changes the function's layer argument to a set and keeps that check.
