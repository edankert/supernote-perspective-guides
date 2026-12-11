---
type: "[[task]]"
id: TASK-0048
title: "Each row of the guides screen has its name and description on the left and its buttons on the right"
status: done
phase:
owner: user:edwin
created: 2026-12-11
updated: 2026-12-11
source: ["Edwin, 2026-12-11: \"One more thing about the perspictive guides panel, the lines section looks wrong, so that is why I think we should do it differently and have the title on the left, the description underneath the title and the button(s) on the right, that way the title should always be the same distance from the line. and the same for title and description?\""]
parent: "[[FEAT-0004-Guides-Screen-Redesign]]"
effort: "XS"
due: ""
depends: []
blocks: []
related: ["[[TASK-0032-Supernote-Style-Screen-With-Descriptions]]"]
tests: []
---

# Each row of the guides screen has its name and description on the left and its buttons on the right

Each row of the guides screen put its name and its buttons on one line, centred on each other, with the description below both. In the "Lines" row the two picture buttons are tall, so the name sat lower than in the other rows, and the description started far below the name. Now each row has two columns: the name with its description directly under it on the left, and the buttons on the right.

## Definition of Done
- [x] In every row, the name sits the same distance below the line above it, and the description sits the same distance below the name.
- [x] The buttons sit in a column at the right edge, centred on the row's height.
- [x] Rows that open a choice list ("Layer", "Panel edges") keep their value and › at the right.
- [x] Edwin sees it on the device.

## Steps
- [x] `App.tsx`, `SettingRow`: a left column (name, then description) and the control on the right.
- [x] Build, install; Edwin checks.

Built as 1.0.22 and installed in MyStyle; 272 tests pass, tsc and eslint clean. Handoff: Edwin opens the guides screen on 1.0.22; take a screenshot over USB (`adb exec-out screencap -p`) and check the rows against the boxes above.

Edwin, 2026-12-11, on 1.0.22: "Okay, that works". Screenshot over USB the same day: every row's name sits the same distance below its line, the buttons are centred at the right, and "Panel edges" and "Layer" keep "Main Layer ›" and "Guides ›" at the right. The follow-up, one button style and one column width, is [[TASK-0049-One-Button-Style-And-One-Control-Width]].
