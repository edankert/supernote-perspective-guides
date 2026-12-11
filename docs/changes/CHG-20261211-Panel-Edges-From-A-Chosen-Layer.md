---
type: "[[change]]"
id: CHG-20261211-Panel-Edges-From-A-Chosen-Layer
title: "Guides fill the panel the page shows, with panel edges read from a layer you choose"
status: merged
owner: user:edwin
created: 2026-12-11
updated: 2026-12-11
source: ["Edwin, 2026-12-11: how comic pages are made today (quoted in FEAT-0006)", "Edwin, 2026-12-11: \"I think we really want to set the layer here.\"", "Edwin, 2026-12-11, on 1.0.5: \"the order is correct, sketch lines are ignored\""]
commit: ""
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0006-Panels-Drawn-On-The-Page]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0040-Panel-Edges-From-The-Page]]", "[[TASK-0043-Stop-At-Chooses-A-Layer]]", "[[TST-0007-Drawn-Panels-On-Device]]", "[[RISK-0008-Panel-Found-From-The-Page-May-Be-Wrong-Or-Slow]]"]
---

# Guides fill the panel the page shows, with panel edges read from a layer you choose

## Summary
Guides now stop at the panel you see on the page, not only at the template's boxes. A new "Panel edges" row on the guides screen picks the layer whose straight lines split a template box and whose white strokes merge two boxes. It is installed on the device as version 1.0.5.

## Impact
- No screen changed as a separate surface note: this project has no SUR-* notes. On the guides screen, the row that was "Stop at" is now "Panel edges". It shows the current choice with a ›, and tapping it opens a "Panel edges" page with a ‹ back. The page lists the page's layers top first (the layer the guides go on and any layer named "Guides" are left out), then "Template only", then "None". It starts on Main Layer when the page has one, and the last choice is remembered by layer name. The choice "All layers below" is gone, and the row has its description back.

What each choice does:
- A layer name: the panel's edges are the template's boxes plus the straight lines on that layer. White strokes on that layer clear edges in drawing order. A white stroke's width is its thickness divided by 96, in page pixels. Lines on other layers do nothing.
- Template only: the template's own boxes.
- None: the guides cover the whole page.

Lassoed marks are never edges, so a mark within 4 px of a page line is skipped. Freehand dark strokes are never edges, because Edwin draws panel lines as straight lines. Drawing again removes old guides only inside the found panel, so the other half of a split box keeps its guides. The report names where the panel came from, for example "from the template and Main Layer".

- A draw reads the page's strokes once, and the panel-shape step is faster. A draw after the template read took about 27 s on 1.0.6 and about 19 s on 1.0.8. What is left is the device's insert (8 s), fetch (6 s) and delete (3 s). The first draw after the plugin starts still reads the template, about 24 s.
- "Draw guides" is no longer greyed out after a draw (1.0.10, [[ISS-0002-Draw-Guides-Greyed-Out-On-Second-Use]]). The plugin calls `setLassoBoxState(2)` before closing the screen. The cause is not certain, because the call answers code 904: the lasso is already gone.
- The device log now carries PGTIME lines (time per step of a draw) and PGBUTTON lines (the button's state).

The README describes the new row. On the device (Edwin, 2026-12-11, 1.0.5) the guides filled a split half and a joined panel as expected and ignored a straight line on the Sketch layer. Only part of [[TST-0007-Drawn-Panels-On-Device]] has been run; its Evidence lists the steps not run, among them drawing again in one half.

## Documentation Coverage (All Types Considered)
- features: updated
- requirements: not-applicable
- tasks: updated
- issues: not-applicable
- tests: updated
- workflows: not-applicable
- decisions: not-applicable
- risks: not-applicable
- changes: new
- snapshot: updated

## Follow-ups
- [ ] Run the rest of TST-0007 with Edwin (TASK-0041).
- [ ] Record the draw time on a busy page for RISK-0008 (TASK-0041).
