---
type: "[[issue]]"
id: ISS-0002
title: "The plugin's button is greyed out the second time, until another menu is opened"
status: fixed
phase:
owner: user:edwin
created: 2026-12-11
updated: 2026-12-11
source: ["Edwin, 2026-12-11, on 1.0.7"]
reported_by: "user:edwin"
question: ""
severity: medium
component: "index.js, App.tsx (closing the screen after a draw)"
parent: ""
related: ["[[TASK-0045-Draw-Guides-Button-Stays-Enabled]]", "[[FEAT-0006-Panels-Drawn-On-The-Page]]", "[[TASK-0044-One-Page-Read-Per-Draw]]"]
tests: []
verification_waiver: "Accepted by Edwin on the device with build 1.0.23; the lasso button state has no automated test."
waiver_expires: 2027-03-11
---

# The plugin's button is greyed out the second time, until another menu is opened

## Problem
After one draw, the plugin's button is greyed out when Edwin tries to use it again. It works again after Edwin opens another menu, such as Layers. It is not yet known which button this is, or whether 1.0.0 did the same.

> [!quote] As reported — 2026-12-11 (user:edwin)
> There is one other thing, trying to use the perspective guides the second time, they are disabled in the menu, I first need to select another option like layers before they are enabled again.

## Repro
1. Lasso marks and tap "Draw guides"; draw. The screen closes by itself after the draw.
2. Try to use the plugin again: the button is greyed out.
3. Open another menu, such as Layers: the button is enabled again.

## Expected
The button works again straight after a draw.

## Actual
The button stays greyed out until another menu is opened.

## Evidence
- Edwin, 2026-12-11, on 1.0.10: "closing without drawing and lassoing again works, the guide option is enabled, the same for drawing, the guide option is now also enabled." The cause is not certain: the `setLassoBoxState(2)` call answers code 904 because the lasso is already gone. Reopen if it returns.
- 1.0.9 device log: `getButtonState` read true before and after closing, and `setButtonState(id, true)` did not bring the button back. So the grey comes from the lasso toolbar, not from the button's own enabled state.
- Edwin, 2026-12-11: the device already removes the lasso when the plugin's screen closes.

## Next Actions
- [x] Cause found 2026-12-11, fixed by TASK-0047 in build 1.0.17 and accepted by Edwin on 1.0.23 ("That is it, let's release this as 1.1.0"). The `setLassoBoxState(2)` call from TASK-0045 was removed in 1.0.17 because it did nothing. Edwin: "It is the extra selection on the left, all good, although it might be good to enable it if it sees 2 straight lines and not care about the other stray lines?" The lasso caught a stroke besides the marks, and the button is registered for shapes only. That also explains the button coming and going, and the earlier "fixes" (1.0.9, 1.0.10) that changed nothing. Fix under [[TASK-0047-Draw-Guides-With-Stray-Strokes-In-The-Lasso]].
- [x] Screenshot 2026-12-11, 1.0.15, Edwin's comic page: Draw guides sits in the lasso toolbar itself (the box icon, after the two flip buttons), and it is grey. The lasso's box is larger than the "+" mark. It reaches the panel's left border and below the mark, so the lasso caught more than the two mark lines: guide pieces or a small sketch stroke. Build 1.0.16 logs, on every plugin button press, the lasso's element counts by type and the current layer (prefix PGLASSO). Next: with the button grey, Edwin opens the toolbar's Plugins menu and taps "Perspective", which logs what the lasso holds.
- [x] Reopened 2026-12-11. Edwin, on 1.0.15: "the perspective guides button is disabled again." The log shows the same `setLassoBoxState(2)` answer as 1.0.10 (code 904), 1.9 s after the insert ended. So neither that call nor the pause before closing fixed it; 1.0.10 working was chance. Next: a screenshot over USB with the lasso menu open while the button is grey. Also find out whether the new lasso caught strokes other than the marks, such as sketch lines or guides: the button is registered for selections of straight lines and shapes only (`editDataTypes: [5]`).
- [x] Find out which menu shows it. Edwin, 2026-12-11, on 1.0.8: "draw guides in the lasso menu (i was not able to enable it this time by going to the layers button, I had to open the plugins section instead)". Whether 1.0.0 did the same is not known.
- [x] Fix under [[TASK-0045-Draw-Guides-Button-Stays-Enabled]]. After a draw the plugin calls `PluginCommAPI.setLassoBoxState(2)` before `closePluginView` (build 1.0.10).
- [x] Try re-enabling the button (1.0.9, did not help), then clearing the lasso before closing (1.0.10, fixed it).

Closed 2026-12-11 on Edwin's word. Asked whether to record the device check on 1.0.23 as a waiver, Edwin answered: "marked these as fixed". No automated test covers this; the waiver ends 2027-03-11.
