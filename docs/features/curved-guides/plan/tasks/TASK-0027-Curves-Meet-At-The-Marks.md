---
type: "[[task]]"
id: TASK-0027
title: "Curves meet at the marked points, as circle arcs; two crosses read like a box"
status: doing
phase:
owner: user:edwin
created: 2026-12-10
updated: 2026-12-17
source: ["Edwin, 2026-12-10, after testing 0.0.23: \"I have done my tests and I am not sure\"", "Edwin, 2026-12-10: \"why does the 2 point perspective (first panel, 2 points on the horizon) look different to the two point using the box?\"", "Edwin, 2026-12-10: \"Okay build it\""]
parent: "[[FEAT-0003-Curved-Guides]]"
effort: "M"
due: ""
depends: ["[[TASK-0025-Curved-Guides-From-A-Box]]"]
blocks: ["[[TASK-0024-Run-Curved-Guides-On-Device]]"]
related: ["[[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]","[[TST-0004-Curved-Guides-On-Device]]"]
---

# Curves meet at the marked points, as circle arcs; two crosses read like a box

On the device (0.0.23, Probe note pages 2 and 4) the curves from a box met inside the box's own points, so the box's edges did not follow the guides, and three crosses in a blunt triangle drew nothing. Two crosses with Curved also meant something different from a box with two points. Edwin approved four changes ("Okay build it").

## The four changes
1. **Curves meet exactly at the marked points.** The curved view is fitted so that each marked point is where its family of curves meets. Unknowns: the centre of view c (x, y) and the scale k. Three points: find c and k so that the three directions are at right angles to each other (minimise the sum of squared pairwise dot products; Nelder-Mead over (cx, cy, log k) from the panel centre and k = 500 works; try a few starts and accept a residual under 1e-6). Two points read as two directions: c lies on the line through them, at the foot of the panel centre, kept between 10% and 90% of the way; k is the value where the two angles from the view direction add up to 90 degrees (bisection; that sum falls as k grows). The third direction is the cross product of the two.
2. **Circle arcs (stereographic projection).** A direction at angle theta from the view direction lands at distance r = 2k tan(theta / 2) from c, in its own sideways direction; back from the page, theta = 2 atan(r / 2k). Leave out directions more than about 170 degrees from the view direction. Each family is the great circles through its direction and the opposite direction, turned evenly around it, sampled finely and projected; they come out as circle arcs. The horizon is the great circle at right angles to the up direction, in dark grey. The up direction is the one `isVerticalPoint` calls vertical, or the third direction for two points.
3. **Remove "Curve strength".** With the curves pinned to the points, the points alone set how strongly the view bends, so the choice from [[TASK-0026-Curve-Strength-Setting]] has little left to do. Remove the screen row, its memory, `curveScale`, the `strength` arguments and their tests. The equidistant fish-eye from TASK-0025 (`boxView`/`boxGuides` as they are now) is replaced by this fit.
4. **Two crosses read like a box.** With Curved, two points from crosses, X marks or crossed lines mean two directions at right angles, as with a box and as with Straight lines. A new choice, "Two points: Two directions / Both ends", shown only for Curved with exactly two points not from a box, defaults to Two directions and is remembered while the plugin runs. Both ends gives today's four-point grid (`fourPointGuides`, unchanged, still needing two level points).

Not changed: Straight lines; one point (fish-eye, with straight or bent spokes, and the large circle).

A working prototype of the fit and the families is in a local picture (not kept); its pictures are `pinned.png`, `pinned-p2.png` and `crosses-as-box.png` in the same folder.

## Definition of Done
- [x] Three points (from a box or from crosses) give three families that meet exactly at the three points (within 1 px), as circle arcs, with a dark grey horizon; three crosses in a blunt triangle like page 2 panel 4 now draw. Only points that cannot be fitted show the "cannot be the corners of a square box" message. Evidence: `fitView` and `boxGuides` in `src/guides.ts` fit the centre and scale k with Nelder-Mead and draw stereographic great circles. Rendered cases miss their marks by under 0.02 px (page 2 panel 4 crosses fit at centre 1020,1822, k 314, and draw 70 curves); tests in `__tests__/guides.test.ts` cover the fit, the marks and the blunt triangle. Reading: only points with no fit, such as two of the three at the same spot, give the message; a collinear triple does fit, because three directions at right angles can lie on a small circle of the view.
- [x] Two points from a box, and two crosses with "Two directions", give two families meeting exactly at the two points, plus the upright family, with the horizon through both points. Evidence: `fitTwo` puts the centre on the line through the points and solves for k by bisection so the two angles add to 90 degrees; a test checks the angles sum to pi/2, the horizon is straight and passes within 1 px of both points. Rendered: page 4 panel 3 box, page 2 panel 1 and panel 3.
- [x] "Two points: Two directions / Both ends" shows only for Curved with two points not from a box; Both ends draws the same as 0.0.23's four-point. Evidence: `showTwoPoints` in `guidesScreenState` (`src/plan.ts`), `twoPointsMemory` and the "Two points" row in `App.tsx`; `curvedGuides` with `twoPoints: 'ends'` returns `fourPointGuides` unchanged (tested with `toEqual`). Reading: the choice also needs both points level, as the old four-point did; it is not shown for one level and one vertical point, which shows the "Curved guides need" message.
- [x] "Curve strength" is gone from the screen and the code. Evidence: `curveScale`, `CurveStrength`, `STRENGTH_CHOICES`, `showStrength`, `strengthMemory` and the `strength` arguments no longer exist (`rg -i strength src App.tsx` finds nothing); its tests are replaced.
- [x] Unit tests: the fit recovers c and k from points made from known directions; each family passes through its point; families are circle arcs; the page 2 panel 4 triangle fits; the two-point fit puts the horizon through both points; the screen-state rules for the new choice. Evidence: new `describe('guides that meet at the marked points (stereographic fit)')` in `__tests__/guides.test.ts` and new cases in `__tests__/plan.test.ts`, one test for each item.
- [x] Renderings of page 4 panels 3 and 4 and page 2 panels 1, 3 and 4 checked by eye. Evidence: a local picture (not kept), `t27-p4-panel4-three-face-box.png`, `t27-p2-panel1-two-crosses.png`, `t27-p2-panel3-two-x-marks.png` and `t27-p2-panel4-three-crosses.png` in the same folder, made with the plugin's own `boxGuides`/`curvedGuides`; each family meets at its marks and the horizon is dark grey.
- [x] `npm test`, `npx tsc --noEmit` and eslint pass; the plugin is built with `npm run build:plugin` and installed with `npm run install:device`, and Edwin is told the new version. Evidence: `npm test` 199 passed, 0 failed; `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` clean; built and installed as 0.0.24 (md5 e332bdb8... matches on the device). Edwin is told in the report to the main session; the device check is still to do.
- [x] "Two points: Two directions / Both ends" also shows for two points from a box, and Both ends draws the four-point grid for them too. Edwin, 2026-12-10: "It is a little strange that we offer the "both ends" option for two vanishing points created from 2 crosses but not when creating 2 vanishing points from a cube". Evidence: `guidesScreenState` in `src/plan.ts` and `curvedGuides` in `src/guides.ts`; tests in `__tests__/plan.test.ts` and `__tests__/guides.test.ts`; `npm test` 199 passed, tsc and eslint clean; installed as 0.0.26.

## Outcome
Built 2026-12-10 and installed as version 0.0.24; the device check is still to do, so the task stays `doing`. Curved guides from three points, or from two points read as two directions, now meet exactly at the marked points. `fitView` in `src/guides.ts` finds the centre of view and the scale k, `greatCircle` draws each family as circle arcs in a stereographic picture, and the horizon is the great circle through the two level directions. Two crosses give the same two directions as a box with two points. Straight lines and one-point fish-eye are unchanged. "Curve strength" is removed, and the equidistant picture from [[TASK-0025-Curved-Guides-From-A-Box]] is replaced by this fit.

Evidence: `npm test` 199 passed, 0 failed; `npx tsc --noEmit` and eslint clean. Renderings in a local picture (not kept) (`t27-*.png`); the render script is `t27-render.js` beside them.

Readings chosen:
- A collinear triple of points still fits (three directions at right angles can lie on a small circle of the view), so only points with no fit, such as two at the same spot, show the "cannot be the corners of a square box" message.
- The up direction for three points is the vertical point if there is one, else the steepest direction from the centre of view, as before. For page 2 panel 4 that picks the first cross.
- Two points still need both to be level; one level and one vertical point shows the "Curved guides need" message, as in 0.0.23.
- The "Curved guides need" message now reads "one point (fish-eye), two points on a horizon, or three points (a box or crosses)".
- Great circles are sampled every 0.5 degrees and thinned to 0.3 px, with samples at the marked direction so every family passes through its mark exactly.

## Next Actions
- 2026-12-17: the work is done and only the gate holds it: the validator (VERIFY-ACCEPTANCE) will not accept `done` until TST-0004, the linked device check is settled. Set it to done when that check is run.
Handoff (2026-12-10): built and installed as 0.0.24; waiting for Edwin's device check. On Probe pages 2 and 4, mark a box (two and three points) and crosses (two and three), choose Curved, and check the families meet at the marks; try "Two points: Two directions / Both ends" with two crosses; check the draw time with about 60 curves (RISK-0002). Close-out waits for that check, and TASK-0024 and TST-0004 still need the same run.
