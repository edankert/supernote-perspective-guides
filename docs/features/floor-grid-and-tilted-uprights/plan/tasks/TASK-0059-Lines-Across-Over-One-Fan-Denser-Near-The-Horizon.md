---
type: "[[task]]"
id: TASK-0059
title: "Floor grid as lines across, over one fan that has more lines near the horizon"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, after trying build 1.1.3: \"Is there any way we can keep the fan out lines the same for each of the options (we can discuss if the angle should get smaller closer to the horizon in general, which I think we should do and can we then have the horizontal lines independently of the fan out lines go from wide to smaller to the horizon?\"", "Edwin, 2026-12-12: \"Can you double the first spacing of the horizontal lines and can you introduce even more lines in the fan out near the horizon?\"", "Cockpit card eda01aef0595, answered 2026-12-12 (Decision record on TASK-0056)"]
parent: "[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"
effort: "M"
due: ""
depends: ["[[TASK-0058-Bigger-Floor-Tiles-At-One-Even-Spacing]]"]
blocks: ["[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
related: ["[[TASK-0054-Floor-Grid-Row-And-Draw]]", "[[RISK-0002-Line-Insert-Speed]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Floor grid as lines across, over one fan that has more lines near the horizon

Edwin rejected the floor grids of builds 1.1.1, 1.1.2 and 1.1.3. After this task the lines from a vanishing point are the same whether "Floor grid" is on or off, and they are closer together near the horizon. "Floor grid: On" only adds lines across the floor, wide apart near the viewer and closer toward the horizon.

> [!quote] Edwin, 2026-12-12, on build 1.1.3
> I really don't understand that looks terrible, can you have a look? there are no lines near the horizon at all and the fan out lines are also not going close to the horizon. Is there any way we can keep the fan out lines the same for each of the options (we can discuss if the angle should get smaller closer to the horizon in general, which I think we should do and can we then have the horizontal lines independently of the fan out lines go from wide to smaller to the horizon?

> [!quote] Edwin, 2026-12-12, on the first picture
> Can you double the first spacing of the horizontal lines and can you introduce even more lines in the fan out near the horizon?

## What Edwin decided (cockpit card eda01aef0595)
1. The lines from a vanishing point are spread "closer toward the horizon", for every option. His reason: "This is to provide the extra guidance near the horizon".
2. The lines across are spaced by equal steps on the floor (true perspective). They run out below the horizon and the fan goes on.
3. With two vanishing points, "Floor grid" adds the lines across too.

He saw both in a picture before answering: `/private/tmp/claude-502/s/821018871762/scratchpad/floor-grid-proposal-2.png`, made by `proposal2.js` in the same folder. This task builds what that picture shows.

## Why the tile lines go
Builds 1.1.1 to 1.1.3 replaced the fan below the horizon with exact tile edges running to the vanishing point. Tile edges crowd toward the horizon without ever reaching it, so every build had to stop them somewhere and left a bare wedge under the horizon. Edwin reported that wedge three times. The fan reaches the horizon, so the fan stays and the tile edges to the vanishing point are removed.

## Part A: the fan gets more lines near the horizon
This changes the lines from every level vanishing point (a point on the horizon) in straight guides, with "Floor grid" on or off. A vertical point (the third point above or below the panel) keeps today's even fan, `fanOverRect`.

A new function in `src/perspective.ts`, `fanTowardHorizon(rect, vp, count, horizonAngle = 0)`:
- **Quarters.** The horizon through the point and the line at right angles to it split the directions into four quarters. In each quarter a direction is named by its angle from the horizon, 0 to 90 degrees.
- **Which angles count.** A point inside the panel uses 0 to 90 degrees in all four quarters. A point outside uses, per quarter, only the angles that reach the panel: take the range from `angleRangeToRect`, measure it from the horizon direction, and cut it at the quarter boundaries. A quarter with no angles gets no lines.
- **How many.** The fan has `Math.round(count * FAN_LINES_FACTOR)` lines in total, with `FAN_LINES_FACTOR = 1.5`: 36 lines at the default 24. Each quarter gets a share in proportion to its range of angles, at least 1.
- **Where.** In a quarter with `n` lines and angles `lo` to `hi`, line `i` (1 to `n`) is at `lo + (hi - lo) * ((i - 0.5) / n) ** FAN_HORIZON_POWER`, with `FAN_HORIZON_POWER = 2.2`. Inside the panel at 24 lines the gaps grow from about 2 degrees at the horizon to about 20 degrees straight away from it.
- **Left out.** A line less than `FAN_HORIZON_CLEAR_DEG = 1.2` degrees from the horizon (the horizon is drawn anyway), and a piece shorter than 20 px inside the panel.
- Each line is cut to the panel with `clipToPage` and rounded to whole pixels, as `fanOverRect` does.

Where it is used (`src/guides.ts`, and any other place a fan from a level point is drawn, including the toolbar fan in `App.tsx` if it has its own call):
- One level point: horizon angle 0, or the tilt from the cross.
- Two level points, with or without a vertical point: the angle of the line through both.
- Three or more level points: angle 0.

The 1.5 factor and the power 2.2 are the values of the picture Edwin saw. Each is one constant.

## Part B: "Floor grid: On" adds only lines across
- **No fan line is removed** when the grid is on. `floorGridFor` no longer returns `replaces`, and `guideLines` and `tiltedOnePoint` no longer filter the fan.
- **No tile lines to the vanishing points.** `fanFamily` and what only it uses are deleted from `src/grid.ts`.
- **Lines across for one and for two level points** (and with a vertical point), wherever `floorGridApplies` is true today. They are parallel to the horizon, on the floor side, or on the ceiling side when the horizon is below the whole panel (as today).
- **Spacing.** Line `j` (1, 2, 3, ...) is at page distance `m / (1 + j * r)` from the horizon. `m` is the distance of the panel's farthest floor-side corner, as today. `r0 = tile / f` with today's `tile` and `f` (one point: the panel diagonal; two points: the square root of a times b). The first gap is twice what `r0` gives: `r = 2 * r0 / (1 - r0)` when `r0` is at most 1/3, otherwise `r = 1`, so the first line is never more than half way to the horizon.
- **Where they stop.** At the first line closer than `ACROSS_MIN_GAP_PX = 8` to the one before, or beyond the panel. No line is skipped and no gap is widened; `withinLimit` goes.
- The existing `depthFamily` and `depthWalk` already draw such lines for one point; reuse them.

## Out of scope
- Curved guides (fish-eye, four-point, from a box). Edwin has seen a picture of arcs across for fish-eye and has not decided.
- The "Number of lines" stepper and its default.

## Texts
- `ROW_DESCRIPTIONS.grid` in `src/plan.ts`: "Adds lines across the floor below the horizon. They get closer together toward the horizon, the way equal steps on a floor do, so figures standing on one line are the same size. A higher number of lines puts them closer together."
- The "Floor grid" bullet in `README.md` says the same, and any sentence there or in `ROW_DESCRIPTIONS` that calls the fan "evenly spaced" is corrected.

## Definition of Done
- [x] `fanTowardHorizon` exists with unit tests: the line count inside the panel at 24 and 96 lines, gaps that only grow away from the horizon within a quarter, no line within 1.2 degrees of the horizon, a point outside the panel whose lines all cross the panel, a tilted horizon.
- [x] Every level point's fan in straight guides uses it; a vertical point's fan is unchanged. With "Floor grid" on and off, the lines from the vanishing points are identical (a test compares them).
- [x] "Floor grid: On" adds only lines parallel to the horizon, for one point and for two points, spaced as in Part B (tests check the first gap, the equal-floor-step positions and the 8 px stop).
- [x] `fanFamily`, `replaces` and `withinLimit` are gone, and no test refers to them.
- [x] The row text and the README are updated.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` pass.
- [x] A rendering of one point and of two points from the built code matches the second picture; then build with `npm run build:plugin`, install with `npm run install:device`, and tell Edwin the version. Evidence: a rendering from the built code (one point, two points outside and inside a panel, a tilted one-point panel, three points) matched the picture Edwin approved. Build 1.1.4 (versionCode 63) was made with `npm run build:plugin` and installed with `npm run install:device`; the md5 on the device (`8a7276e0…`) matches the build.
- [x] [[FEAT-0007-Floor-Grid-And-Tilted-Uprights]], [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]], [[RISK-0002-Line-Insert-Speed]] (line counts) and the change note say what the build now does.

## Research Edwin asked for (2026-12-12)
He asked what other products and artists' guidelines do before settling the fan spacing.
- **Krita, Vanishing Point assistant** (source `VanishingPointAssistant.cc`): one line every N degrees, N set by the user, at least 1. Even angles.
- **Krita, 2 Point Perspective assistant** (source `TwoPointAssistant.cc`): a true grid. Lines run from each vanishing point through equal steps on a line parallel to the horizon, up to 300 per side, stopping 0.25 degrees from the horizon. Such lines crowd toward the horizon. A user on krita-artists.org (2024) calls the small cells near it "always extremely bunched together" and "generally useless".
- **Clip Studio Paint**: the perspective ruler has a grid per plane with a "Grid size"; the manual does not say how far it runs. **Procreate**: the handbook gives thickness and opacity of the guide lines and no spacing.
- **Printed and hand-made grids** (Studio Chalkboard, artincontext.org generator): equal marks along a ground line joined to the vanishing point, then a diagonal for the lines across. Those lines also crowd toward the horizon.
- No product found spreads a plain fan closer toward the horizon by a rule of its own. The crowding in true grids is the same effect Edwin asked for. On a screen those tools draw hundreds of lines to reach the horizon; at about 63 ms a line here, the power rule above gets the same look from 36.
- Adobe (Illustrator, Fresco), Affinity and Lazy Nezumi pages could not be read (refused or empty).

## Outcome
The code, the tests, build 1.1.4 and the notes are done. Edwin has not tried 1.1.4 on the device yet; that is [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]. The linked test is [[TST-0001-Geometry-Unit-Tests]], as for TASK-0057 and TASK-0058.

- Build 1.1.4 (versionCode 63) is installed in `MyStyle`; the md5 on the device is `8a7276e0ecc5c0d1a6cf44632a8febca`, the same as the build.
- Lines on a full 1920 x 2560 page, counted and not timed (grid off, then on): one point in the middle, 24 lines 57 and 77, 96 lines 221 and 257; two points on the page, 24 lines 89 and 102, 96 lines 345 and 363; two points off the page, 24 lines 85 and 99, 96 lines 335 and 363. The numbers are in [[RISK-0002-Line-Insert-Speed]].

- Every level point's fan now comes from `fanTowardHorizon` in `src/perspective.ts`. That covers straight guides in `src/guides.ts` and the toolbar fan in `App.tsx`, which had its own `onePointFan` call. A vertical point keeps `fanOverRect`.
- `src/grid.ts` now only builds lines across (`floorGridAcross`, `floorGrid`, `acrossStep`, `ACROSS_MIN_GAP_PX = 8`). `fanFamily`, `withinLimit`, `nearestToAnchor`, `reachOnMeasuringLine`, `bunched`, `MIN_GRID_GAP_PX` and `MAX_GRID_LINES` are gone. `floorGridFor` in `src/guides.ts` returns only lines, and the fans are no longer filtered.
- The fan angles match `proposal2.js` (`fanDense`) to within 0.1 degree for the three points of the picture, and the line counts are the same: 32 for one point, 29 for each of the two points.
- Lines drawn in a 1440 x 820 panel at 24 lines, counting the horizon:
  - One point at (900, 300): 57 with the grid off and 66 with it on (33 and 42 with "Vertical lines" off). The grid adds 9 lines across.
  - Two points at (-300, 250) and (1900, 250): 83 off and 91 on (59 and 67 with "Vertical lines" off). The grid adds 8 lines across.
- A point exactly on the panel edge counts as outside, so it uses the angles from `angleRangeToRect` rather than all four quarters.
- `npm test`: 457 passed, 0 failed. `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` are clean.
