---
type: "[[feature]]"
id: FEAT-0007
title: "Floor grid in perspective, and upright lines at right angles to a tilted horizon"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: "2026-12-17"
verification_waiver: "The criterion that a floor grid adds at most about 3 s to a draw at 24 lines was not timed. Edwin, 2026-12-15: \"skip the measurement, the times with the floor grid on does not seem to be excessive.\" Estimate from the tablet log: about 1 to 2 s."
waiver_expires: 2027-03-15
source: ["Edwin, 2026-12-12, answering \"Which of the missing perspective features should be filed as features with tasks?\": \"I think we need to be able to create a floor grid in perspective first and fix the tilted up-rights together. Some of the other items are not necessarily guides and might need a different plugin? Can you group these into extra guide functionality and drawing aides?\""]
goal: "The guides screen can draw lines across the floor that get closer together toward the horizon, and upright lines that stay at right angles to the horizon when the horizon tilts."
requirements: []
tasks: ["[[TASK-0052-Uprights-At-Right-Angles-To-A-Tilted-Horizon]]", "[[TASK-0053-Floor-Grid-Maths-From-The-Vanishing-Points]]", "[[TASK-0054-Floor-Grid-Row-And-Draw]]", "[[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]]", "[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]", "[[TASK-0057-Floor-Grid-Lines-Reach-The-Horizon]]", "[[TASK-0058-Bigger-Floor-Tiles-At-One-Even-Spacing]]", "[[TASK-0059-Lines-Across-Over-One-Fan-Denser-Near-The-Horizon]]", "[[TASK-0060-Lines-Across-Start-At-The-Same-Height-For-One-And-Two-Points]]", "[[TASK-0061-Arcs-Across-For-Fish-Eye-Guides]]", "[[TASK-0062-Fish-Eye-Arcs-Across-Reach-The-Bottom-Corners]]", "[[TASK-0063-Floor-Grid-For-The-Four-Point-Curved-Grid]]", "[[TASK-0066-Fish-Eye-Spokes-Denser-Near-The-Horizon-And-Tilted-Horizon]]", "[[TASK-0071-No-Tilt-Sentence-When-The-Tilt-Is-Not-Drawn]]", "[[TASK-0072-Fish-Eye-Tests-Pass-On-Node-20]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: ["independent-reviewer (clean context, reviewer 1)", "independent-reviewer (clean context, reviewer 2)", "independent-reviewer (clean context, round 2)"]
review_date: 2026-12-15
review_verdict: approved
review_round: 2
related: ["[[FEAT-0002-Two-And-Three-Point]]", "[[FEAT-0003-Curved-Guides]]", "[[FEAT-0004-Guides-Screen-Redesign]]", "[[TASK-0018-Vertical-Lines-On-Off]]", "[[TASK-0020-Always-A-Horizon-Line]]", "[[RISK-0002-Line-Insert-Speed]]"]
---

# Floor grid in perspective, and upright lines at right angles to a tilted horizon

## Goal
The guides screen gets two things artists use to keep a scene in scale. First, a floor grid: lines across the floor at equal floor steps, which get closer together toward the horizon, so figures and objects can be placed at a consistent size. Second, upright lines that tilt with the horizon: when the camera is tilted, the lines for walls and door frames stay at right angles to the horizon instead of staying straight up the page.

> [!quote] As reported (Edwin, 2026-12-12, answering "Which of the missing perspective features should be filed as features with tasks?")
> I think we need to be able to create a floor grid in perspective first and fix the tilted up-rights together. Some of the other items are not necessarily guides and might need a different plugin? Can you group these into extra guide functionality and drawing aides?

Edwin's "together" is read as one feature for both. His other suggestions are grouped in chat, not filed (see Out of scope).

## What happens today
- **No depth in the spacing.** Each fan's lines are spread evenly by angle (`fanOverRect` in `src/perspective.ts`), and the upright lines are spread evenly across the panel's width (`verticalLines` in `src/guides.ts`). Nothing on the page shows how far away a spot on the floor is, so two figures drawn at the same size can be at different distances.
- **Upright lines under a tilted horizon.** With two level vanishing points at different heights, the horizon through both tilts (`horizonLine` in `src/guides.ts`). Since [[TASK-0052-Uprights-At-Right-Angles-To-A-Tilted-Horizon]] (run on the device on 2026-12-15) the upright lines lean with it (`uprightLines`).
- **One point cannot give a tilted horizon.** With one point, the horizon is always a level line through it (`levelLine`), so a tilted one-point shot cannot be set up.

Already true, and used below: a cross (two short lines crossing, read by `takeXMarks` in `src/marks.ts`) gives one vanishing point. A box drawn in perspective gives two or three. Every guide is inserted as a straight-line element. The plugin cannot snap the pen; it can only read lassoed marks and add lines.

## Scope
In scope:
- **Tilted uprights, two points.** With two level vanishing points at different heights and "Vertical lines: On", the upright lines are drawn at right angles to the horizon ([[TASK-0052-Uprights-At-Right-Angles-To-A-Tilted-Horizon]]).
- **Tilted horizon, one point.** When the only vanishing point comes from a cross whose flatter bar leans, the horizon leans with that bar, and the fan and upright lines follow ([[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]]).
- **Floor grid maths.** Lines across the floor by equal floor steps, worked out from the vanishing points alone, with no drawn tile ([[TASK-0053-Floor-Grid-Maths-From-The-Vanishing-Points]], [[TASK-0059-Lines-Across-Over-One-Fan-Denser-Near-The-Horizon]]).
- **A "Floor grid" row on the guides screen**, and the grid drawn with the other guides ([[TASK-0054-Floor-Grid-Row-And-Draw]]). Since build 1.1.6 the row also shows for fish-eye guides, which draw arcs across ([[TASK-0061-Arcs-Across-For-Fish-Eye-Guides]]).
- **The device run** with Edwin ([[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]).

Out of scope:
- A drawn tile as a mark that sets the grid's position or tile size. Edwin asked whether it is needed at all (answer 1 below).
- Using a box's footprint as a tile. A box only supplies vanishing points (answer 2 below).
- Grids on walls, grids for four or more points, and tilted uprights for four or more points. Curved guides get the grid for one vanishing point (fish-eye) and for the 4-point grid; curved guides from a box or from two directions ("2-point") do not.
- Edwin's other suggestions, which he asked only to have grouped; they are answered in chat and not filed. `ROADMAP.md` lists them under its two "Later" headings, as Edwin sorted them on 2026-12-12: divide and repeat a face, a guide through a chosen point, ellipses, camera setups without marks, slope points (vanishing points for ramps and roofs), a distortion circle, and a shade per vanishing point.

## Agreed design (2026-12-12)
Edwin answered the three open questions on cockpit card 0ea4b8537e36. His answers are recorded word for word in [[TASK-0052-Uprights-At-Right-Angles-To-A-Tilted-Horizon]] under "Decision record" and quoted under "Answered questions" below. This section has two kinds of content, and each item says which it is:
- **Edwin's decision:** settled by his answer. Changing it needs Edwin.
- **Planner's choice:** a reading built on his answer by the agent that planned this feature. Each is a first guess that Edwin can overrule after the device run. None of them blocks work.

### Device run, 2026-12-15
Edwin ran the device run on the tablet and raised one point. His words: "Both the stay awake and tghe floor-grid have been run on the tablet, so remove any references to this. Do not change the cross rule, mark for future. ... I have done the device run." The point is the cross length: a long leaning line with one line across it gives no tilt ([[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]], [[ISS-0004-A-Long-Leaning-Horizon-Line-Gives-No-Tilt]]). 1.2.0 keeps the 250 px rule and the point is kept for a later version. He overruled none of the planner's choices below: the 1.5 fan factor, power 2.2, the 8 px stop, the first arc a third of the floor height above the far corner, the 30-degree limit for an X, whole-degree rounding and the ceiling fallback all stand. He gave no result per step, and the tablet's log holds no full floor-grid draw at 24 or 96 lines, so the draw time of a floor grid is still not measured ([[RISK-0002-Line-Insert-Speed]]).

### Floor grid
- **Edwin's decision: no drawn tile.** The grid is worked out from the vanishing points alone, with a default spacing.
- **Edwin's decision: a box is only a guide.** A box supplies vanishing points like any other mark. The grid ignores the box's footprint.
- **Edwin's decision: one grid**, on the floor side of the horizon (below it on the page, when the horizon is level).
- **Edwin's decision: the "Number of lines" row sets the spacing.** Edwin asked "how does the person specify the size?". The existing row answers that without a new control: more lines give lines across that are closer together. Builds 1.1.1 to 1.1.3 turned the row into a tile size; build 1.1.5 has no tile any more.
- **Edwin's decision: the lines from a vanishing point are the same with "Floor grid" on or off**, and closer together toward the horizon (cockpit card eda01aef0595, answer 1: "This is to provide the extra guidance near the horizon"). This holds for every straight guide, not only the grid. A vertical point keeps its even fan.
- **Edwin's decision: the lines across are equal steps on the floor** (answer 2). Each one is one step farther away, so they crowd toward the horizon. They run out below the horizon and the fan goes on. Edwin also asked for the first gap to be doubled.
- **Edwin's decision: with two vanishing points the grid adds the lines across too** (answer 3). They mark equal distance, so figures standing on one line are the same size.
- **What build 1.1.5 does.** "Floor grid: On" only adds lines across the floor, parallel to the horizon, for one and for two points, on the ceiling side when the horizon is below the whole panel. No fan line is dropped and no line runs to a vanishing point as a tile edge ([[TASK-0059-Lines-Across-Over-One-Fan-Denser-Near-The-Horizon]]). The lines across stop where one comes within 8 px of the one before.
- **Planner's choice: the fan.** The fan factor is 1.5 times "Number of lines", but the 4 lines within 1.2 degrees of the horizon are always dropped. Measured in the review: a point inside the panel gets 32 lines at 24 (1.33 times), a point outside about 29 (1.2 times). The lines are spread so the gaps grow from about 2 degrees at the horizon to about 20 straight away from it (`fanTowardHorizon` in `src/perspective.ts`, power 2.2). Edwin saw this in a picture, not on the device. The 1.5 factor, the power 2.2 and the 8 px stop are each one constant to tune after the device run.
- **Edwin's decision: the first line across is at the same height for one and for two points** (cockpit card 2badf70328be, "Same height for both"). In build 1.1.4 it sat about half way from the panel's far edge to the horizon with two points and about a third of the way with one, and Edwin asked "why does the floor horizontal lines start higher on the two point?". Now only "Number of lines" sets it: the step between lines is `min(12 / count, 1)`, so at 24 lines the first line is a third of the way, at 96 lines a ninth, and at 12 lines or fewer half way. The constant 12 was shown to him in the card's option text. The step no longer depends on the vanishing points' positions, a tile or a viewing distance ([[TASK-0060-Lines-Across-Start-At-The-Same-Height-For-One-And-Two-Points]]).
- **Edwin's decision: the fish-eye guides get the floor grid too.** He saw a picture of curved guides with the arcs across (section 4 of the proposal picture) and said (2026-12-12): "add the arcs across for the fish-eye guides."
- **What build 1.1.6 did.** The "Floor grid" row also showed for fish-eye guides (Lines: Curved, one vanishing point). Turned on, the evenly spread arcs across below the horizon were replaced by arcs through the circle's far left and right points, spaced by equal steps on the floor. The first arc touched the panel's bottom edge below the centre, so the bottom left and right corners had no arcs.
- **Edwin's report on build 1.1.6 (2026-12-12).** "The first arc is not correct since this curves this leaves a gap at the left and right bottom corners"
- **What build 1.1.7 does** ([[TASK-0062-Fish-Eye-Arcs-Across-Reach-The-Bottom-Corners]]). With "Floor grid" on in fish-eye guides, the arcs across start at the panel's far bottom corner, so the bottom left and right corners have arcs. The step on the floor is the same `min(12 / count, 1)` as the straight lines across. The first drawn arc is a third of the floor height above that corner at 24 lines, and the rest follow by equal steps on the floor. They stop where two come within 8 px. With the row off the fish-eye guides are unchanged. Edwin has not seen this on the device.
- **Planner's choice: the first arc a third of the floor height above the far corner.** It is the same share as the first line across in the straight grid. A first guess to tune on the device. The 75-degree limit of build 1.1.6 no longer exists.
- **Edwin's decision: the 4-point grid gets the floor grid too.** He asked "What is the story with the 4-point grid and arcs?", then "can you show a picture first?", and after the picture (cockpit card 535a67908ee6) said (2026-12-12): "yes, add it to the 4-point grid".
- **What build 1.1.8 does** ([[TASK-0063-Floor-Grid-For-The-Four-Point-Curved-Grid]]). The "Floor grid" row also shows for Curved guides with two vanishing points while "4-point" is chosen, and not with "2-point". Turned on, the arcs across below the horizon are spaced by equal steps on the floor, by the same rule as the fish-eye guides since build 1.1.7, measured from the horizon through the two points, so a tilted pair works. Arcs across beyond the circle through the two points stay evenly spread, because that circle is where the floor reaches the viewer's feet. A panel wholly above the horizon gets the same on the ceiling side. With the row off the 4-point grid is unchanged. Edwin has not seen this on the device.
- **Edwin's report on build 1.1.10 (2026-12-12), in his words.** "The curved option does not seem to have taken in the other updates we have done for the straight version. - more lines closer to the horizon for the fan out lines and the horizon tilting - Also the curved spokes seem to be a little all over the place, some spokes curve one way and others another way."
- **What build 1.1.11 does** ([[TASK-0066-Fish-Eye-Spokes-Denser-Near-The-Horizon-And-Tilted-Horizon]]). Fish-eye guides (Lines: Curved, one vanishing point) spread their spokes by the straight fan's rule: a factor of 1.5 on "Number of lines", less the lines within 1.2 degrees of the horizon (about a third more in the end), closer together near the horizon, none within 1.2 degrees of it. At 24 lines that is 32 spokes where there were 20 evenly spread. One function, `fanDirections` in `src/perspective.ts`, gives the directions to the straight fan and to the spokes. The fish-eye guides also tilt with a leaning cross: the whole picture, floor arcs included, turns about the centre. With a level cross every arc is where it was. The bend rule of "Spokes: Bent" was unchanged in this build; build 1.1.12 changed it (next entry). Edwin has not seen this on the device.
- **What build 1.1.12 does** ([[TASK-0067-Bent-Spokes-Toward-The-Upright-Or-The-Horizon]], filed under [[FEAT-0003-Curved-Guides]]). Edwin asked "Can we have the option between A and B?" about which way bent spokes curve, so a new "Bend" row (To upright, To horizon) does both, and the "Spokes" text says a real lens keeps these lines straight. Edwin has not tried it on the device.
- **What build 1.1.13 does** ([[TASK-0068-Curves-From-Two-Points-Or-A-Box-Closer-Near-The-Horizon]], filed under [[FEAT-0003-Curved-Guides]]). Curved guides from two points or a box now put their curves closer together near the horizon, as the straight fan does. Edwin answered cockpit card c115b0319f96 with "Yes, same rule" (the card is answered and built). The number of curves per direction stays about the same; he has not tried the build on the device.
- **Planner's choice: curved guides from a box or from two directions get no row.** They have no arcs across.
- **Planner's choice: a ceiling grid when the floor is off the panel.** When the horizon is below the whole panel, the lines across go on the ceiling side instead.
- **History.** Build 1.1.1 dropped every fan line below the horizon and left an empty triangle. Build 1.1.2 skipped tile lines to reach the horizon ([[TASK-0057-Floor-Grid-Lines-Reach-The-Horizon]]), which Edwin rejected. Build 1.1.3 drew every tile line one tile apart ([[TASK-0058-Bigger-Floor-Tiles-At-One-Even-Spacing]]), and Edwin rejected it for the bare strip near the horizon. Build 1.1.4 replaced the tiles with lines across over one fan. Build 1.1.5 made the first line across the same height for one and two points. Build 1.1.6 added the floor grid for fish-eye guides ([[TASK-0061-Arcs-Across-For-Fish-Eye-Guides]]), after Edwin saw a picture and said yes. Build 1.1.7 started its arcs at the panel's far bottom corner ([[TASK-0062-Fish-Eye-Arcs-Across-Reach-The-Bottom-Corners]]), after he saw gaps in both bottom corners. Build 1.1.8 added the floor grid for the 4-point grid ([[TASK-0063-Floor-Grid-For-The-Four-Point-Curved-Grid]]), after he saw a picture and said yes. Build 1.1.9 added the "Old guides" row and build 1.1.10 the compact guides screen (both outside this feature's notes). Build 1.1.11 gave fish-eye guides the straight fan's spacing and the tilt ([[TASK-0066-Fish-Eye-Spokes-Denser-Near-The-Horizon-And-Tilted-Horizon]]), after he said the curved option had not taken in the straight version's updates. Build 1.1.12 added the "Bend" row for bent spokes ([[TASK-0067-Bent-Spokes-Toward-The-Upright-Or-The-Horizon]]), after he asked for the choice between A and B.
- **The row:** "Floor grid", Off or On, Off by default, remembered while the plugin runs. It shows for "Lines: Straight" when the marks give one or two level points, plus at most one vertical point, and for "Lines: Curved" with one vanishing point (fish-eye) or with two vanishing points and "4-point" chosen.
- **The maths** of the lines across is in [[TASK-0053-Floor-Grid-Maths-From-The-Vanishing-Points]], [[TASK-0059-Lines-Across-Over-One-Fan-Denser-Near-The-Horizon]] and [[TASK-0060-Lines-Across-Start-At-The-Same-Height-For-One-And-Two-Points]]. The tile edges to the vanishing points that the first note describes are no longer drawn.

### Tilted horizon with one point
- **Edwin's decision: the flatter bar of the cross sets the tilt.** No third line is drawn.
- **Edwin's decision: the exact lean, always.** In his words (2026-12-12): "On the level bar, you can see the degrees when drawing a line on the supernote, so use the exact drawn bar degrees always." There is no minimum: a bar drawn at 2 degrees tilts the horizon 2 degrees, and only a bar at 0 degrees is level.
- **Planner's choice: the lean is rounded to whole degrees.** The Supernote shows a straight line's angle in whole degrees while it is drawn. Rounding the measured lean the same way means a bar the Supernote showed at 0 degrees stays level, even when its two ends are a pixel apart in height.
- **Planner's choice: the 30 degree limit.** The bars of an X lean about 45 degrees, so a flatter bar leaning more than 30 degrees means an X and gives no tilt. This keeps the X marks people draw today on a level horizon. The number is a first guess, a named constant (`CROSS_TILT_MAX_DEG`) to tune on the device.
- **Planner's choice: the screen says so.** The text above the rows adds a sentence such as "Tilted horizon: 12 degrees." so the artist sees the tilt before a 20-second draw.
- **Planner's choice: only one point tilts this way.** The tilt applies only when the marks give exactly one vanishing point, from a cross. Two or more points keep today's horizon. The toolbar's fan screen ignores the tilt. Curved guides from one point (fish-eye) follow it since build 1.1.11 (see below); curved guides from two or three points have their own horizon and ignore it.

## Answered questions
1. **What tells the plugin where the floor grid goes and how big one tile is?** Edwin picked "Both: A drawn tile wins when there is one; otherwise the screen offers a tile size", and added: "Do we need this at all, can we not just assume a default spacing? Also, in the guides how does the person specify the size?" Read as: no drawn tile; a default spacing from the vanishing points; the "Number of lines" row sets the tile size (planner's choice).
2. **When the mark is a box, which plane gets the grid?** Edwin picked "The ground under the box (proposed)", and added: "Probably but this is not really necessary, since the box is only there as a guide?" Read as: the box gives only vanishing points; one grid on the floor side of the horizon; the box's footprint is not used.
3. **How do you mark a tilted horizon when there is only one vanishing point?** Edwin picked "A long line through the cross (proposed)", and added: "Why a third line, why not use the most horizontal line in the cross as the tilt?" Read as: no third line; the flatter bar of the cross sets the tilt. Edwin then added, on 2026-12-12: "On the level bar, you can see the degrees when drawing a line on the supernote, so use the exact drawn bar degrees always." Read as: no minimum lean; only the 30-degree limit for an X remains (planner's choice).

## Assumptions
These readings are not in Edwin's words. Each is the one the request most directly supports; the implementer builds it unless Edwin says otherwise. The planner's choices under "Agreed design" are assumptions of the same kind.
- **The uprights follow the horizon that is drawn.** They are at right angles to the horizon line as drawn, however small the tilt. The two-point horizon is not snapped level today, so the uprights are not either.
- **Spacing of tilted uprights.** The same number of lines as today, spread evenly along the horizon's direction so that they cover the panel, each cut at the panel's edges.
- **The "Vertical lines" row keeps its name.** Its description says the lines lean with a tilted horizon. Renaming it to "Upright lines" is Edwin's call if the label reads wrong on the device.
- **The grid is off by default**, so a draw without it is exactly today's draw.
- **Three points.** With two level points and one vertical point, the grid uses the vertical point only to place the centre of view more accurately; it adds no third family.

## Acceptance
- With two level points at different heights and "Vertical lines: On", every upright line is at right angles to the drawn horizon (within half a degree), and they spread across the panel.
- With one point from an X, from a "+" whose flatter bar is at 0 degrees, or from two long lines, and with two points at the same height, the horizon is level and the guides are the same as today's.
- With one point from a "+" whose flatter bar leans any whole number of degrees from 1 to 30, the horizon runs through the point at that lean (within half a degree), the upright lines are at right angles to it, and the text above the rows names the tilt.
- The "Floor grid" row shows for "Lines: Straight" with one or two level points (and at most one vertical point), and for "Lines: Curved" with one vanishing point, or with two vanishing points and "4-point" chosen, and not otherwise. With the row "Off", the guides are the same as today's.
- With the row "On", the lines from the vanishing points are exactly those drawn with the row "Off", and the grid adds lines across the floor, parallel to the horizon, for one and for two points. They are widest apart near the viewer, get closer toward the horizon, and none crosses the horizon or leaves the panel.
- In every straight guide, the lines from a vanishing point on the horizon are closer together near the horizon, and a point on the horizon gets about a third more lines for a point in the panel and fewer for a point outside it than "Number of lines" (32 at 24 for a point in the panel, about 29 for a point outside).
- A higher "Number of lines" gives more lines from each vanishing point. The first gap between the lines across is the same (half the way to the horizon) at 4, 8 and 12 lines and gets smaller only above 12 (`acrossStep` is `min(12 / count, 1)`), and at 24 lines the first line across is a third of the way from the panel's far edge to the horizon for one and for two points.
- Drawing again in the same panel replaces the old grid with the guides.
- With "Lines: Curved" with one point and the row "On", the evenly spread arcs across below the horizon are replaced by arcs spaced by equal floor steps, widest apart near the viewer and closing up toward the horizon, starting at the panel's far bottom corner so both bottom corners have arcs; with the row "Off" the guides are as before.
- With "Lines: Curved", two points and "4-point", and the row "On", the arcs across below the horizon are spaced by equal floor steps and close up toward the horizon, also for a tilted pair; arcs across beyond the circle through the two points stay evenly spread; with "2-point" the row does not show; with the row "Off" the guides are as before.
- With "Lines: Curved" and one point, the spokes are closer together near the horizon and number about a third more than "Number of lines" (32 at 24), and with a leaning cross the horizon, arcs, spokes and floor arcs all lean with it; with a level cross the arcs are as before.
- At the default 24 lines, a floor grid adds no more than about 3 s to a draw on the device. Not met by measurement: this is an estimate from the tablet log of 2026-12-15, not a measurement. The log gives 92 to 129 ms per inserted line, and the reviewers counted 9 to 16 lines added by the floor grid at 24 lines, so about 0.8 to 2 s. The log holds no floor-grid draw, so the criterion stays open until a timed draw exists.

## Verification

**Done on 2026-12-15, with one criterion waived.** The 3-second draw-time criterion was not measured. Edwin waived it: "skip the measurement, the times with the floor grid on does not seem to be excessive." The estimate from the tablet log (92 to 129 ms per line, 9 to 16 lines added at 24) is about 1 to 2 s. The waiver runs until 2027-03-15.
TASK-0052 to TASK-0063 and TASK-0066 are built and unit-tested (build 1.1.13, which also holds TASK-0067 and TASK-0068; `npm test` on 2026-12-15: 544 passed, 10 suites). Unit tests run under [[TST-0001-Geometry-Unit-Tests]] (`npm test`); the device check is [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]], which Edwin ran on 2026-12-15 (see "Device run, 2026-12-15" under "Agreed design"). TASK-0052, TASK-0054, TASK-0055 and TASK-0056 are `done`. The independent review is recorded under "Review": round 1 requested changes, round 2 approved on 2026-12-15. The feature stays at `review` until the 3 second draw time is measured or Edwin waives it.

## Review
Round 1, 2026-12-15, two independent reviewers on one packet. Verdict: changes-requested. Both reviewers asked for changes. The code is right; three sentences in the criteria and design promised more than it draws, and one criterion has no measurement behind it.

- **Refuted: "about one and a half times Number of lines" (and "36 at 24").** The reviewers measured 32 lines at 24 for a point inside the panel (1.33 times) and about 29 (1.2 times) for a point outside. The 4 lines within 1.2 degrees of the horizon are always dropped, and a point outside the panel gets fewer. Fixed in the words: the criteria, the design bullet, README.md and REL-0003 now say about a third more lines for a point in the panel, fewer for a point outside it.
- **Refuted: "a smaller first gap between the lines across" for a higher Number of lines.** At 4, 8 and 12 lines the first gap is the same, half the way to the horizon. It gets smaller only above 12 (`acrossStep = min(12 / count, 1)`). Fixed in the words.
- **Not met: the 3 second draw time.** The tablet log gives 92 to 129 ms per inserted line (RISK-0002, TST-0008) and the reviewers' probes show the floor grid adds 9 to 16 lines at 24, so about 0.8 to 2 s. That is an estimate from the log, not a measurement, so the criterion carries the note and stays open.
- **Code fix owed:** [[TASK-0071-No-Tilt-Sentence-When-The-Tilt-Is-Not-Drawn]] changes the code. A round-2 review of that change follows, with one reviewer.
- **Noted, no action:** a single X just above the panel is a vertical point and gets no floor grid. A bar at 30.4 degrees tilts and one at 30.6 does not; that is the documented 30-degree rule. [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]] has no per-step results; Edwin's words were "I have done the device run."

### Round 2, 2026-12-15

One independent reviewer, on a packet that held round 1's review and the source diff since round 1. Verdict: approved. Three of round 1's four findings are fixed, and the fourth is an estimate that the note already records as one.

| # | Round 1 finding | Round 2 verdict | Evidence |
|---|---|---|---|
| 1 | The line count was worded as about one and a half times "Number of lines" | fixed | The criteria, the design bullet, README.md and REL-0003 now say about a third more for a point in the panel (32 at 24) and fewer for a point outside it. |
| 2 | The first gap between the lines across was said to get smaller with a higher "Number of lines" | fixed | The wording now says the first gap is the same at 4, 8 and 12 lines and gets smaller only above 12. |
| 3 | The 3 second draw time | still open, recorded correctly | The criterion says it is an estimate from the tablet log and that it stays open until a timed floor-grid draw exists. |
| 4 | [[TASK-0071-No-Tilt-Sentence-When-The-Tilt-Is-Not-Drawn]]: the screen named a tilt that is not drawn | fixed | The reviewer removed the guard and the new test failed; with the guard back the test passes. |

The reviewer's two other observations were about words and are fixed in notes: [[CHG-20261212-Floor-Grid-And-Tilted-Uprights]] still said one and a half times (36 at 24), and [[RISK-0002-Line-Insert-Speed]] still called the factor 1.5 without the drawn count.

The feature stays at `review`. It cannot reach `done` with the 3 second criterion open and unmeasured, because ticking a criterion the delivered system has not been shown to meet is a fake `done` (`QUALITY.md`). It needs either a timed floor-grid draw on the tablet at 24 lines, or a `verification_waiver` with a `waiver_expires` date from Edwin.

## Impact analysis
Checked: [[FEAT-0002-Two-And-Three-Point]] (`doing`), with [[TASK-0018-Vertical-Lines-On-Off]] and [[TASK-0020-Always-A-Horizon-Line]]; [[FEAT-0003-Curved-Guides]] (`doing`); [[FEAT-0004-Guides-Screen-Redesign]] (`doing`); [[FEAT-0006-Panels-Drawn-On-The-Page]] (`done`). No `REQ-*` or `ADR-*` exists in this repo. Tensions found:
- **FEAT-0002's acceptance says "vertical lines"** for one and two points. Tilted uprights change what those lines look like for two points at different heights, and for one tilted cross. This is the fix Edwin asked for, not a contradiction; FEAT-0002's wording can say "upright lines" when it closes.
- **TASK-0020 already calls a tilted horizon "right for a tilted camera"**, so tilting the uprights to match agrees with it.
- **FEAT-0003's four-point grid already tilts** its top and bottom points with the horizon. Tilted straight uprights make the straight and curved guides agree.
- **The cross's tilt reads a mark that already exists.** A "+" drawn slightly crooked today gives a level horizon; after [[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]] it gives a horizon tilted by the bar's lean, even 1 degree. That is a change in what existing marks draw, for one point only, and it is what Edwin asked for. The screen names the tilt before the draw, and an X (bars at about 45 degrees) stays level.
- **The grid only adds lines** when it is on (build 1.1.4 onward); no fan line is dropped. With the row off the grid changes nothing. Separately, build 1.1.4 changed every straight guide, row on or off: a vanishing point on the horizon gets about a third more lines than "Number of lines" when it is inside the panel (fewer when outside), closer together near the horizon.
- **Screen space (FEAT-0004).** One more row, shown only for straight guides with one or two level points.
- No phase conflict: no live feature uses phases, and this feature has none either.

## Risks
- [[RISK-0002-Line-Insert-Speed]]: each line is one more element at about 63 ms. In build 1.1.5 on a full page the straight grid adds 17 lines at 24 lines (about 1 s) and 30 at 96 lines (about 2 s). The denser fan adds about 10 lines per vanishing point on the horizon at 24 lines, row on or off. The fish-eye grid of build 1.1.7 adds 11 curves in a comic panel at 24 lines and 12 on a full page (about 0.7 s). The 4-point grid of build 1.1.8 adds 5 or 6 curves at 24 lines (about 0.4 s). Since build 1.1.11 a fish-eye draw has 12 more curves from its denser spokes (65 instead of 53 with the row off in a comic panel at 24 lines, about 0.8 s). The counts are in the risk note; the device run records the times.
- The rest of the risk scan found nothing: no new dependency (the grid is a few lines of pure maths, no library), no new setting outside the guides screen, no new path or artifact, and no security or licence exposure.

## Links
- Plan: `docs/features/floor-grid-and-tilted-uprights/plan/PLAN.md`
- Tasks: [[TASK-0052-Uprights-At-Right-Angles-To-A-Tilted-Horizon]], [[TASK-0053-Floor-Grid-Maths-From-The-Vanishing-Points]], [[TASK-0054-Floor-Grid-Row-And-Draw]], [[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]], [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]], [[TASK-0057-Floor-Grid-Lines-Reach-The-Horizon]], [[TASK-0058-Bigger-Floor-Tiles-At-One-Even-Spacing]], [[TASK-0059-Lines-Across-Over-One-Fan-Denser-Near-The-Horizon]], [[TASK-0060-Lines-Across-Start-At-The-Same-Height-For-One-And-Two-Points]], [[TASK-0061-Arcs-Across-For-Fish-Eye-Guides]], [[TASK-0062-Fish-Eye-Arcs-Across-Reach-The-Bottom-Corners]], [[TASK-0063-Floor-Grid-For-The-Four-Point-Curved-Grid]], [[TASK-0066-Fish-Eye-Spokes-Denser-Near-The-Horizon-And-Tilted-Horizon]]
- Tests: [[TST-0001-Geometry-Unit-Tests]], [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]]
- Code: `src/grid.ts` (new), `src/guides.ts`, `src/perspective.ts`, `src/marks.ts`, `src/plan.ts`, `App.tsx`

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-15 (user:edwin)
> 1.2.0 (versionCode 76) is installed on the tablet. Should I publish it now: push main, tag v1.2.0, create the GitHub release with the .snplg, and wait for CI?
> → Accept — option 1: Publish now: Push, tag v1.2.0, GitHub release, CI check, then mark REL-0003 released. You upload to InkHub.

> [!note] Answered in the bar, asked by agent:claude — 2026-12-16 (user:edwin)
> Composition guides (thirds, golden section and spiral, the squares from each end, dynamic symmetry, the armature): where should they go, and when?
> → Accept — option 1: Own plugin, later: Recommended. A future "Composition Guides" plugin in its own repo, written down now and built later. It reuses the panel finding and the Guides layer from Perspective Guides.

> [!note] Answered in the bar, asked by agent:claude — 2026-12-16 (user:edwin)
> 4 questions
> → Accept:
> 1. Panel edges from several layers (FEAT-0009): should white pen on a higher layer clear panel lines on the layers below it? → Yes, clears below: Recommended. Matches how the page looks: a line hidden under white is not a panel edge.
> 2. What should the template's line on the "Panel edges" page be called? → Background Layer: The name the Supernote's Layers panel uses for it.
> 3. Should the "Panel edges" page keep a separate "None" line? → No, untick all: Recommended. With nothing ticked the row shows "None" and the guides cover the whole page.
> 4. Line width (FEAT-0010): with the lines set to Thick, what should "Horizon: Thick" do? → One step wider: A fourth width above Thick, only for the horizon.

> [!note] Answered in the bar, asked by agent:claude — 2026-12-16 (user:edwin)
> 2 questions
> → Accept:
> 1. Where should the shared line-width standard for all drawing plugins (Thin 100, Medium 200, Thick 300, starting on Thin, as Figure Guides has) be kept? → Copy in each repo: The full text in every plugin repo; each copy must be kept the same.
> 2. Should Tone Fill's "Size" row follow the line-width standard? → No, keep Size: Recommended. Size sets line width and spacing together, so it is not a pure line-width row. Outlines it draws use the three widths. — We might need more sizes though ... review and suggest.

> [!note] Answered in the bar, asked by agent:claude — 2026-12-16 (user:edwin)
> Tone Fill's Size row (Fine, Medium, Coarse: lines 1, 2 or 4 px wide, dots 10, 16 or 24 px apart): which sizes should be added?
> → Accept — option 2: Very coarse + Very fine: Also Very fine: dots 7 px apart, closer to printed manga screentone. Lines can't get thinner than 1 px, so it changes only dots, and it needs about twice the dots of Fine (each dot is about 0.1 s to draw).; Would it make sense to redefine 1px line to very fine?

> [!note] Answered in the bar, asked by agent:claude — 2026-12-16 (user:edwin)
> Tone Fill's sizes with 1 px lines as Very fine: which scale? (lines px / dots px apart)
> → Accept — option 1: Fine becomes 1.5 px: Recommended. Very fine 1/7, Fine 1.5/10, Medium 2/16, Coarse 4/24, Very coarse 8/36. Only Fine's lines change; saved tones on Medium or Coarse look the same. A device check shows whether 1.5 px is visibly between 1 and 2.

> [!note] Answered in the bar, asked by agent:claude — 2026-12-16 (user:edwin)
> Where should knowledge shared by all your Supernote plugins live (device measurements such as pen sizes in pixels, SDK behaviour such as layers 0 to 3 and the 804 error for recognition notes, layer names like "Guides", tags on lines, the line-width standard)?
> → Accept — option 1: New shared docs repo: Recommended. A docs-only repo, e.g. ../supernote-plugins-common, with reference notes and shared decisions. Each plugin's notes link to it instead of keeping a copy; replaces the "copy in each repo" rule for the line-width standard.

> [!note] Answered in the bar, asked by agent:claude — 2026-12-17 (user:edwin)
> 2 questions
> → Accept:
> 1. FEAT-0005 (the 1.0.0 GitHub release) shipped and its device check passed. The two review rounds only found wording in the note that didn't match what shipped, and that wording is now corrected. Close it as done? → Close it: Recommended. Set FEAT-0005 to done, citing your decision after round 2.
> 2. What should come next? → Device checks first: Recommended. I update the three old tablet checklists (TST-0003, 0004, 0005) to today's screen. You run them in one session on 1.2.0. That closes FEAT-0002, 0003 and 0004 and 13 tasks.
