---
type: "[[task]]"
id: TASK-0045
title: "The lasso menu's Draw guides button works again straight after a draw"
status: doing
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
- [ ] After a draw, Edwin lassoes marks again and "Draw guides" in the lasso menu is enabled, with no other menu opened in between.
- [ ] The device log shows the button's enabled state before and after the screen closes (prefix PGBUTTON), so the cause is recorded on [[ISS-0002-Draw-Guides-Greyed-Out-On-Second-Use]].

## Steps
- [x] `closeScreen` in `src/supernote.ts` reads the button's state, switches it on with `PluginManager.setButtonState(BUTTON_GUIDES, true)`, logs both, then closes the screen. The Close button and the close after a draw both use it. A button press also logs the state.
- [ ] Build 1.0.9, Edwin draws twice, read the log.
- [ ] If switching the button on does not help, try removing the lasso after a draw (`PluginCommAPI.setLassoBoxState(2)`).

## Notes
Edwin, 2026-12-11: the button greys out after a draw. On 1.0.7, opening Layers enabled it again. On 1.0.8 Layers did not help, and only opening the Plugins menu did. Built as 1.0.9: `npm test` 266 passed; `tsc` and eslint are clean.

Handoff (2026-12-11, 1.0.9 in MyStyle, md5 a0e73ef646141c9774af559a87f9370b, logcat cleared): Next, Edwin installs 1.0.9, draws, then lassoes again and says whether Draw guides is enabled. Then read `adb logcat -d -v time | rg "PGBUTTON|PGTIME"`. If the button is still grey, try removing the lasso after a draw. [[TASK-0044-One-Page-Read-Per-Draw]] also waits on Edwin's choice about the remaining speed work (keeping the template in a file; trying the device's other calls).
