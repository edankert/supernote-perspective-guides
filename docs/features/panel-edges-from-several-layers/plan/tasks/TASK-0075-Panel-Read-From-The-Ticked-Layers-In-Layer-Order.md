---
type: "[[task]]"
id: TASK-0075
title: "The panel is read from the ticked layers in stacking order, and the template only when ticked"
status: backlog
phase:
owner: unassigned
created: 2026-12-16
updated: 2026-12-17
source: ["Edwin, 2026-12-16: \"Create the following features: We need to be able to select the layers (including the template layer) used for the panels. This also means that we need to be able to ignore the template layer as well. We need to be able to specify the thickness of the lines (this needs to be standardised across the plugins).\""]
parent: "[[FEAT-0009-Panel-Edges-From-Several-Layers]]"
effort: "M"
due: ""
depends: ["[[TASK-0074-Panel-Edge-Choices-Become-A-Set]]", "[[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]]"]
blocks: ["[[TASK-0077-Run-Panel-Edges-From-Several-Layers-On-Device]]"]
related: ["[[TASK-0040-Panel-Edges-From-The-Page]]", "[[TASK-0044-One-Page-Read-Per-Draw]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0013-Draws-Against-An-In-Memory-Note]]", "[[TST-0014-Template-Tests-On-A-Built-Template-Picture]]"]
---

# The panel is read from the ticked layers in stacking order, and the template only when ticked

When the template is unticked, a draw no longer reads the template picture, so it skips the "Reading the template" step. When several layers are ticked, their lines all make walls, applied from the bottom layer to the top.

## Definition of Done
- [ ] With the template unticked, `prepareTemplateRegion` does not call `readTemplateInkMap` and starts from an empty grid the size of the page (same cell size as the template grid). The progress bar has no template step. Unit test on the grid start; the progress share already handles a draw without the template (`drawShare`'s `withTemplate`).
- [ ] With nothing ticked the draw behaves as "None" today: nothing is read and the guides cover the page.
- [ ] `readPageStrokes` keeps the elements of every ticked layer from the one `getElements` call. No extra device call is added. The list is still handed back for removing old guides (TASK-0044).
- [ ] `applyPageStrokes` applies the strokes layer by layer, from the bottom of the Layers panel to the top, and by `numInPage` within a layer. White clears walls from the template, its own layer and lower layers. Unit tests in `__tests__/pixels.test.ts`: white on an upper layer clears a lower layer's line; white on a lower layer does not clear an upper layer's line; one layer ticked gives the same walls as before (the comic-page test still passes unchanged).
- [ ] A panel built from drawn lines alone, with no template, is found when the lines close a box, and the guides cover the page when they do not (`touchesAllEdges`). Unit test.
- [ ] The pass from [[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]] that fills ink enclosing nothing into the panel still runs straight after the flood fill, on the walls from every ticked source. Its tests still pass unchanged.
- [ ] Edwin's rule of 2026-12-17 (TASK-0092, "Which ink can stop the guides") holds with several layers. Computer tests in `__tests__/device-checks/draw.test.tsx`: a closed square on a ticked second layer keeps the guides out; the same square on an unticked layer does not; an X on a ticked second layer does not stop the guides.
- [ ] `__tests__/device-checks/template.test.tsx` (TST-0014): the test "TST-0005.12 (step 46)", which picks "None", is rewritten to untick everything and still expects no template read and guides across the page. A new test: with "Background Layer" unticked and a box of straight lines on Main Layer, the screen never shows "Reading the template…" and the guides fill the box.
- [ ] The device log (`PGTIME`) names the ticked sources and the stroke count per layer.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Steps
- [ ] Pass the set into `prepareTemplateRegion` and branch on `template`.
- [ ] Give each `PageStroke` its layer's position in the stack, and sort by it, then by `numInPage`.
- [ ] Tests, then the log line.

## Notes
- Depends on [[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]], which adds a step to the same function, `prepareTemplateRegion`. Build on top of it.
- Layer order comes from `layersTopFirst`, which keeps `getLayers`' order; Edwin confirmed on 2026-12-11 that it matches his Layers panel (TASK-0043). Bottom to top is that list reversed.
- Whether `numInPage` counts across the whole page or per layer does not matter after this change, because the sort is by layer first.
