---
type: "[[task]]"
id: TASK-0022
title: "Work out curved guides and cut them, with unit tests"
status: done
phase:
owner: user:edwin
created: 2026-12-10
updated: 2026-12-10
source: ["Edwin, 2026-12-10: \"1. yes 2. curve them too\"", "Edwin, 2026-12-10: \"add the bend option too, straight by default\""]
parent: "[[FEAT-0003-Curved-Guides]]"
effort: "M"
due: ""
depends: []
blocks: ["[[TASK-0023-Draw-Curves-And-Screen-Choices]]"]
related: ["[[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Work out curved guides and cut them, with unit tests

This task builds the maths for curved guides, with no device code. Given the points, the panel and the choices, it returns the curves as lists of points, already cut at the panel and template lines. The rules are in [[FEAT-0003-Curved-Guides]], "Scope" and "Assumptions"; this note does not repeat them.

## Definition of Done
- [x] A pure function returns the fish-eye guides for a centre, a radius, a line count and a spoke style ("Straight" or "Bent"): spokes, and two families of arcs through the circle's left and right points and its top and bottom points. Each curve has 33 points; straight members may have two.
- [x] A pure function returns the four-point guides for two level points, the panel and a line count: arcs through the two points, arcs through the top and bottom points, and the straight horizon, marked as a horizon so it is drawn in dark grey.
- [x] Cutting works on many-point lines: each curve is cut where it meets a blocked cell or leaves the region that holds the marks, it is split into separate pieces there, and pieces shorter than about 20 px are dropped. Straight guides are cut exactly as before.
- [x] A pure function gives the screen's state from the number of points and the choices: whether "Spokes" and "Vertical lines" show, whether "Draw" is enabled, and the message for a wrong number of points.
- [x] Unit tests show that: every arc passes through its two end points and its middle point; each family has one straight member through the centre; bent spokes are straight along the axes and at 45 degrees and bow by about 8% of the radius at 22.5 degrees; a tilted pair of four-point points tilts the whole grid; a curve crossing a blocked band comes out as two pieces, and a short stub is dropped; `elementsInsideRects` keeps a many-point element that is wholly inside the panel and leaves one with a single point outside; the screen state is right for zero, one, two (level), two (one vertical) and three points, Straight and Curved.
- [x] `npm test`, `npx tsc --noEmit` and eslint pass, and the existing tests pass unchanged.

## Steps
- [x] Add the curve families and bent spokes, in `src/guides.ts` or a new pure module beside it.
- [x] Extend the cutting in `src/pixels.ts` (`cutSegment`) and `src/plan.ts` (`cutGuides`) to walk a many-point line one pair of points at a time.
- [x] Add the screen-state function in `src/plan.ts`, next to `STOP_AT_CHOICES`.
- [x] Write the tests in `__tests__/guides.test.ts`, `__tests__/pixels.test.ts` and `__tests__/plan.test.ts`.

## Notes
- `elementsInsideRects` already requires every point to be inside (`pts.every`), so it may need only a test, not a change.
- The probe ([[TASK-0021-Probe-Curves-From-Straight-Pieces]]) drew 17-point curves smoothly; 33 points follows the agreed design.

## Outcome
Done 2026-12-10. `fishEyeGuides`, `fourPointGuides`, `curvedGuides`, `arcThrough` and `clipCurve` are in `src/guides.ts`; `cutPolyline` is in `src/pixels.ts`; `cutCurves`, `guidesScreenState` and `guidesInput` are in `src/plan.ts`. Tests: `npm test` 181 passed, 0 failed (6 suites); `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` clean. `elementsInsideRects` needed only a test, not a change. Readings: fish-eye arcs stop short of the circle's edge (the middle points run from the centre to the circle in steps of radius / (half + 1)), spokes on the axes are left out because the two straight arc members already draw them, and the four-point upright straight member runs only between the top and bottom points while the horizon runs across the panel.


### Bent spokes reworked (2026-12-10, main session)

A rendering of the implementer's bent spokes showed them bunched at the centre. Each spoke was an arc through the centre, so it left the centre at an angle up to about 18 degrees off its own, and neighbouring spokes crowded together near the 45 degree diagonals. The bend is now a gradual turn: each spoke leaves the centre at its own angle and turns toward the nearer 45 degree diagonal by `BEND_MAX_TURN` (0.25 rad, about 14 degrees) times |sin(4 x angle)| times (distance / radius) squared. Spokes along the axes and at 45 degrees stay straight. The unit test now checks the angle at the centre and the turn at the circle. `npm test`: 181 passed; tsc and eslint clean.

## Next Actions

Handoff (2026-12-10): TASK-0022 and TASK-0023 are built and installed as 0.0.21 (md5 1332f9fd…, matched on the device). Next: Edwin tries "Lines: Curved" on the device (TST-0004, TASK-0024). Edwin's decisions in their words: "1. yes 2. curve them too" (a Curved choice; four-point upright lines curve too) and "add the bend option too, straight by default". Set aside: bent spokes as one arc through the centre, because they bunched at the centre. This task's own part is finished; the device check is [[TASK-0024-Run-Curved-Guides-On-Device]]. Edwin asked whether curved guides work from a box: answered that a one-point face gives a fitting fish-eye, a level two-point face gives four-point that does not line up with the box's straight edges, and a three-face corner gives the "curved guides need" message; suggested Straight guides for boxes. No change made. Edwin then asked why three points cannot give curves: answered that they can (three box directions give the view direction and width; each direction's lines become curves between its point and the opposite point), and that two box points should likewise be read as two directions at right angles. Offered "curved guides from a box" as a follow-up after Edwin tries 0.0.21; waiting for their answer before filing it. Edwin answered that the box is only scaffolding ("the box is only there to get the guide lines"), so TASK-0025 was filed and built; 0.0.22 is installed and waits for the device check. Edwin then asked to "add the curve strength setting": built as TASK-0026 and installed as 0.0.23, also waiting for the device check. Edwin tested 0.0.23 and is "not sure"; the findings and the proposed fix are in TASK-0025's Next Actions. Waiting for Edwin's reply before building anything. Page 2 was also checked (TASK-0025 Next Actions). Recommended to Edwin: curves meet exactly at the marked points, circle arcs, and remove "Curve strength"; waiting for their go-ahead. Edwin then asked why two crosses look different from a box with two points: two crosses with Curved are read as both ends of one direction (four-point), box points as two directions at right angles. Recommended a fourth change: with Curved, two crosses mean two directions like a box (as in Straight), with "Two points: two directions / both ends" for the classic four-point grid. Sketch: `/private/tmp/claude-502/s/522775177244/scratchpad/crosses-as-box.png`. Waiting for Edwin to approve all four changes. Edwin: "Okay build it". Built as TASK-0027 and installed as 0.0.24 (TASK-0026 superseded); waiting for Edwin's device check of pages 2 and 4 with Curved. Edwin then asked for the one-point fish-eye to fill the panel: TASK-0028, installed as 0.0.25.
