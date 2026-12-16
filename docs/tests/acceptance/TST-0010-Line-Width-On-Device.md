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
---

# Line width on a Supernote

## Purpose
Shows on the device that the "Line width" row draws guides at three widths, that the plugin still finds and replaces its own wider lines, and that it never takes a wide guide for a mark or a panel edge.

## Setup
A note page with the comic template, on which Perspective Guides 1.2.0 has already drawn guides in one panel (untagged, thinnest pen). The build from [[TASK-0079-Line-Width-Row-Thin-Medium-Thick]] installed.

## Steps
1. Lasso the marks in the panel with the 1.2.0 guides and tap "Draw guides". Look at the rows.
2. Set "Line width" to Thick, "Old guides" to Replace, and draw.
3. Lasso the same marks again, this time with some of the Thick guides inside the lasso, and draw with Medium.
4. In an empty panel, draw a cross in grey with the pen at its third width step, lasso it and draw guides.
5. Draw again in that panel with Replace.
6. Open the fan screen from the toolbar and draw with Thick.

## Expect
- Step 1: a "Line width" row shows after "Line colour", set to Thin, with the line "How wide the guides are drawn. Thin stays out of the way of the drawing."
- Step 2: the 1.2.0 guides are gone, and the new guides are clearly wider. With "Horizon: Thick" the horizon is wider still than the Thick lines (pen width 400), and darker. The draw reports no failed lines.
- Step 3: the screen reports the same vanishing points as in step 2, so the Thick guides in the lasso were not read as marks. The Thick guides are replaced by Medium ones, and the horizon is Thick.
- Step 4: the cross is read as a mark.
- Step 5: the cross is still there after the redraw.
- Step 6: the fan has a "Line width" row and draws Thick lines.

## Not this check
- Which layers make panel edges: [[TST-0009-Panel-Edges-From-Several-Layers-On-Device]].
- The tag's form and Layer Tools reading it: [[TASK-0073-Guide-Lines-Carry-A-Tag]].
