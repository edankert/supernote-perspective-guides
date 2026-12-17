---
type: "[[issue]]"
id: ISS-0009
title: "The Layer page offers \"+ New layer\" when the page already has the most layers it can hold, and the draw then fails with a raw error"
status: open
phase:
owner: unassigned
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17, during the release test of 1.2.0, TST-0005 step 28: \"it has 5 now (including the template) .. the error is on the screen, this needs to be highlighted as an issue and we should not allow to create more than allowed\""]
reported_by: "user:edwin"
question: ""
severity: medium
component: "App.tsx (Layer page), src/supernote.ts (drawSegments)"
parent: "[[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]"
related: ["[[FEAT-0004-Guides-Screen-Redesign]]", "[[TASK-0030-Choose-Or-Name-The-Layer]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]", "[[REL-0003-v1.2.0]]"]
tests: ["[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
---

# The Layer page offers "+ New layer" when the page already has the most layers it can hold, and the draw then fails with a raw error

## Problem
A note page holds at most five layers: the Background Layer, Main Layer and three more. On a page that already has all five, the plugin's "Layer" page still offers "+ New layer". If you name a layer there and tap "Draw", the draw fails and the screen shows the SDK's raw error: "insertLayer failed: insertLayer.layer.layerId must be <= 3 (code 107)". Nothing is drawn.

Edwin expects the plugin not to offer a new layer when the page has no room for one.

> [!quote] As reported — 2026-12-17 (user:edwin)
> it has 5 now (including the template) .. the error is on the screen, this needs to be highlighted as an issue and we should not allow to create more than allowed

The five-layer limit is recorded in the shared plugin notes: `../supernote-plugins-common/docs/reference/REF-0002-Layers.md` ("at most three more (ids 1 to 3)").

## Repro
On 1.2.0 (REL-0003), in a standard note:
1. In the Layers panel, add layers until the panel lets you add no more. The page then has five layers, the Background Layer included.
2. Lasso an X and tap "Draw guides".
3. Tap the "Layer" row, tap "+ New layer", type "Too many", tap ‹, and tap "Draw".

## Expected
When the page already has three layers besides the Background Layer and Main Layer, the Layer page does not let you make a new one. It lists only the existing layers, or shows "+ New layer" greyed out with a plain sentence saying the page has no room for another layer.

## Actual
"+ New layer" can be chosen. The "Layer" row shows "Too many". Tapping "Draw" shows "insertLayer failed: insertLayer.layer.layerId must be <= 3 (code 107)" above the Draw button. No guides are drawn on any layer.

## Evidence
- Screenshot at 15:36 on 2026-12-17: the error sentence above the Draw button; the "Layer" row shows "Too many".
- Tablet log, 15:35:12: `draw: save note` and `draw: getLayers` ran, then no `insertElements`. So nothing was drawn.
- `src/supernote.ts`, `drawSegments`: on `make-layer` it calls `PluginFileAPI.insertLayer` and throws "insertLayer failed: …" with the SDK's message when it fails. The plugin does not check the number of layers first.
- TST-0005 step 28 itself only asks to write down what the screen says. The computer test TST-0013 ("when insertLayer fails, nothing is drawn and the screen shows the error sentence") holds. The defect is that the case can be reached at all, and that the sentence is the SDK's, not the plugin's.

## Next Actions
- [ ] Planned for 1.3.0 on 2026-12-17: [[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]], under [[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]. The tablet check is [[TASK-0096-Run-The-Fixes-On-The-Tablet]].
- [x] The fan screen on a full page with no "Guides" layer, decided by Edwin on 2026-12-17 (cockpit card 99d4db789a1d): "It needs to open the page and allow to select a layer, default to current layer." TASK-0095, item 6, builds a "Layer" row on the fan screen for that case.
- [ ] Not fixed yet. Assumed to follow Edwin's decision on [[ISS-0008-Sub-Pages-Show-Close-As-Well-As-Back]]: fix it after the 1.2.0 release test, in the next release.
- [ ] Check on the device whether a page can have a gap in its layer ids, for example ids 1 and 3 but not 2. A new layer gets the id one above the highest the page has (`src/plan.ts` lines 73 and 176), not the first free id. On such a page it would ask for id 4 and fail, although the page has room. Tone Fill's ISS-0003 raised the same point about its own code.
- [ ] The same check was made in the other plugins on 2026-12-17, at Edwin's request ("make sure the layer issue is raised for all the supernote plugins using this layer capability"):
  - Tone Fill has the same fault, and it is easier to reach there: `supernote-tone-fill` ISS-0003.
  - Figure Guides and Layer Tools already offer no new layer on a full page. Each has a `freeLayerId` that picks the lowest free id of 1 to 3, a good model for the fix here. Each shows the SDK's raw text if `insertLayer` fails anyway: `supernote-figure-guides` ISS-0005 and `supernote-layer-tools` ISS-0002, both rated low.
  - The shared fact is in `../supernote-plugins-common/docs/reference/REF-0002-Layers.md`.
- [ ] Whoever plans it: hide or grey out "+ New layer" when the page has layer ids 1, 2 and 3 in use, with a plain sentence why. Keep a plain-language fallback for a failed `insertLayer`. Update TST-0005 step 28 and its Expect line to the new behaviour.
