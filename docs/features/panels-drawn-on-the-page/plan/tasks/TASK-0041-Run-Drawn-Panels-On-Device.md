---
type: "[[task]]"
id: TASK-0041
title: "Run drawn panels on Edwin's comic page on the device"
status: backlog
phase:
owner: user:edwin
created: 2026-12-11
updated: 2026-12-11
source: ["Edwin, 2026-12-11: how comic pages are made today (quoted under Goal)", "Edwin, 2026-12-11, asked whether the added lines are straight lines: \"I am not sure if I used straight lines but could do from now on if really required but ideally not, I used white pen to cover the lines.\"", "Edwin, 2026-12-11, correcting the earlier answer: \"Sorry, the panel lines are always using straight lines, I am not sure about the white pen covering the template lines though.\"", "Agreed with Edwin, 2026-12-11: fix it inside Perspective Guides first; the panel is found from the page as it looks"]
parent: "[[FEAT-0006-Panels-Drawn-On-The-Page]]"
effort: "S"
due: ""
depends: ["[[TASK-0040-Panel-Edges-From-The-Page]]"]
blocks: []
related: ["[[RISK-0008-Panel-Found-From-The-Page-May-Be-Wrong-Or-Slow]]"]
tests: ["[[TST-0007-Drawn-Panels-On-Device]]"]
---

# Run drawn panels on Edwin's comic page on the device

## Definition of Done
- [ ] A build with [[TASK-0040-Panel-Edges-From-The-Page]] is made with `npm run build:plugin` and installed with `npm run install:device`. Edwin is told the new version.
- [ ] [[TST-0007-Drawn-Panels-On-Device]] is run with Edwin on his comic page, on the 4-horizontal-panels template: a split panel, a merged panel, and drawing again in one half of a split panel. Each step's outcome is in the check's Evidence, with screenshots taken over USB where useful.
- [ ] What the device shows for feature open questions 1 and 2 (a closed shape of straight lines that traps the marks, a gap in a divider) is written on [[FEAT-0006-Panels-Drawn-On-The-Page]] for Edwin to decide on.
- [ ] The draw time with "Template lines" on a busy page is recorded, for [[RISK-0008-Panel-Found-From-The-Page-May-Be-Wrong-Or-Slow]].

## Steps
- [ ] Build, install, and tell Edwin the version.
- [ ] Run TST-0007 steps 1 to 7 with Edwin.
- [ ] Record results; file a task for anything that fails.

## Notes
Edwin draws dividers as straight lines, with a pen of about the template lines' thickness, and covers lines with the white pen (straight or freehand; Edwin is not sure which). Edwin, 2026-12-11: "the panel lines are always using straight lines".
