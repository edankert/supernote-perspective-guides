---
type: "[[task]]"
id: TASK-0049
title: "The guides screen's buttons share one style and one column width"
status: done
phase:
owner: user:edwin
created: 2026-12-11
updated: 2026-12-11
source: ["Edwin, 2026-12-11, on 1.0.22: \"Okay, that works but now, I think we need to do 2 things, rework the straight and curved buttons they are too different and can we have the same space for all the buttons on the right?\""]
parent: "[[FEAT-0004-Guides-Screen-Redesign]]"
effort: "S"
due: ""
depends: ["[[TASK-0048-Name-And-Description-Left-Controls-Right]]"]
blocks: []
related: []
tests: []
verification_waiver: "Accepted by Edwin on the device with build 1.0.23; screen layout has no automated test."
waiver_expires: 2027-03-11
---

# The guides screen's buttons share one style and one column width

On 1.0.22 the "Lines" buttons looked unlike the rest of the screen. The chosen one had a thick frame and a bold caption, while "Thick" and "Thin" show the chosen one filled black. Each row's buttons were also as wide as they happened to be, so the descriptions wrapped at different places.

## Definition of Done
- [x] Every row's buttons sit in one column of the same width at the right edge, so every description wraps at the same place. Column is 260 wide (`CONTROL_WIDTH`). Edwin, 2026-12-11, on build 1.0.23 (md5 4171d163a2f5529977d1f6f391ff4146), accepting it on the device: "That is it, let's release this as 1.1.0". Screenshot over USB on 1.1.0, 2026-12-11: every row's buttons sit in one 260-wide column; Thick/Thin and Straight/Curved are equal buttons with the chosen one filled black (the Straight picture white); the counter and colour squares spread across the column; ON and "Main Layer ›"/"Guides ›" sit at the right edge.
- [x] Buttons that pick one of several ("Thick"/"Thin", "Straight"/"Curved") look the same: equal widths filling the column, a thin black frame, and the chosen one filled black with white text and a white picture.
- [x] The "−"/"+" counter and the three colour squares spread across the same column; the switch and the "value ›" rows stay at the right edge.
- [x] Edwin sees it on the device. Edwin, 2026-12-11, on build 1.0.23 (md5 4171d163a2f5529977d1f6f391ff4146), accepting it on the device: "That is it, let's release this as 1.1.0". No screenshot of the form was taken on 1.0.23, so this rests on Edwin's word alone. The three boxes above are ticked on that acceptance of the whole screen.

## Steps
- [x] `assets/lines-*.png`: the pictures get a see-through background, so they can be drawn white on black.
- [x] `App.tsx`: a fixed control column; one style for choice buttons.
- [x] Build, install; Edwin checks (no screenshot taken).

Built as 1.0.23 and installed in MyStyle. The button column is 260 wide (`CONTROL_WIDTH`). Choice buttons share the "Thick"/"Thin" style: the chosen one is filled black, and its picture is tinted white. 272 tests pass; tsc and eslint are clean. Handoff: Edwin opens the guides screen on 1.0.23; take a screenshot over USB and check the boxes above.

Closed 2026-12-11 on Edwin's word. Asked whether to record the device check on 1.0.23 as a waiver, Edwin answered: "marked these as fixed". No automated test covers this; the waiver ends 2027-03-11.
