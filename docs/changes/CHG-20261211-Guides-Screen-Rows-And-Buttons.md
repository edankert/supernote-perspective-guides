---
type: "[[change]]"
id: CHG-20261211-Guides-Screen-Rows-And-Buttons
title: "Guides screen rows put the name and description on the left and one column of buttons on the right"
status: merged
owner: user:edwin
created: 2026-12-11
updated: 2026-12-11
source: ["Edwin, 2026-12-11: \"have the title on the left, the description underneath the title and the button(s) on the right\"", "Edwin, 2026-12-11, on 1.0.22: \"rework the straight and curved buttons they are too different and can we have the same space for all the buttons on the right?\"", "Edwin, 2026-12-11, on 1.0.23: \"That is it, let's release this as 1.1.0\""]
commit: ""
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0004-Guides-Screen-Redesign]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0048-Name-And-Description-Left-Controls-Right]]", "[[TASK-0049-One-Button-Style-And-One-Control-Width]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
---

# Guides screen rows put the name and description on the left and one column of buttons on the right

## Summary
Every row of the guides screen now has its name and description on the left and its buttons in one column at the right edge. All the buttons share one style. Edwin accepted this on the device as build 1.0.23.

## Impact
- No screen changed as a separate surface note: this project has no SUR-* notes. On the guides screen, each row's name sits at the left with its description under it, so every name starts the same distance from the edge and every description wraps in the same place (TASK-0048, build 1.0.22).
- The buttons of every row sit in one column 260 wide (`CONTROL_WIDTH` in `App.tsx`). The "−"/"+" counter and the three colour squares spread across that column. The switch and the "value ›" rows stay at the right edge (TASK-0049, build 1.0.23).
- Buttons that pick one of several ("Thick" and "Thin", "Straight" and "Curved") look the same: equal widths filling the column, a thin black frame, and the chosen one filled black with white text and a white picture. Before, the chosen "Straight" or "Curved" button had a thick frame and a bold caption. The pictures in `assets/lines-*.png` have a see-through background so they can be drawn white on black.
- No screenshot of the form was taken on 1.0.23; Edwin looked at it on the device and accepted it.

## Documentation Coverage (All Types Considered)
- features: updated
- requirements: not-applicable
- tasks: updated
- issues: not-applicable
- tests: not-applicable
- workflows: not-applicable
- decisions: not-applicable
- risks: not-applicable
- changes: new
- snapshot: updated

## Follow-ups
- [ ] TASK-0049 links no test, so it stays `doing` until it links one or carries a waiver.
