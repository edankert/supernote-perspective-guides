---
type: "[[test]]"
id: TST-0010
title: "Line width on a Supernote"
status: draft
owner: user:edwin
created: 2026-12-16
updated: 2026-12-16
source: ["Edwin, 2026-12-16: \"Create the following features: We need to be able to select the layers (including the template layer) used for the panels. This also means that we need to be able to ignore the template layer as well. We need to be able to specify the thickness of the lines (this needs to be standardised across the plugins).\""]
scope: feature
level: acceptance
entrypoint: "Draw guides lasso button, Line width row"
command: ""
last_verified: ""
covers: ["[[FEAT-0010-Line-Width]]"]
issues: []
tasks: ["[[TASK-0080-Run-Line-Width-On-Device]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
area: "Guides screen"
after: ["[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
readiness_for: {supernote: {kind: decision, reason: "Not part of the 2026-12-17 tablet run: FEAT-0010 is not built yet, so 1.2.0 has nothing to test here.", result: excused}}
---

# Line width on a Supernote

## Purpose
Shows on the device that the "Line width" row draws guides at every Supernote pen size and at 0.05 and 0.075, that each size is as wide as the Supernote's pen of that size, that the plugin still finds and replaces its own wide lines, and that it never takes a wide guide for a mark or a panel edge.

## Setup
A note page with the comic template, on which Perspective Guides 1.2.0 has already drawn guides in one panel (untagged, at 100 units). The build from [[TASK-0079-Line-Width-Lists-Every-Pen-Size]] installed.

## Steps
1. Lasso the marks in the panel with the 1.2.0 guides and tap "Draw guides". Look at the rows, then tap "Line width".
2. Pick 1.0, set "Horizon: Thick" and "Old guides: Replace", and draw.
3. Beside a guide, draw a straight line with the Supernote pen at 1.0, and another at 1.5. Repeat with guides and pen lines at 0.1 and 2.0 in an empty panel.
4. In an empty panel, draw guides at 0.05, then at 0.075 in the next panel, then at 0.1 in the next.
5. Lasso the marks of step 2 again, this time with some of the 1.0 guides inside the lasso, and draw at 0.3.
6. In an empty panel, draw a cross in grey with the pen at 0.5, lasso it and draw guides. Then draw again in that panel with Replace.
7. Draw with 2.0 and "Horizon: Thick".
8. Open the fan screen from the toolbar, pick 0.5, and draw.

## Expect
- Step 1: a "Line width" row shows after "Line colour" and reads "0.05". The page lists 0.05, 0.075, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.5 and 2.0, with a tick on 0.05.
- Step 2: the 1.2.0 guides are gone. The new guides are wide, and the horizon is one size wider (1.5) and darker. The draw reports no failed lines.
- Step 3: each guide and the pen line of the same size look the same width; the 1.5 pen line matches the horizon.
- Step 4: the three panels show three different widths, thinnest first; 0.05 looks like the guides of 1.2.0.
- Step 5: the screen reports the same vanishing points as in step 2, so the guides in the lasso were not read as marks. The 1.0 guides are replaced by 0.3 ones.
- Step 6: the cross is read as a mark, and it is still there after the redraw.
- Step 7: the horizon is the same width as the 2.0 guides and darker.
- Step 8: the fan has a "Line width" row and draws its lines at 0.5.

## Not this check
- Which layers make panel edges: [[TST-0009-Panel-Edges-From-Several-Layers-On-Device]].
- The tag's form and Layer Tools reading it: [[TASK-0073-Guide-Lines-Carry-A-Tag]].
