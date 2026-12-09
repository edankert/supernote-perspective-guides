---
type: "[[feature]]"
id: FEAT-0002
title: "Two- and three-point perspective"
status: planned
phase:
owner: user:edwin
created: 2026-12-09
updated: 2026-12-09
source: ["Edwin, 2026-12-09: \"Mark it as done, I have reviewed. Next steps\""]
goal: "The user places vanishing points on the page and the plugin draws 1-, 2- or 3-point perspective guides from them."
requirements: []
tasks: ["[[TASK-0006]]", "[[TASK-0007]]", "[[TASK-0008]]", "[[TASK-0009]]", "[[TASK-0010]]", "[[TASK-0011]]", "[[TASK-0012]]", "[[TASK-0013]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[FEAT-0001-One-Point-Prototype]]", "[[FEAT-0003-Fish-Eye-Perspective]]"]
---

# Two- and three-point perspective

## Goal
The user places vanishing points on the page and the plugin draws 1-, 2- or 3-point perspective guides from them. The prototype ([[FEAT-0001-One-Point-Prototype]]) proved on a Supernote how a straight line is stored and how fast lines go in; this feature builds on that.

## Proposed direction (not yet confirmed by Edwin)
This is the recommendation given to Edwin on 2026-12-09. He has not confirmed it, so the tasks are ordered so that the parts that hold under any choice come first.
1. **Placing points by drawing marks.** The user draws marks with the device's shape tool, lassos them and taps the plugin's lasso button. A small circle is a point at its centre, on the page only. Two straight lines are a point where they cross, on or off the page. For 2-point, a horizon line plus one receding line per point.
2. **Off-page points.** The N lines are spread over only the angles that reach the target rectangle, instead of one every 360/N degrees.
3. **Panels.** A rectangle drawn with the shape tool, inside the lasso selection, limits the guide lines to that rectangle. The lasso's own bounding box is not the panel.
4. **A layer for guides.** Guides go on a layer of their own so they can be hidden or deleted together. Batch insert (`insertElements`) is tried for speed.
5. **Fish-eye** is a separate later feature, [[FEAT-0003-Fish-Eye-Perspective]].

In scope as well, from the original scope: vertical lines for 1- and 2-point, and a third vanishing point for 3-point.

Out of scope: fish-eye perspective; dragging points on a picture of the page (the alternative to marks, unless Edwin chooses it); changing the toolbar "Perspective" button, which keeps drawing the prototype's fixed fan.

## Scope
Earlier ideas, kept for the record:
- How the user places vanishing points. One option: draw small circles, lasso them and tap the plugin's lasso button, which reads their centres. Another: drag points on a preview inside the plugin screen.
- Vanishing points off the page, which 2-point perspective usually needs.
- Vertical lines for 1- and 2-point; a third vanishing point above or below the page for 3-point.

Options discussed with Edwin on 2026-12-09, after the prototype first drew on the device. Edwin asked: "how can we influence where the points go and what do we do with points off the screen and what do we do with having this for only a section of the screen (for a panel)?" and then "And how do we handle fish eye?". Nothing below is decided yet.
- Placing a point: the user draws marks with the device's own shape tool, lassos them and taps the plugin's lasso button. A small circle marks a point on the page; its centre is the vanishing point. Two straight lines mark a point anywhere, on or off the page: the plugin extends them, and where they cross is the vanishing point. A horizon line plus one receding line per point gives 2-point perspective. The other option is dragging points on a picture of the page inside the plugin screen (`generateNotePng`), with a margin around it for off-page points.
- Points off the page: the line maths already works for a point off the page, because each line is cut off at the edge. The problem is spacing. Lines go out every 360/N degrees, so a far-away point gets only one or two lines across the page. The fix is to spread the N lines over only the angles that reach the page or panel, or to space them evenly along its far edge.
- Panels: lasso a rectangle drawn with the shape tool, and cut the lines off at that rectangle instead of the page edge (`clipToPage` generalised to any rectangle). The lasso box itself is not the panel, because the lasso may also include vanishing-point marks outside it.
- What the prototype measured ([[TST-0002-Fan-Draws-On-Device]], 2026-12-09): inserting one line takes about 300–360 ms, so 48 lines take about 17 seconds. Undo removes one line per tap, so a fan cannot be undone in one step. A line drawn with the shape tool is stored as `straightLine` with two points, exactly like an inserted one, so marks the user draws can be read back as lines. Two ideas follow: draw guides on their own layer so they can be hidden or deleted together, and try `insertElements`, which takes many strokes in one call, to see whether it is faster.
- Fish-eye (curvilinear) perspective: moved to its own feature, [[FEAT-0003-Fish-Eye-Perspective]], with the notes that were here.

## Acceptance
- On a Supernote, lassoing one small circle drawn with the shape tool and tapping "Draw guides" draws a one-point fan from the circle's centre plus vertical lines, all ending at the page edges.
- Lassoing two straight lines that cross off the page and tapping "Draw guides" draws a fan from their crossing point in which every one of the chosen number of lines crosses the page.
- Lassoing a horizon line and two lines that cross it draws 2-point guides: the horizon, a fan from each crossing point, and vertical lines.
- Marks that give three points draw a fan from each of the three points.
- When the lasso also holds a rectangle drawn with the shape tool, every guide line lies inside that rectangle.
- The guides land on a layer of their own; hiding or deleting that layer in the device's layer panel removes all of them at once.
- Marks that give no point, parallel lines, or more than three points show a sentence saying what is wrong, and draw nothing.
- `npm test` passes, with unit tests for reading marks, the rectangle clip, the line spreading and each guide set.

## Verification

## Open questions
- How does the user mark a third vanishing point that is off the page? Choices: (a) only a circle, so the third point must be on the page; (b) two steep lines (steeper than 45 degrees) always pair up into the third point; (c) the plugin screen asks which lines belong to which point. Until Edwin answers, only (a) is built.
- Is placing points by drawing marks the method to build, or dragging points on a picture of the page inside the plugin screen? The tasks assume marks.

## Links
- Prototype: [[FEAT-0001-One-Point-Prototype]]
- Plan: `docs/features/two-and-three-point/plan/PLAN.md`
- Tasks: [[TASK-0006-Vanishing-Points-From-Marks]], [[TASK-0007-Device-Probe-Shapes-And-Layers]], [[TASK-0008-Clip-And-Spread-Lines]], [[TASK-0009-Guide-Sets-For-Two-And-Three-Points]], [[TASK-0010-Draw-Guides-Lasso-Button]], [[TASK-0011-Guides-On-Own-Layer]], [[TASK-0012-Run-Guides-On-Device]]
- Tests: [[TST-0003-Guides-From-Marks-On-Device]]
- Risks: [[RISK-0002-Line-Insert-Speed]], [[RISK-0003-New-SDK-Calls]]
- Later: [[FEAT-0003-Fish-Eye-Perspective]]
