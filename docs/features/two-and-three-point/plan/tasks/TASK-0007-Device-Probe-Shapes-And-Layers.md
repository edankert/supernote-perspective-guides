---
type: "[[task]]"
id: TASK-0007
title: "Find out on the device how shapes, layers and batch inserts behave"
status: backlog
phase:
owner: user:edwin
created: 2026-12-09
updated: 2026-12-09
source: ["Edwin, 2026-12-09: \"Mark it as done, I have reviewed. Next steps\""]
parent: "[[FEAT-0002-Two-And-Three-Point]]"
effort: "S"
due: ""
depends: []
blocks: ["[[TASK-0010-Draw-Guides-Lasso-Button]]", "[[TASK-0011-Guides-On-Own-Layer]]"]
related: ["[[TASK-0006-Vanishing-Points-From-Marks]]", "[[RISK-0003-New-SDK-Calls]]"]
tests: []
---

# Find out on the device how shapes, layers and batch inserts behave

## Definition of Done
Each question below has an answer recorded in this note's Notes, with the raw JSON or numbers Edwin's device showed:
- [ ] What "Inspect shapes" shows for a circle, an ellipse, a rectangle and a polygon drawn with the shape tool. In particular: is a rectangle a `GEO_polygon`, and in what order are its corners?
- [ ] Whether a second lasso-toolbar button (a new id, for example 300) shows beside "Inspect shapes".
- [ ] What `getLayers` returns on a note page and on a document page, and whether `insertLayer` adds a layer the user can see, hide and delete in the device's layer panel.
- [ ] How to get lines onto that new layer: does `insertGeometry` always use the current layer, and can `modifyLayers` make the new layer current?
- [ ] How long `insertElements` takes for 24 and 48 straight lines, compared with 7.2 s and 17.1 s for `insertGeometry` ([[TST-0002-Fan-Draws-On-Device]]). Does the new content show without reopening the page, or does it need `PluginNoteAPI` to save or reload? What does one undo remove?
- [ ] Whether `clearLayerElements` removes every guide on a layer in one call.

## Steps
- [ ] Build a throwaway probe version of the plugin with a "Probe" button that runs the layer and `insertElements` calls and shows their raw responses and timings. Keep the probe code off `main`, or remove it in the same task.
- [ ] Edwin runs it on the Supernote; record the answers.
- [ ] Update [[RISK-0003-New-SDK-Calls]] with what was learned, and close it if every call behaves as documented.

## Notes
This needs Edwin and the device, so it can run while [[TASK-0006-Vanishing-Points-From-Marks]] and [[TASK-0008-Clip-And-Spread-Lines]] are built. The SDK calls and their declared signatures are in `node_modules/sn-plugin-lib/lib/typescript/src/sdk/PluginFileAPI.d.ts` (`insertElements`, `getLayers`, `insertLayer`, `modifyLayers`, `deleteLayers`, `clearLayerElements`). None of them has been called on a device yet.
