---
type: "[[risk]]"
id: RISK-0003
title: "Layer and batch-insert calls may not behave as the SDK describes"
status: open
owner: user:edwin
created: 2026-12-09
updated: 2026-12-18
source: ["node_modules/sn-plugin-lib/lib/typescript/src/sdk/PluginFileAPI.d.ts"]
likelihood: medium
impact: medium
mitigation: ["[[TASK-0007-Device-Probe-Shapes-And-Layers]]", "[[TASK-0078-Marks-And-Panel-Edges-Skip-Tagged-Guides]]", "[[TASK-0106-Run-Guides-In-A-Recognition-Note-On-Device]]", "[[TASK-0110-Run-Undo-Of-A-Drawing-On-Device]]"]
related: ["[[FEAT-0002-Two-And-Three-Point]]", "[[RISK-0002-Line-Insert-Speed]]"]
---

# Layer and batch-insert calls may not behave as the SDK describes

## Description
[[FEAT-0002-Two-And-Three-Point]] plans to use SDK calls the plugin has never run on a device: `insertElements` (many strokes in one call), `getLayers`, `insertLayer`, `modifyLayers` and `clearLayerElements`. It also reads circles and rectangles from the lasso, whose stored form is only known from the SDK's types. The SDK documents these only by signature. If a call is missing on this firmware, writes to a closed file only, or stores shapes differently, the layer for guides or the panel rectangle cannot be built as planned.

## What the device showed (2026-12-09, [[TASK-0007-Device-Probe-Shapes-And-Layers]])
- `getLayers`, `insertLayer`, `insertElements` and `clearLayerElements` all work on an open note, and their changes show at once.
- `modifyLayers` fails with error 107 if the list includes the background layer (id -1). Leaving that layer out works.
- A plugin-made layer survived closing and reopening a new note.
- Still unexplained: in Edwin's Sketchbook note, two plugin-made layers and their 24 lines vanished without anyone deleting them. That note was open while the probe changed it, and `modifyLayers` had just failed there. This is why the risk stays open.
- `getLassoElements` is new to this plugin with [[TASK-0078-Marks-And-Panel-Edges-Skip-Tagged-Guides]] (FEAT-0010): it reads the lasso's tags so wide guides are not taken for marks. Figure Guides uses it on the same device and falls back to `getLassoGeometries` when it fails; this plugin plans the same fallback. Its speed on a large lasso is not known.
- Not yet tried: a document (PDF) page, `deleteLayers`, and what one undo removes after `insertPageElements` in a PDF. [[TST-0003-Guides-From-Marks-On-Device]] covers the first two; [[TASK-0110-Run-Undo-Of-A-Drawing-On-Device]] the third. After `insertElements` and `reloadFile` in a note, undo is greyed out (`../supernote-plugins-common/docs/reference/REF-0004-Notes-Lasso-And-SDK-Behaviour.md`, "Undo").

## New calls planned for 1.3.0 (2026-12-18)
- [[FEAT-0015-Undo-A-Drawing-With-One-Tap]] draws through a sticker: `createElement`, `convertElement2Sticker`, `insertSticker`, `getLassoRect`, `resizeLassoRect`, `setLassoBoxState`, and `modifyLayers` to open the guides' layer before and the user's layer after. Replace adds `lassoElements`, `getLassoElements` and `deleteLassoElements`. supernote-event-probe measured the sticker route on an A5 X2 (TST-0007 and TST-0008); it has not run in this plugin, and what `modifyLayers` does to the undo list is not known. Each draw writes and deletes one sticker file in the plugin's own folder (`getPluginDirPath`). A failed call falls back to today's route.
- [[FEAT-0008-Guides-In-Real-Time-Recognition-Notes]] calls `insertPageElements` in a real-time recognition note, where it has never run. The note may refuse it, or read the lines as handwriting.
- Both are first tried on the tablet in the one 1.3.0 tablet session, on the build that ships: [[TASK-0106-Run-Guides-In-A-Recognition-Note-On-Device]] and [[TASK-0110-Run-Undo-Of-A-Drawing-On-Device]]. Edwin chose one sitting only on 2026-12-18, so the early tries (TASK-0105 and TASK-0109) are cancelled. A failure there switches the sticker route off, or takes the recognition-note draw back out, before the release.

## Mitigation
- Probe every call on the Supernote before building on it ([[TASK-0007-Device-Probe-Shapes-And-Layers]]).
- If layers cannot be created or targeted, keep guides on the current layer and say so in [[FEAT-0002-Two-And-Three-Point]]'s Acceptance ([[TASK-0011-Guides-On-Own-Layer]]).

## Triggers
- The guides layer disappears from a note after the plugin drew on it.
- A probe call fails, returns nothing, or the change does not show on the open page.
