---
type: "[[task]]"
id: TASK-0095
title: "No \"+ New layer\" on a page that has no room for one, and a new layer takes the lowest free id"
status: backlog
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17, release test of 1.2.0, TST-0005 step 28: \"this needs to be highlighted as an issue and we should not allow to create more than allowed\""]
parent: "[[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]"
effort: "M"
due: ""
depends: ["[[TASK-0094-Fan-Screen-Closes-After-A-Good-Draw]]"]
blocks: []
related: ["[[ISS-0009-New-Layer-Offered-When-The-Page-Has-No-Room]]", "[[FEAT-0004-Guides-Screen-Redesign]]", "[[TASK-0030-Choose-Or-Name-The-Layer]]", "[[RISK-0003-New-SDK-Calls]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0012-Screen-Tests-With-The-SDK-Mocked]]", "[[TST-0013-Draws-Against-An-In-Memory-Note]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
---

# No "+ New layer" on a page that has no room for one, and a new layer takes the lowest free id

Fixes [[ISS-0009-New-Layer-Offered-When-The-Page-Has-No-Room]]. A note page holds at most five layers: Background Layer (id −1), Main Layer (id 0) and three more (ids 1 to 3), as `../supernote-plugins-common/docs/reference/REF-0002-Layers.md` records. On a full page the Layer page still offers "+ New layer", and the draw then fails with the SDK's text "insertLayer failed: insertLayer.layer.layerId must be <= 3 (code 107)". After this task the plugin never asks for a layer the page has no room for, and a new layer takes the lowest free id.

## The fix
Follow Figure Guides, which already does this (`../supernote-figure-guides/src/plan.ts`, `freeLayerId`, `canMakeLayer`, `defaultLayerChoice` and `resolveLayerChoice`, around lines 2569 to 2630). In `src/plan.ts`:
1. Add `freeLayerId(layers)`: the lowest of 1, 2 and 3 that no layer uses, or null. Add `canMakeLayer(layers)`.
2. `resolveLayerChoice`: a really new name gets `freeLayerId`, or null when none is free. Today it gets the highest id plus one (line 73).
3. `chooseGuidesLayer`: the same rule (line 176). It is used by `readPageStrokes` in `src/supernote.ts`.
4. `defaultLayerChoice`: on a full page without a "Guides" layer, start on the top layer, as Figure Guides does, instead of a new "Guides" layer that cannot be made.

In `App.tsx`:
5. The Layer page: when `canMakeLayer` is false, "+ New layer" is greyed out and cannot be chosen, and a sentence under it says, for example, "This page already has five layers, the most a page can hold. Delete a layer in the Layers panel to make a new one."
6. The fan screen draws on "Guides" and makes that layer when the page has none. On a full page with no "Guides" layer, "Draw fan" is greyed out and a sentence says the page has no room for the "Guides" layer. This is the assumption on [[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]], Open questions, 2.

In `src/supernote.ts`:
7. `drawSegments`: when `insertLayer` fails anyway, throw a plain sentence, for example "Could not make the layer "<name>". Nothing was drawn." Write the SDK's message to the device log, not to the screen.

Assumption: the issue offers two readings for the Layer page, "lists only the existing layers" or "+ New layer greyed out with a plain sentence". This task builds the second, because it tells the user why.

## Definition of Done
- [ ] `__tests__/plan.test.ts`: `freeLayerId` gives 1 on a page with only Main Layer, 2 on a page with ids 1 and 3, and null on a page with ids 1, 2 and 3. `resolveLayerChoice` for a new name gives id 2 on a page with ids 1 and 3 (today it gives 4), and null on a full page. `chooseGuidesLayer` follows the same rule; its test at line 23 changes. `defaultLayerChoice` on a full page without "Guides" gives the top layer.
- [ ] `__tests__/device-checks/screen.test.tsx`: on a full page, the Layer page shows "+ New layer" greyed out with the sentence, and tapping it changes nothing. On a full page with no "Guides" layer, the fan screen greys out "Draw fan" and shows its sentence.
- [ ] `__tests__/device-checks/draw.test.tsx`: the test "TST-0005.28 (step 62, computer part)" now expects the plain sentence when `insertLayer` fails, and no "code 107" on the screen. A new test: on a page with ids 1 and 3, a new layer is made with id 2 and the guides carry layer number 2.
- [ ] [[TST-0005-Redesigned-Guides-Screen-On-Device]]: step 28 and its Expect line are rewritten to: add layers until the Layers panel allows no more, lasso the X, tap the "Layer" row; expect "+ New layer" greyed out with the sentence, and Draw still draws on the chosen existing layer. The computer-test row for step 28 names the changed test.
- [ ] `npm test`, `npx tsc --noEmit` and eslint pass.

## Acceptance checks reopened
- [[TST-0005-Redesigned-Guides-Screen-On-Device]] step 28 (hand step): rerun in [[TASK-0096-Run-The-Fixes-On-The-Tablet]] as rewritten above.
- [[TST-0005-Redesigned-Guides-Screen-On-Device]] steps 22 to 27 (computer tests): the Layer page on a page with room for a new layer must behave as before.

## Notes
- Depends on [[TASK-0094-Fan-Screen-Closes-After-A-Good-Draw]] because both change the fan screen's `draw` in `App.tsx` and the fan tests in `draw.test.tsx`.
- Whether the Supernote leaves a gap in layer ids (for example 1 and 3 after deleting layer 2) is not known. `freeLayerId` handles a gap either way; [[TASK-0096-Run-The-Fixes-On-The-Tablet]] looks at it on the tablet.
- The same fault in Tone Fill is `supernote-tone-fill` ISS-0003, fixed in that repo. Figure Guides and Layer Tools still show the SDK's text when `insertLayer` fails anyway (`supernote-figure-guides` ISS-0005, `supernote-layer-tools` ISS-0002).
