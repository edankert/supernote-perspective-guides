---
type: "[[task]]"
id: TASK-0025
title: "Curved guides from a box with two or three vanishing points"
status: doing
phase:
owner: user:edwin
created: 2026-12-10
updated: 2026-12-17
source: ["Edwin, 2026-12-10: \"Why can you not create a curved solution from 3 points?\"", "Edwin, 2026-12-10: \"the expectation is to workout the vanishing points from the box and then later remove the box and do the drawing, the box is only there to get the guide lines.\""]
parent: "[[FEAT-0003-Curved-Guides]]"
effort: "M"
due: ""
depends: ["[[TASK-0023-Draw-Curves-And-Screen-Choices]]"]
blocks: ["[[TASK-0024-Run-Curved-Guides-On-Device]]"]
related: ["[[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]]", "[[TASK-0019-Vanishing-Points-From-A-Box]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]","[[TST-0004-Curved-Guides-On-Device]]"]
---

# Curved guides from a box with two or three vanishing points

With "Lines: Curved", a box drawn with the line tool should give curved guides, not the "curved guides need" message. The box is only scaffolding: Edwin draws it with a ruler to find the vanishing points, then removes it and draws with the curved guides. So the guides do not have to match the box's straight edges; they have to match the box's directions.

## How it works
- **The box's points are directions.** Each vanishing point of a box is where one set of the box's parallel edges meets. Three points from a corner are three directions at right angles. Two points from a level face are two level directions at right angles; the third direction is straight up.
- **Where the viewer looks, and how wide the view is.** Read the points as an ordinary (straight-line) perspective picture. With three points, the centre of view is the point where the three heights of their triangle meet (the orthocentre), and the focal length f comes from f squared = -(v1 - c) . (v2 - c). With two points, the centre of view is the panel's centre dropped onto the line through the two points (a level view), and f squared = |v1 - c| times |v2 - c|. Each point then gives a 3D direction (v - c, f), normalised.
- **The fish-eye picture.** Each 3D direction u is drawn at c + f times (angle between u and the view direction) along u's sideways direction (an equidistant fish-eye with the same f, so the picture matches the straight one near the centre of view). Directions more than about 170 degrees from the view direction are left out.
- **The guides.** For each of the three directions, its lines are the great circles through that direction and its opposite, turned evenly around it, sampled finely and projected. Each one is one many-point line (cut into pieces where it leaves the panel or meets template lines, as for the other curved guides). Each direction's lines meet at its vanishing point and again at the opposite point, which is usually off the page.
- **The horizon.** The great circle at right angles to the up direction is the horizon, drawn dark grey like every horizon. The up direction is the one `isVerticalPoint` calls vertical; with two points it is the third direction.
- **Which marks use this.** Two points that came from a box (the `boxes` list in the marks result), and any three points. Two points from X marks or crossed lines still give four-point, as now, and one point still gives fish-eye.

## Definition of Done
- [x] With Curved and three points, or two points from a box, the guides are the three curved families and a dark grey horizon described above.
- [x] Three points whose triangle has a right or blunt angle cannot come from a box with square corners; the screen says so ("These three points cannot be the corners of a square box; check the box's lines") and Draw is disabled.
- [x] The screen message for other marks with Curved names the box too: curved guides need one point, two points on a horizon, or a box.
- [x] Unit tests: the centre of view and f are found from three points made from known directions; each family's curves pass through its vanishing point; the curves near the centre of view nearly match the straight guides; a blunt triangle gives the message; two box points give an upright family and a straight horizon through the centre of view.
- [x] A drawing takes no more than about 6 s: the number of curves per direction is capped so the total stays near 60 elements.
- [x] `npm test`, `npx tsc --noEmit` and eslint pass; the plugin is built with `npm run build:plugin` and installed with `npm run install:device`, and Edwin is told the new version. Evidence: 195 passed, tsc and eslint clean (re-run in the main session), built and installed as 0.0.22 with a matching md5, and Edwin was told on 2026-12-10.

## Outcome
Built 2026-12-10, installed as version 0.0.22; the device check is still to do, so the task stays `doing`. The maths is `boxView` and `boxGuides` in `src/guides.ts`; `curvedGuides` calls it for any three points and for two points from a box (new `box` option). `src/plan.ts` has `NOT_A_BOX_MESSAGE`, a `fromBox` flag on `GuidesInput`, and a `fromBox` argument on `guidesScreenState`; `App.tsx` passes the flag through.

Evidence for the boxes above: `npm test` 195 passed, 0 failed (new tests in `__tests__/guides.test.ts` and `__tests__/plan.test.ts`); `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` are clean. A three-point box draws 39 curves and a two-point box 40 (at most 20 per direction plus the horizon, then cut at the panel), about 3 s at the measured 63 ms per element plus 1.1 s. Renderings: a local picture (not kept) and a local picture (not kept).

Readings chosen:
- In the fish-eye picture a direction lands at c + f times its angle from the view direction, which is nearer the centre than the straight vanishing point. The families meet there, not at the box's straight points.
- Two box points: the centre of view is clamped to between 10% and 90% of the way from one point to the other, because a square box needs it between them (the product-of-distances formula is only right there).
- The upright family starts at the plane holding the view direction, so one member is a straight line through the centre of view; the two level families start at the horizon.
- Two points from a box with one vertical point still get the "curved guides need" message.

## Next Actions
- 2026-12-17: the work is done and only the gate holds it: the validator (VERIFY-ACCEPTANCE) will not accept `done` until TST-0004, the linked device check is settled. Set it to done when that check is run.

Handoff (2026-12-10): built and installed as 0.0.22; waiting for Edwin to try a box with "Lines: Curved" on the device (TST-0004, TASK-0024). Edwin's words: "the box is only there to get the guide lines." Renderings show gently curved guides, because the bend comes from the box's own view width; a curve-strength setting is a possible follow-up if Edwin wants a stronger bend.

Device run (2026-12-10, 0.0.23, Probe note page 4, screenshot only; page 2 not seen because page turns do not work over adb): Edwin is "not sure". Seen: the curves from a box meet inside the box's own points (panel 3: at x 541 and 1125 where the box's edges meet at x 433 and 1180, in screenshot units), so the box's edges do not follow the guides; the three-point box in panel 4 gives a crowded picture that stops at a hard curved edge. Proposed fix, sketched off the device in a local picture (not kept): fit the curved view so the curves meet exactly at the box's points (solve the centre of view and scale for the curved projection itself, not for a straight-line picture), and let the strength choice pick how strongly the projection bends (circle arcs for the gentle setting). Waiting for Edwin to say what bothered them and whether to build the fix.

Page 2 (screenshot after Edwin turned to it): panel 1 (two crosses on a horizon, four-point) and panel 2 (one cross, fish-eye) look as designed. Panel 3 (two X marks close together on a tilted line, four-point) covers only the space around the two points; to the right of them only upright curves continue. Panel 4 (three crosses in a blunt triangle) drew nothing: TASK-0025 rejects a blunt triangle because a straight-line picture cannot hold it. The pinned fit solves this case exactly with circle arcs and with the even-spacing projection (a local picture (not kept)); the stronger equal-area projection found no fit. With the curves pinned to the marked points, the points alone decide how much the view bends, so the "Curve strength" choice would have little left to do.
