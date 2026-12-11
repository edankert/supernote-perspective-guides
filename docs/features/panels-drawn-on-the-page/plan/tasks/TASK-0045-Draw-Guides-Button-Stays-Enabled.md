---
type: "[[task]]"
id: TASK-0045
title: "The lasso menu's Draw guides button works again straight after a draw"
status: done
phase:
owner: user:edwin
created: 2026-12-11
updated: 2026-12-11
source: ["Edwin, 2026-12-11, on 1.0.8: \"draw guides in the lasso menu (i was not able to enable it this time by going to the layers button, I had to open the plugins section instead)\""]
parent: "[[FEAT-0006-Panels-Drawn-On-The-Page]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[ISS-0002-Draw-Guides-Greyed-Out-On-Second-Use]]"]
tests: []
---

# The lasso menu's Draw guides button works again straight after a draw

## Definition of Done
- [x] After a draw, Edwin lassoes marks again and "Draw guides" in the lasso menu is enabled, with no other menu opened in between. Edwin, 2026-12-11, on 1.0.10: "closing without drawing and lassoing again works, the guide option is enabled, the same for drawing, the guide option is now also enabled."
- [x] The device log shows the button's enabled state before and after the screen closes (prefix PGBUTTON), so the cause is recorded on [[ISS-0002-Draw-Guides-Greyed-Out-On-Second-Use]]. 1.0.9 log, two draws on 2026-12-11: "on press 400 state true" and "before true set true after true" both times. The button's own enabled state never goes off, so the grey comes from the lasso toolbar, not from `setButtonState`.

## Steps
- [x] (1.0.9, did not help) `closeScreen` in `src/supernote.ts` reads the button's state, switches it on with `PluginManager.setButtonState(BUTTON_GUIDES, true)`, logs both, then closes the screen. The Close button and the close after a draw both use it. A button press also logs the state.
- [x] Build 1.0.9, Edwin draws twice, read the log. Edwin: "installed 1.0.9, drew and lassoed again, the draw guides are still disabled".
- [x] If switching the button on does not help, try removing the lasso after a draw (`PluginCommAPI.setLassoBoxState(2)`). Built as 1.0.10: `closeScreen(true)` removes the lasso after a draw, then closes. The `setButtonState` call is removed. The docs' lasso page says of state 2: "typically used at the end of an operation; after removal, the lasso toolbar will close on the user side" (https://docs.supernote.com/en/plugin-base/lasso.md).
- [x] Edwin checks 1.0.10: after a draw the lasso is gone, and a new lasso shows Draw guides enabled. Seen 2026-12-11 (quote above). The 1.0.10 log: `PGBUTTON lasso removed {"error":{"message":"No lasso action has been performed. Cannot call the API!","code":904},"success":false}`, 1.3 s after insertElements ended.

## Notes
Correction, 2026-12-11: this fix was not the real one. The cause was a stray stroke in the lasso, and [[TASK-0047-Draw-Guides-With-Stray-Strokes-In-The-Lasso]] fixed it; the `setLassoBoxState(2)` call from this task was removed in 1.0.17 because it did nothing.

Edwin, 2026-12-11: the button greys out after a draw. On 1.0.7, opening Layers enabled it again. On 1.0.8 Layers did not help, and only opening the Plugins menu did. Built as 1.0.9: `npm test` 266 passed; `tsc` and eslint are clean.

Handoff (2026-12-11, 1.0.9 in MyStyle, md5 a0e73ef646141c9774af559a87f9370b, logcat cleared): Next, Edwin installs 1.0.9, draws, then lassoes again and says whether Draw guides is enabled. Then read `adb logcat -d -v time | rg "PGBUTTON|PGTIME"`. If the button is still grey, try removing the lasso after a draw. [[TASK-0044-One-Page-Read-Per-Draw]] also waits on Edwin's choice about the remaining speed work (keeping the template in a file; trying the device's other calls).

Handoff (2026-12-11, 1.0.10 in MyStyle, logcat cleared): Edwin installs 1.0.10, draws, lassoes again and says whether Draw guides is enabled. Read `adb logcat -d -v time | rg PGBUTTON` for the setLassoBoxState result. If it is still grey, the next try is `PluginCommAPI.reloadFile()` after the draw. The docs list it but say nothing about the lasso.

Edwin, 2026-12-11, before running 1.0.10: "the selection is already removed when closing and the lasso toolbar is not visible". So the device already removes the lasso when the screen closes, and 1.0.10's `setLassoBoxState(2)` probably changes nothing; the docs say the call fails when there is no lasso. Next, two checks on 1.0.10 to tell the causes apart: (a) open the screen and close it with ✕ without drawing, then lasso again; (b) draw, then lasso again. If only (b) greys the button, the note writes are the cause, and the next try is `PluginCommAPI.reloadFile()` after a draw. In 1.0.7 opening Layers brought the button back, which also points at the host's view of the note being stale after the writes.

Why 1.0.10 works is not certain. The `setLassoBoxState(2)` call fails with code 904, because the lasso is already gone. Yet Draw guides is enabled afterwards. Either the call resets the device's lasso state although it reports a failure, or the second it takes lets the device finish with the note before the screen closes. The second fits 1.0.7, where opening Layers sometimes brought the button back. The call stays, with a comment in `closeScreen`. If the grey button comes back, reopen [[ISS-0002-Draw-Guides-Greyed-Out-On-Second-Use]] and try a plain wait before closing, to tell the two apart. `npx tsc` and eslint are clean after the comment change.
