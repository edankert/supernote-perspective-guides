---
type: "[[task]]"
id: TASK-0030
title: "Let the user choose or name the layer, and refuse notes without layers"
status: done
phase:
owner: user:edwin
created: 2026-12-10
updated: "2026-12-17"
source: ["Edwin, 2026-12-10: the 12-point list of changes to the guides screen, quoted under Goal", "Edwin, 2026-12-10, on the proposal: \"The default layer is a new layer or an existing layer called Guides (like now)\""]
parent: "[[FEAT-0004-Guides-Screen-Redesign]]"
effort: "M"
due: ""
depends: []
blocks: ["[[TASK-0031-Run-Redesigned-Screen-On-Device]]"]
related: ["[[TASK-0011-Guides-On-Own-Layer]]", "[[RISK-0003-New-SDK-Calls]]", "[[RISK-0005-Drawing-On-A-Users-Layer]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
---

# Let the user choose or name the layer, and refuse notes without layers

This task adds a "Layer" row to the guides screen and draws on the layer chosen there. It also makes the screen refuse a note that has no layers. It covers items 8 and 9 of the agreed proposal in [[FEAT-0004-Guides-Screen-Redesign]], "Scope".

## Definition of Done
- [x] When the guides screen opens on a note, it reads the page's layers with `PluginFileAPI.getLayers` and lists them by name on a "Layer" row, plus "New layer…". The background layer (id -1) is not listed. Seen on the device in 0.0.27, 2026-12-10: the row lists "Guides", "Main Layer" and "New layer…", with no background layer.
- [x] Each time the screen opens, the layer called "Guides" is chosen if the page has it. Otherwise "New layer…" is chosen with the name "Guides" filled in, which makes the layer as today. Seen on the device in 0.0.27, 2026-12-10: "Guides" was chosen when the screen opened.
- [x] "New layer…" shows a text field for the name. "Draw" is disabled while the field is empty. A name the page already has draws on that layer rather than making a second one with the same name. The row is now "+ New layer". Settled by [[TST-0005-Redesigned-Guides-Screen-On-Device]] steps 22, 24, 25 and 26.
- [x] `drawSegments` in `src/supernote.ts` takes the chosen layer (an existing id, or a new name) instead of always using `GUIDES_LAYER_NAME`. A new layer is made with `insertLayer` under the typed name. If `insertLayer` fails, nothing is drawn, the screen stays open and says why.
- [x] Drawing again removes only the plugin's own guides (`isPluginGuide` in `src/marks.ts`) inside the area drawn, on the chosen layer. The whole-layer `clearLayerElements` is no longer used for the guides screen, so a user's own strokes on that layer stay. The choice of what to remove is a pure function in `src/plan.ts` with unit tests, including a user stroke on the same layer that is not removed.
- [x] When the open note's page has no layers, the screen says "This note has no layers, so Perspective Guides can't draw on it" and "Draw" is disabled. The rule that decides this is a pure function in `src/plan.ts` with unit tests; what counts as "no layers" follows what [[TASK-0031-Run-Redesigned-Screen-On-Device]] finds, and is a guess until then.
- [x] A PDF document keeps drawing on its current layer as today, with no layer row and the sentence "Guides go on the current layer of this document." Open question 3 on the feature may change this.
- [x] The draw report names the layer the guides went on.
- [x] `npm test`, `npx tsc --noEmit` and eslint pass.

## Notes
- Today `chooseGuidesLayer` in `src/plan.ts` picks the "Guides" layer or the next free id, and `drawSegments` clears the whole layer when there is no panel ([[TASK-0011-Guides-On-Own-Layer]]). That was safe on a layer only the plugin writes to. On a layer the user chose it would delete their drawing, so the whole-layer clear goes. [[RISK-0005-Drawing-On-A-Users-Layer]] has the details.
- The "area drawn" is the drawn frame, the template box found by "Stop at", or the whole page for "Don't stop" and for a page with no template box. The fan screen still draws on "Guides" and may keep using the whole-layer clear there.
- `modifyLayers` fails with error 107 if the list includes the background layer ([[RISK-0003-New-SDK-Calls]]). Drawing with `insertElements` does not need the layer to be current, so this task should not need `modifyLayers`.
- A React Native `TextInput` and the device's on-screen keyboard have not been tried inside the plugin screen. If the keyboard does not appear, say so in the report and fall back to a fixed name such as "Guides 2".

## Outcome

Device check, 0.0.27, 2026-12-10: tapping the name field opens the Supernote keyboard. On a page that already had "Guides", the name field also started as "Guides", so "New layer…" would quietly reuse the existing layer. Fixed: the field now starts with the first free name ("Guides", then "Guides 2", "Guides 3"…), from `freshLayerName` in `src/plan.ts`, with unit tests.
Built and installed as 0.0.27. `npm test` 223 passed, 0 failed; `npx tsc --noEmit` and eslint are clean. The pure rules are in `src/plan.ts` with tests: `defaultLayerChoice`, `resolveLayerChoice` (empty name refused, an existing name reused, new id one above the highest), `layersVerdict` (no layers), `guideElementsToRemove` (keeps a user stroke on the same layer, strokes in other pen widths or colours, guides on other layers and guides outside the area).

`drawSegments` now takes `{layer}` and, on the guides screen, always gets an area to clear (the drawn frame, the template box, or the whole page), so `clearLayerElements` runs only for the fan screen's own "Guides" layer. If `insertLayer` fails the error is thrown before anything is drawn and the screen stays open with it. "All layers below" now also ignores the plugin's own guides on any layer.

Left open: listing the page's layers on the "Layer" row, the "Guides" default, and the name field with the on-screen keyboard. They need the device ([[TASK-0031-Run-Redesigned-Screen-On-Device]]); if the keyboard does not appear, a fixed name such as "Guides 2" is the fallback. "What counts as no layers" is the guess in `layersVerdict`: a note whose layers are only the background, or none.

## Outcome
2026-12-17, 1.2.0, release test REL-0003: steps 22, 24, 25 and 26 are covered by computer tests that run in CI, and step 23 passed on the tablet (the keyboard appeared and the name field held "Guides 2"). TST-0005 is passed in the ledger. The page that has no room for another layer is ISS-0009 and not part of this task.
