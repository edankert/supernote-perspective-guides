---
type: "[[task]]"
id: TASK-0062
title: "Fish-eye arcs across start at the panel's far bottom corner"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, on build 1.1.6: \"The first arc is not correct since this curves this leaves a gap at the left and right bottom corners\""]
parent: "[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"
effort: "S"
due: ""
depends: ["[[TASK-0061-Arcs-Across-For-Fish-Eye-Guides]]"]
blocks: ["[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
related: ["[[RISK-0002-Line-Insert-Speed]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Fish-eye arcs across start at the panel's far bottom corner

In build 1.1.6 the first fish-eye arc across touches the panel's bottom edge in the middle and curves up toward both sides, so the bottom left and right corners have no arcs. After this task the arcs start at the panel's far bottom corner and fill the corners.

> [!quote] Edwin, 2026-12-12, on build 1.1.6
> The first arc is not correct since this curves this leaves a gap at the left and right bottom corners

## Why the corners were empty
An arc across bows down in the middle and rises to the horizon at the circle's far left and right points. [[TASK-0061-Arcs-Across-For-Fish-Eye-Guides]] put arc 0 through the bottom edge below the centre. Every floor line nearer to the viewer than that one is only visible in the bottom corners, and none was drawn.

## What changes (`fishEyeAcross` in `src/guides.ts`)
All positions are relative to the centre, y down; `R` is the circle's radius. The arc across through a point `(px, py)` with `py > 0` has its centre at `(0, -k)` with `k = (R*R - px*px - py*py) / (2*py)`. It crosses the upright line through the centre at `d = sqrt(R*R + k*k) - k` and stands for the angle `alpha = 2 * atan(d / R)` below the horizon. The viewer's distance to that floor line is in proportion to `cot(alpha)`.
- **The far corner Q.** Of the panel's two bottom corners, the one whose arc has the larger `d` (the floor point nearest the viewer). A corner on or outside the circle is pulled onto the circle along the line from the centre; its arc is then the circle itself, 90 degrees below the horizon, with `cot` 0. Without a panel rectangle, Q is the circle's lowest point.
- **Arc 0** goes through Q. It only touches the panel at that corner and is not drawn, like the measuring line of the straight grid.
- **Arc 1** goes through the point straight above Q at `Q.y / (1 + r)` below the horizon, with `r = acrossStep(count)`. So along the upright line through the far corner, the first gap is the same share of the floor height as in the straight grid: a third at 24 lines.
- **The step on the floor** is `sigma = cot(alpha_1) - cot(alpha_0)`. Arc `j` has `cot(alpha_j) = cot(alpha_0) + j * sigma`: equal steps on the floor, as before.
- **Where they stop.** At the first arc whose `d_j` is closer than `ACROSS_MIN_GAP_PX` (8 px) to the one before. Arc 1 is always drawn.
- **The 75-degree limit goes** (`FISH_EYE_NEAREST_DEG`). The pull onto the circle does its job.
- **The mirrored case** (a panel wholly above the centre) uses the top corners the same way.
- Everything else from TASK-0061 stays: which arcs are replaced, the row, the texts, row off unchanged.

## Worked example for the tests
Centre (1040, 380), panel (140, 80) to (1580, 900), 24 lines. The default radius is 1039.42, the distance to the bottom left corner, so Q is that corner, (-900, 520) from the centre, on the circle: `alpha_0` is 90 degrees. Arc 1 goes through (-900, 346.67): `d_1` is about 846 and `sigma` about 0.207. Arc 1 is below the bottom edge in the middle of the panel and shows only as a piece across the bottom left corner. About 17 arcs are drawn, where build 1.1.6 drew 12.

## Definition of Done
- [x] `fishEyeAcross` follows the rule above; tests check the worked example (arc 1 through the point above Q, `sigma`, equal steps in `cot(alpha)`), a corner outside a small drawn circle, the mirrored case, and the 8 px stop.
- [x] A test shows an arc piece crosses the panel's left edge within the lower third of the floor height in the worked example (the corner is no longer empty).
- [x] `FISH_EYE_NEAREST_DEG` and its tests are gone. With the row off the output still equals the saved fixture.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` pass.
- [x] A rendering is looked at; a new build is made with `npm run build:plugin`, installed with `npm run install:device`, and Edwin is told the version. Evidence: renderings from the built code (comic panel at 24 lines; bent spokes at 48 lines; a full page; a drawn circle smaller than the panel) show arcs cutting across both bottom corners. Build 1.1.7 (versionCode 66) was made with `npm run build:plugin` and installed with `npm run install:device`; the md5 on the device (`a464a36a34a6da98b30a4f361f4834c4`) matches the build. Edwin is told the version in the hand-over; he has not tried it yet.
- [x] [[FEAT-0007-Floor-Grid-And-Tilted-Uprights]], [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]], [[RISK-0002-Line-Insert-Speed]] and the change note say what the build now does.

## Outcome
With "Floor grid" on, the fish-eye arcs across now start at the panel's far bottom corner, so the bottom left and right corners have arcs. In the worked example 17 arcs are drawn, and arc 1 meets the panel's left edge at page y 726.7, a third of the floor height above the bottom corner. Arc 2 meets it at 623.6.

Worked example, computed in the tests and checked by hand: Q is the bottom left corner, on the circle (alpha_0 = 90 degrees, cot 0). The bottom right corner's arc would cross the upright line at only 654.3. d_1 to d_4 are 845.10, 692.80, 575.93 and 486.67 px; sigma is 0.20845. The note said "about 846" and "about 0.207"; the exact values are 845.10 and 0.2084, which the tests check.

- `src/guides.ts`: `fishEyeAcross` follows the rule above. `FishEyeAcross` now holds `corner` (Q on the page), `alpha0`, `d0`, `step`, `sigma`, `ceiling` and `ds`; `ds` lists the drawn arcs, arc 1 first, so arc 0 is never drawn. `FISH_EYE_NEAREST_DEG` is gone. `fishEyeGuides` is unchanged.
- When both corners give the same crossing (both pulled onto the circle, or a panel centred on the point), Q is the corner farther from the centre, and the left one on an exact tie. The note does not say which; this is the reading taken.
- `__tests__/guides.test.ts` ("fish-eye guides with the floor grid"): the 75-degree tests are replaced by the worked example (straight and bent spokes), the left-edge test, no panel, a drawn circle smaller than the panel, both corners inside the circle, a panel 6 px below the centre (arc 1 drawn though it is closer than 8 px to arc 0), and the mirrored case. With the row off, the output still equals `__tests__/fixtures/fish-eye-before-floor-grid.json`.

`npm test`: 477 passed, 0 failed. `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` report nothing.

The rendering, the build and the other notes are done (boxes 5 and 6). Build 1.1.7 holds this task. Counted, not timed (row off, then on): a comic panel at 24 lines, 44 and 55 curves; with bent spokes at 48 lines, 91 and 102; a full page at 24 lines, 44 and 56. Edwin has not tried it on the device; that is [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]].
