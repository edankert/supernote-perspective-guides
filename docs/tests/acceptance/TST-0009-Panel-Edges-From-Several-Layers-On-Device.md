---
type: "[[test]]"
id: TST-0009
title: "Panel edges from several layers on a Supernote"
status: draft
owner: user:edwin
created: 2026-12-16
updated: 2026-12-16
source: ["Edwin, 2026-12-16: \"Create the following features: We need to be able to select the layers (including the template layer) used for the panels. This also means that we need to be able to ignore the template layer as well. We need to be able to specify the thickness of the lines (this needs to be standardised across the plugins).\""]
scope: feature
level: acceptance
entrypoint: "Draw guides lasso button, Panel edges row"
command: ""
last_verified: ""
covers: ["[[FEAT-0009-Panel-Edges-From-Several-Layers]]"]
issues: []
tasks: ["[[TASK-0077-Run-Panel-Edges-From-Several-Layers-On-Device]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0007-Drawn-Panels-On-Device]]"]
area: "Panels"
after: ["[[TST-0007-Drawn-Panels-On-Device]]"]
readiness_for: {supernote: {kind: decision, reason: "Not part of the 2026-12-17 tablet run: FEAT-0009 is not built yet, so 1.2.0 has nothing to test here.", result: excused}}
---

# Panel edges from several layers on a Supernote

## Purpose
Shows on the device that the "Panel edges" page can tick several layers and the template, that the guides stop at lines on every ticked layer and at none on unticked ones, and that leaving the template out skips reading it.

## Setup
A note page with the comic template of four horizontal panels, and three layers: Main Layer, a second layer called "Panels 2", and "Sketch" at the top. The build from [[TASK-0076-Panel-Edges-Page-With-Ticks]] installed.

## Steps
1. Draw two crosses on Sketch inside the second template box. Lasso them and tap "Draw guides". Open "Panel edges".
2. Look at the page: Sketch, Panels 2, Main Layer (top first), then "Background Layer". "Background Layer" and "Main Layer" are ticked. Tap ‹.
3. On Panels 2, draw a straight line splitting the second box. Draw again with the starting choice.
4. Open "Panel edges", tick "Panels 2", go back, and draw again.
5. Untick "Background Layer", go back, and draw again.
6. On Main Layer, draw a closed box from four straight lines across two template boxes. Put a cross inside it on Sketch, lasso it and draw with only "Main Layer" ticked.
7. On Main Layer, paint white over part of the line on Panels 2. Draw with "Background Layer", "Main Layer" and "Panels 2" ticked.
8. Untick everything and draw.

## Expect
- Step 2: the layers are listed in the order of the Layers panel, and taps tick and untick without closing the page.
- Step 3: the guides cross the line on Panels 2, because Panels 2 is not ticked.
- Step 4: the guides stop at the line on Panels 2, and the "Panel edges" row reads "Background Layer, Main Layer, Panels 2" or a shortened form such as "Background Layer + 2 layers".
- Step 5: no "Reading the template" step shows, and the guides cross the template's box lines.
- Step 6: the guides fill the drawn box and cross the template line inside it.
- Step 7: the white on Main Layer does not open the line on Panels 2, because Panels 2 is above Main Layer.
- Step 8: the row reads "None" and the guides cover the whole page.

## Not this check
- That a single layer behaves as in 1.2.0: [[TST-0007-Drawn-Panels-On-Device]].
- The width of the guide lines: [[TST-0010-Line-Width-On-Device]].
