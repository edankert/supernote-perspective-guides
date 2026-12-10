---
type: "[[task]]"
id: TASK-0007
title: "Find out on the device how shapes, layers and batch inserts behave"
status: done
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
- [x] Which shapes the device's shape tool can draw. Answer: only straight lines, made by holding the pen at the end of a stroke (see Results so far). Edwin, 2026-12-09: "I don't think those shapes exist on the supernote, you can only make lines as far as I know?" So the marks are straight lines only ([[TASK-0014-Marks-From-Lines-Only]]); check the shape tool's menu once and note what it offers.
- [x] Whether a second lasso-toolbar button (a new id, for example 300) shows beside "Inspect shapes". Answer: yes, "Probe" (id 300) shows, 2026-12-09.
- [x] What `getLayers` returns on a note page and on a document page, and whether `insertLayer` adds a layer the user can see, hide and delete in the device's layer panel. Answer: on a note page it lists every layer with `name`, `layerId`, `isVisible` and `isCurrentLayer`. `insertLayer` adds a layer that shows in the panel, can be hidden, and is still there after closing and reopening the note (Edwin: "still there"). A document page and deleting the layer by hand moved to [[TST-0003-Guides-From-Marks-On-Device]].
- [x] How to get lines onto that new layer: does `insertGeometry` always use the current layer, and can `modifyLayers` make the new layer current? Answer: yes to both. `modifyLayers` works once the background layer is left out, and hiding "Guides probe" hid all 51 lines, including the 3 from `insertGeometry` (Edwin, 2026-12-09: "yes").
- [x] How long `insertElements` takes for 24 and 48 straight lines, compared with 7.2 s and 17.1 s for `insertGeometry` ([[TST-0002-Fan-Draws-On-Device]]). Does the new content show without reopening the page, or does it need `PluginNoteAPI` to save or reload? What does one undo remove? Answer: 3.2 s for 24 and 4.2 s for 48, and the lines show at once with no save or reload. What one undo removes after a batch moved to [[TST-0003-Guides-From-Marks-On-Device]], because undo first reversed Edwin's layer-panel actions.
- [x] Whether `clearLayerElements` removes every guide on a layer in one call. Answer: yes. One call removed all 51 lines in 151 ms, the page updated at once, the layer itself stayed, and Edwin's own line on Main Layer was untouched (screenshot, 2026-12-09).

## Steps
- [x] Build a throwaway probe version of the plugin with a "Probe" button that runs the layer and `insertElements` calls and shows their raw responses and timings. Keep the probe code off `main`, or remove it in the same task.
- [x] Edwin runs it on the Supernote; record the answers. Done on 2026-12-09, with the agent pressing the probe buttons over USB; answers are in Notes.
- [x] Update [[RISK-0003-New-SDK-Calls]] with what was learned, and close it if every call behaves as documented. Updated; it stays open because the Sketchbook layers vanished for a reason nobody has found.

## Notes
This needs Edwin and the device, so it can run while [[TASK-0006-Vanishing-Points-From-Marks]] and [[TASK-0008-Clip-And-Spread-Lines]] are built. The SDK calls and their declared signatures are in `node_modules/sn-plugin-lib/lib/typescript/src/sdk/PluginFileAPI.d.ts` (`insertElements`, `getLayers`, `insertLayer`, `modifyLayers`, `deleteLayers`, `clearLayerElements`). None of them has been called on a device yet.

Probe built (version 0.0.6, installed by adb, checksums match). All probe code is in `src/probe.ts`, `BUTTON_PROBE` in `src/buttons.ts`, its registration at the end of `index.js` and the `ProbeScreen` section in `App.tsx` (each marked `PROBE (TASK-0007)`); remove them when this task closes. Probe code is uncommitted, so it stays off `main`.

What Edwin does (rewritten 2026-12-09 after Edwin said: "I don't understand what I need to do from what is in TASK-0007"). The agent presses the probe buttons itself over USB (`adb shell input tap`) and reads the results (`uiautomator dump`, `screencap`), so Edwin only sets the scene:
1. Install version 0.0.6: Settings → Apps → Plugins → Add Plugin → `PerspectiveGuides.snplg`.
2. Create a new, empty note, so the probe's test lines and test layer land somewhere unimportant.
3. Draw two or three straight lines anywhere with the line tool. While the line tool is open, look whether it offers any shape other than a straight line, and tell the agent.
4. Lasso the lines. Tell the agent whether a button called "Probe" appears in the lasso toolbar next to "Inspect shapes".
5. Tap "Probe", leave the screen open, and tell the agent. The agent runs the experiments from there and asks when it needs Edwin to look at the page, open the layer panel, or press undo.

## Results so far (Nomad, 2026-12-09)
- Shapes: there is no separate line or shape tool. Edwin: "You just hold the line for a while and then you get a straight line." So straight lines are the only shape a user makes, which [[TASK-0014-Marks-From-Lines-Only]] already assumes.
- Lasso button: a second lasso-toolbar button ("Probe", id 300) shows beside "Inspect shapes".
- `getLayers` (105 ms) on a note page returned Background Layer (id -1), Main Layer (0, current) and Layer 1 (1), each with `name`, `layerId`, `isVisible`, `isCurrentLayer`.
- `insertLayer` (about 175 ms) succeeded and the new layer appears in `getLayers` with the given id and name.
- `modifyLayers` failed with error 107, "modifyLayers.layers[3].layerId must be >= 0": the background layer (id -1) must not be sent. Fixed in the probe (version 0.0.7).
- `insertElements` put 24 straight lines (built with `createElement(700)` plus a `geometry`) on layer 3 in 3235 ms, with 87 ms to build them. `insertGeometry` took 7228 ms for 24 lines, so a batch is about 2.2 times faster (about 135 ms a line instead of 300).

Second run, in a new note "Probe.note" with version 0.0.7 (2026-12-09, driven over USB):
- `getLayers` on the new note: Main Layer (0, current) and Background Layer (-1).
- `insertLayer` added "Guides probe" as id 1 in 163 ms.
- `modifyLayers` with the background layer left out succeeded in 154 ms and made "Guides probe" the current layer. The response was `{result: [1, 0], success: true}`.
- `insertGeometry` drew 3 lines in 910 ms while "Guides probe" was current.
- `insertElements` put 48 lines on layer 1 in 4206 ms (109 ms to build them). `insertGeometry` took 17.1 s for 48, so a batch is about 4 times faster.
- The 48 lines showed on the page as soon as the probe screen closed, with no save or reload (screenshot taken over USB).
- Tapping undo and drawing a lasso over USB did nothing visible. The device seems to ignore injected touches on the page and toolbar, so Edwin has to do these by hand.

Edwin's checks and the clean-up, 2026-12-09:
- Hiding "Guides probe" in the layer panel hid every grey line (Edwin: "yes"), so `insertGeometry` also draws on the current layer.
- Undo undid the layer panel actions first. Edwin: "the layer is hidden first, the second time it is made visible". So the undo history mixes layer changes and strokes; what undo does to lines from `insertElements` is still unknown.
- `clearLayerElements` on layer 1 removed all 51 probe lines in 151 ms. The page updated without a reload, and "Guides probe" stayed in `getLayers`. After Edwin's undo steps, Main Layer was current again.
- Sketchbook: Edwin found the two "Guides probe" layers were already gone ("they were not there anymore when I looked"). Nobody deleted them. The likely cause is that the note app saved its own copy of the open note over the file, dropping the layers the plugin had added through `PluginFileAPI`. If so, a plugin-made layer might not survive closing the note, which matters for [[TASK-0011-Guides-On-Own-Layer]].

Not answered yet: can Edwin hide and delete the new layer in the layer panel; does `modifyLayers` make a layer current once the background layer is left out; which layer `insertGeometry` uses; 48 lines with `insertElements`; do inserted lines show at once; what one undo removes; `clearLayerElements`; `getLayers` on a document page.

Incident, 2026-12-09: the first run happened in Edwin's real note `Note/Personal/[01] 📥 Inbox/Sketchbook.note` (page 1), because Edwin followed the first tap list before it was rewritten. The probe added two layers named "Guides probe" (ids 2 and 3) there, and 24 probe lines on layer 3. The agent stopped and did not clean up, because Edwin may have drawn on layer 2 after it became current. Version 0.0.7 refuses every writing experiment unless the open note's file name starts with "Probe".

Closing check, 2026-12-09: after Edwin closed and reopened Probe.note, "Guides probe" was still in the layer panel (Edwin: "still there"). So a plugin-made layer does survive closing a note. Why the Sketchbook layers vanished is still unknown; [[RISK-0003-New-SDK-Calls]] keeps it open.

The probe code is removed (`src/probe.ts`, `BUTTON_PROBE`, its registration in `index.js`, the `ProbeScreen` in `App.tsx`). Version 0.0.8, without the Probe button, is built and copied to the device. `npx tsc --noEmit`, eslint and `npm test` (66 passed) are clean.

What [[TASK-0011-Guides-On-Own-Layer]] should use is written in that task's Notes.
