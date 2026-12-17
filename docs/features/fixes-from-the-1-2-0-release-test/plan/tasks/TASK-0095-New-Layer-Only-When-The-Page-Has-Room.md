---
type: "[[task]]"
id: TASK-0095
title: "No \"+ New layer\" on a page that has no room for one, a new layer takes the lowest free id, and the fan screen lets you pick a layer on such a page"
status: backlog
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17, release test of 1.2.0, TST-0005 step 28: \"this needs to be highlighted as an issue and we should not allow to create more than allowed\"", "Edwin, 2026-12-17, cockpit card 99d4db789a1d, on the fan screen on a full page: \"It needs to open the page and allow to select a layer, default to current layer.\""]
parent: "[[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]"
effort: "M"
due: ""
depends: ["[[TASK-0094-Fan-Screen-Closes-After-A-Good-Draw]]"]
blocks: ["[[TASK-0079-Line-Width-Lists-Every-Pen-Size]]"]
related: ["[[ISS-0009-New-Layer-Offered-When-The-Page-Has-No-Room]]", "[[FEAT-0004-Guides-Screen-Redesign]]", "[[TASK-0030-Choose-Or-Name-The-Layer]]", "[[RISK-0003-New-SDK-Calls]]", "[[RISK-0005-Drawing-On-A-Users-Layer]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0012-Screen-Tests-With-The-SDK-Mocked]]", "[[TST-0013-Draws-Against-An-In-Memory-Note]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
---

# No "+ New layer" on a page that has no room for one, a new layer takes the lowest free id, and the fan screen lets you pick a layer on such a page

Fixes [[ISS-0009-New-Layer-Offered-When-The-Page-Has-No-Room]]. A note page holds at most five layers: Background Layer (id −1), Main Layer (id 0) and three more (ids 1 to 3), as `../supernote-plugins-common/docs/reference/REF-0002-Layers.md` records. On a full page the Layer page still offers "+ New layer", and the draw then fails with the SDK's text "insertLayer failed: insertLayer.layer.layerId must be <= 3 (code 107)". After this task the plugin never asks for a layer the page has no room for, and a new layer takes the lowest free id. On a full page with no "Guides" layer, the fan screen shows a "Layer" row, starting on the layer the user is drawing on, so the fan can still be drawn.

## The fix
Follow Figure Guides, which already does this (`../supernote-figure-guides/src/plan.ts`, `freeLayerId`, `canMakeLayer`, `defaultLayerChoice` and `resolveLayerChoice`, around lines 2569 to 2630). In `src/plan.ts`:
1. Add `freeLayerId(layers)`: the lowest of 1, 2 and 3 that no layer uses, or null. Add `canMakeLayer(layers)`.
2. `resolveLayerChoice`: a really new name gets `freeLayerId`, or null when none is free. Today it gets the highest id plus one (line 73).
3. `chooseGuidesLayer`: the same rule (line 176). It is used by `readPageStrokes` in `src/supernote.ts`.
4. `defaultLayerChoice`: on a full page without a "Guides" layer, start on the current layer, the one the user is drawing on (`isCurrentLayer` from `getLayers`, already in the `Layer` type). When no listed layer is current, or the current one is the Background Layer, start on the top layer, as Figure Guides does. Today it starts on a new "Guides" layer that cannot be made.

In `App.tsx`:
5. The Layer page: when `canMakeLayer` is false, "+ New layer" is greyed out and cannot be chosen, and a sentence under it says, for example, "This page already has five layers, the most a page can hold. Delete a layer in the Layers panel to make a new one."
6. The fan screen, on a full page with no "Guides" layer (Edwin's answer of 2026-12-17, [[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]], open question 2):
   - It shows a "Layer" row as its last row, as the guides screen does. The row starts on the current layer (item 4) and shows its name.
   - A tap on the row opens the same "Layer" page as the guides screen: ‹ only, the page's layers top first with a tick on the chosen one, and "+ New layer" greyed out with the sentence of item 5. A tap on a layer picks it and goes back.
   - "Draw fan" stays available and draws the fan on the chosen layer.
   - "Old guides: Replace" on that layer removes only the plugin's own guides on it, over the whole page: the guides screen's rule (`guideElementsToRemove`, with the page as the one panel). It never empties the layer with `clearLayerElements`, which today's fan does on its own "Guides" layer. Emptying a user's layer would delete their drawing ([[RISK-0005-Drawing-On-A-Users-Layer]]). In code: the fan's `draw` passes `layer` and `[pageRect(page.size)]` as `panels` to `drawSegments` when it draws on a layer the user picked.
   - On every other page the fan screen is as in 1.2.0: no "Layer" row, and the fan goes on "Guides", made when the page has none. Whether the row should show on every page is open question 3 on FEAT-0013; this task builds the recommended answer, only on a full page.
   - In code: `fanRows` takes a new flag for the Layer row, and the Layer sub-page in `App.tsx` is reachable from the fan screen (today `onLayerPage` needs `mode === 'guides'`).

In `src/supernote.ts`:
7. `drawSegments`: when `insertLayer` fails anyway, throw a plain sentence, for example "Could not make the layer "<name>". Nothing was drawn." Write the SDK's message to the device log, not to the screen.

Assumptions:
- The issue offers two readings for the Layer page, "lists only the existing layers" or "+ New layer greyed out with a plain sentence". This task builds the second, because it tells the user why.
- Edwin asked for the current layer as the fan screen's starting layer. The guides screen gets the same start on a full page (item 4), so both screens behave alike. Figure Guides starts on the top layer; the current layer is the more direct reading of Edwin's answer.

## Definition of Done
- [ ] `__tests__/plan.test.ts`: `freeLayerId` gives 1 on a page with only Main Layer, 2 on a page with ids 1 and 3, and null on a page with ids 1, 2 and 3. `resolveLayerChoice` for a new name gives id 2 on a page with ids 1 and 3 (today it gives 4), and null on a full page. `chooseGuidesLayer` follows the same rule; its test at line 23 changes. `defaultLayerChoice` on a full page without "Guides" gives the top layer.
- [ ] `__tests__/plan.test.ts`: `defaultLayerChoice` on a full page without "Guides" gives the layer marked `isCurrentLayer`, and the top layer when none is marked or the background is. `fanRows` gives the Layer row last only when its flag is set.
- [ ] `__tests__/device-checks/screen.test.tsx`: on a full page, the Layer page shows "+ New layer" greyed out with the sentence, and tapping it changes nothing. On a full page with no "Guides" layer, the fan screen shows a "Layer" row with the current layer's name; tapping it opens the Layer page with only ‹ (`hasButton('Close')` false), and tapping a layer goes back with that name on the row. On a page with room, the fan screen has no "Layer" row.
- [ ] `__tests__/device-checks/draw.test.tsx`: on a full page whose current layer is "Sketch", "Draw fan" puts the fan on "Sketch", makes no layer, and with "Old guides: Replace" removes only the plugin's guides on "Sketch". A user line on "Sketch" in another pen survives. `clearLayerElements` is not called.
- [ ] `__tests__/device-checks/draw.test.tsx`: the test "TST-0005.28 (step 62, computer part)" now expects the plain sentence when `insertLayer` fails, and no "code 107" on the screen. A new test: on a page with ids 1 and 3, a new layer is made with id 2 and the guides carry layer number 2.
- [ ] [[TST-0005-Redesigned-Guides-Screen-On-Device]]: step 28 and its Expect line are rewritten to: add layers until the Layers panel allows no more, lasso the X, tap the "Layer" row; expect "+ New layer" greyed out with the sentence, and Draw still draws on the chosen existing layer. A new step after it, on the same full page: tap the "Perspective" toolbar button; expect a "Layer" row on the current layer, and "Draw fan" draws the fan there without removing the user's lines. The computer-test rows name the changed and new tests.
- [ ] `npm test`, `npx tsc --noEmit` and eslint pass.

## Acceptance checks reopened
- [[TST-0005-Redesigned-Guides-Screen-On-Device]] step 28 and the new fan step (hand steps): run in [[TASK-0096-Run-The-Fixes-On-The-Tablet]] as written above.
- [[TST-0005-Redesigned-Guides-Screen-On-Device]] steps 22 to 27 (computer tests): the Layer page on a page with room for a new layer must behave as before.

## Notes
- Depends on [[TASK-0094-Fan-Screen-Closes-After-A-Good-Draw]] because both change the fan screen's `draw` in `App.tsx` and the fan tests in `draw.test.tsx`.
- Comes before [[TASK-0079-Line-Width-Lists-Every-Pen-Size]], which adds a "Line width" row and sub-page to the same fan screen and changes `fanRows` and its tests.
- Whether the Supernote leaves a gap in layer ids (for example 1 and 3 after deleting layer 2) is not known. `freeLayerId` handles a gap either way; [[TASK-0096-Run-The-Fixes-On-The-Tablet]] looks at it on the tablet.
- The same fault in Tone Fill is `supernote-tone-fill` ISS-0003, fixed in that repo. Figure Guides and Layer Tools still show the SDK's text when `insertLayer` fails anyway (`supernote-figure-guides` ISS-0005, `supernote-layer-tools` ISS-0002).
