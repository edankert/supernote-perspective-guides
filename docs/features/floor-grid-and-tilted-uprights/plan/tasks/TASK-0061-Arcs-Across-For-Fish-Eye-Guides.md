---
type: "[[task]]"
id: TASK-0061
title: "Floor grid for fish-eye guides: arcs across by equal floor steps"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12: \"add the arcs across for the fish-eye guides.\"", "Edwin, 2026-12-12: \"can you paint a picture for the horizontal lines in a curved perspective?\""]
parent: "[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"
effort: "S"
due: ""
depends: ["[[TASK-0060-Lines-Across-Start-At-The-Same-Height-For-One-And-Two-Points]]"]
blocks: ["[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
related: ["[[TASK-0028-Fish-Eye-Fills-The-Panel]]", "[[RISK-0002-Line-Insert-Speed]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Floor grid for fish-eye guides: arcs across by equal floor steps

The "Floor grid" row only shows for straight guides. After this task it also shows for fish-eye guides (Lines: Curved, one vanishing point). Turned on, the arcs across below the horizon are spaced by equal steps on the floor: wide apart near the viewer and closer toward the horizon.

> [!quote] Edwin, 2026-12-12
> add the arcs across for the fish-eye guides.

He saw this as section 4 of the picture `/private/tmp/claude-502/s/821018871762/scratchpad/floor-grid-proposal-2.png` (made by `proposal2.js` in the same folder, the part after the comment "4. Curved (fish-eye) guides for one point").

## What the fish-eye guides draw today
`fishEyeGuides` in `src/guides.ts` draws spokes from the centre, arcs through the circle's top and bottom points, and arcs through its far left and right points. The last set are the arcs across. They cross the upright line through the centre at even steps, `radius * j / (h + 1)`, above and below the horizon alike.

## What changes
- **The row.** `guidesScreenState` in `src/plan.ts` sets `showGrid` for Curved with one point. The other curved guides (from a box, from two points, the 4-point grid) do not get the row.
- **The option.** `fishEyeGuides` takes a floor grid flag, `curvedGuides` passes it on as `options.floorGrid`, and `App.tsx` passes the row's choice in `drawCurved`. With the flag off, nothing changes.
- **The arcs.** With the flag on, the evenly spread arcs across below the horizon are left out and these are drawn instead. Arc `j` (0, 1, 2, ...) goes through the circle's far left and right points and crosses the upright line through the centre at `d_j = radius * tan(alpha_j / 2)` below the centre, with `tan(alpha_j) = tan(alpha_0) / (1 + j * r)`. `alpha` is the angle below the horizon at which the viewer sees that floor line; the picture is read as a stereographic fish-eye whose circle is 90 degrees from the centre.
- **The first arc.** `alpha_0 = 2 * atan(d_0 / radius)`, where `d_0` is the distance from the centre down to the panel's bottom edge, so arc 0 touches the bottom edge below the centre. `alpha_0` is at most `FISH_EYE_NEAREST_DEG = 75` degrees: a taller panel, or a drawn circle smaller than the panel, would otherwise put the first floor line under the viewer's feet. Without a panel rectangle, `d_0` is that same limit.
- **The step.** `r = acrossStep(count)` from `src/grid.ts`, the step the straight lines across use: `min(12 / count, 1)`.
- **Where they stop.** At the first arc whose `d_j` is closer than `ACROSS_MIN_GAP_PX` (8 px) to the one before. Arc 0 is always drawn.
- **Unchanged.** The horizon, the arcs across above the horizon, the arcs through the top and bottom points, and the spokes, straight or bent.
- **A panel wholly above the centre** (no floor in view): the same arcs are drawn above the horizon instead, mirrored, and the evenly spread arcs above are left out. This matches the ceiling fallback of the straight grid.

## Texts
- `ROW_DESCRIPTIONS.grid` gets one more sentence: "With curved guides the lines across are arcs."
- The "Floor grid" bullet in `README.md` says the row also shows for curved guides from one point, where the lines across are arcs.

## Out of scope
- The 4-point grid, and curved guides from a box or from two directions. The 4-point grid has the same kind of arcs and could take the same rule; Edwin asked for fish-eye.

## Definition of Done
- [x] The row shows for Curved with one point and not for the other curved guides (`plan.test.ts`).
- [x] With the flag on: no evenly spread arc across below the horizon is left; arc `j` crosses the upright line at the stated `d_j`; arc 0 touches the panel's bottom edge below the centre; the gaps only shrink; the 8 px stop; the 75-degree limit with a tall panel and with a small drawn circle; the mirrored case. With the flag off the output is identical to today's.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` pass.
- [x] A rendering is compared with section 4 of the picture; a new build is made with `npm run build:plugin`, installed with `npm run install:device`, and Edwin is told the version. Evidence: renderings from the built code (comic panel at 24 lines, bent spokes at 48 lines, a full page, a drawn circle smaller than the panel) match section 4. Build 1.1.6 (versionCode 65) was made with `npm run build:plugin` and installed with `npm run install:device`; the md5 on the device (`654d6e6c…`) matches the build. Edwin is told the version in the hand-over; he has not tried it yet.
- [x] [[FEAT-0007-Floor-Grid-And-Tilted-Uprights]], [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]], [[RISK-0002-Line-Insert-Speed]] and the change note say what the build now does.

## Outcome
The "Floor grid" row now shows for fish-eye guides (Curved, one point) and for no other curved guides. Turned on, the arcs across below the horizon are spaced by equal steps on the floor. In the panel {left 140, top 80, right 1580, bottom 900} with the point at (1040, 380) and 24 lines, 12 arcs replace the 6 evenly spread ones: the first crosses the upright line through the centre 520 px below it, on the panel's bottom edge, then 395.5, 315.0 and 260.1 px, and the last is 105.6 px below. The guides go from 44 curves to 49.

- `src/guides.ts`: `fishEyeAcross` works out the d_j values; `fishEyeGuides` takes the flag as its sixth argument; `curvedGuides` passes `options.floorGrid` to fish-eye only. `FISH_EYE_NEAREST_DEG = 75` is exported.
- `src/plan.ts`: `showGrid` is on for Curved with one point; the row text has the extra sentence.
- `App.tsx`: `drawCurved` passes the "Floor grid" choice and lists `grid` among its dependencies.
- `README.md`: the "Floor grid" bullet says the row also shows for fish-eye guides.
- Tests: `__tests__/guides.test.ts` ("fish-eye guides with the floor grid") and `__tests__/plan.test.ts`. The flag-off output is compared with `__tests__/fixtures/fish-eye-before-floor-grid.json`, saved from the code before this change.

`npm test`: 474 passed, 0 failed. `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` report nothing.

Build 1.1.6 (versionCode 65) holds it. The rendering matches section 4 of the picture, and the notes in the last box now describe the build. Edwin has not tried it on the device; that is [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]].

Curve counts for [[RISK-0002-Line-Insert-Speed]], counted and not timed (row off, then on): comic panel 1440 x 820 at 24 lines, 44 and 49; the same panel with bent spokes at 48 lines, 91 and 92; a full 1920 x 2560 page at 24 lines, 44 and 67.
