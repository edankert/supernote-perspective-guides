---
type: "[[task]]"
id: TASK-0063
title: "Floor grid for the 4-point curved grid"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12: \"What is the story with the 4-point grid and arcs?\"", "Edwin, 2026-12-12, after seeing the picture: \"yes, add it to the 4-point grid\""]
parent: "[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"
effort: "S"
due: ""
depends: ["[[TASK-0062-Fish-Eye-Arcs-Across-Reach-The-Bottom-Corners]]"]
blocks: ["[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
related: ["[[TASK-0061-Arcs-Across-For-Fish-Eye-Guides]]", "[[RISK-0002-Line-Insert-Speed]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Floor grid for the 4-point curved grid

The "Floor grid" row shows for straight guides and for fish-eye guides. After this task it also shows for the 4-point curved grid (Lines: Curved, two vanishing points, "4-point"). Turned on, the arcs across below the horizon are spaced by equal steps on the floor, as the fish-eye guides do since build 1.1.7.

> [!quote] Edwin, 2026-12-12, after seeing the picture
> yes, add it to the 4-point grid

He saw it as `/private/tmp/claude-502/s/821018871762/scratchpad/four-point-proposal.png`, made by `fourpoint.js` in the same folder. That script is the reference for this task.

## What the 4-point grid draws today
`fourPointGuides(p, q, rect, count)` in `src/guides.ts` centres a circle between the two points, with half their distance as its radius. It draws the straight horizon through both points, arcs through both points that bow up and down (the arcs across), arcs through the circle's top and bottom points, and one straight upright. The arcs across are spread evenly from the horizon to the panel's farthest edge, which can lie beyond the circle. Two points at different heights tilt the whole grid.

## What changes
- **The row.** It shows for Curved with two level points while "4-point" is chosen, and not while "2-point" is chosen. `guidesScreenState` in `src/plan.ts` does not know that choice today; pass it in, or decide the row where the choice is known.
- **The option.** `fourPointGuides` takes a floor grid flag, `curvedGuides` passes `options.floorGrid` to it, and `App.tsx` already passes the row's choice in `drawCurved`. With the flag off the output is unchanged.
- **The rule is the fish-eye one** ([[TASK-0062-Fish-Eye-Arcs-Across-Reach-The-Bottom-Corners]]), measured in the grid's own axes: along the horizon through the two points, and at right angles to it toward the floor side (down the page). The circle's centre and radius take the place of the fish-eye centre and radius; the two points take the place of the circle's far left and right points. One function holds the rule for both guides.
- **The far corner Q** is chosen among all the panel's corners on the floor side of the (possibly tilted) horizon: the one whose arc crosses the middle upright farthest from the centre, pulled onto the circle when it lies on or outside it.
- **Which arcs are replaced.** The evenly spread arcs across on the floor side that cross the middle upright inside the circle. Arcs across beyond the circle stay as they are: the circle is where the floor reaches the viewer's feet, and the floor rule ends there.
- **A panel with no corner on the floor side**: the same on the ceiling side, mirrored, as the fish-eye guides do.
- **Unchanged.** The horizon, the arcs across on the other side, the arcs through the top and bottom points, the straight upright.

## Texts
- The "Floor grid" bullet in `README.md` names the 4-point grid beside the fish-eye guides. `ROW_DESCRIPTIONS.grid` already says the lines across are arcs with curved guides.

## Out of scope
- Curved guides from a box or from two directions ("2-point"). They have no arcs across.

## Definition of Done
- [x] The row shows for Curved with two level points and "4-point", and not with "2-point" (a test).
- [x] With the flag on, tests check: a level pair in a comic panel (floor arcs follow the rule; the replaced arcs are gone; the other curves are untouched); a tilted pair; a tall panel that reaches below the circle (arcs beyond the circle stay); the mirrored case. With the flag off the output equals a fixture saved from the code before this change.
- [x] The fish-eye guides give exactly what build 1.1.7 gives (their tests pass unchanged).
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` pass.
- [x] A rendering is compared with the picture; a new build is made with `npm run build:plugin`, installed with `npm run install:device`, and Edwin is told the version. Evidence: a rendering from the built code (a level pair in a comic panel, a tilted pair, a tall panel reaching below the circle, a panel wholly above the horizon) matches the picture Edwin approved; the fish-eye curve counts are unchanged from build 1.1.7. Build 1.1.8 (versionCode 67) was made with `npm run build:plugin` and installed with `npm run install:device`; the md5 on the device (`67e9ea4c544109581db0fec9eadb21e0`) matches the build. Edwin is told the version in the hand-over; he has not tried it yet.
- [x] [[FEAT-0007-Floor-Grid-And-Tilted-Uprights]], [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]], [[RISK-0002-Line-Insert-Speed]] and the change note say what the build now does.

## Outcome
With "Floor grid" on, the 4-point curved grid now draws its arcs below the horizon by equal steps on the floor, by the same rule as the fish-eye guides. The row shows for Curved with two level points while "4-point" is chosen, and not while "2-point" is chosen.

Curve counts at 24 lines, row off and then on, the same as the picture's script: a level pair (180, 420) and (1540, 420) in the comic panel {140, 80, 1580, 900}, 31 and 37; a tilted pair (180, 520) and (1540, 340) in the same panel, 31 and 36; a level pair (340, 900) and (1260, 900) in the tall panel {300, 200, 1300, 2100}, 30 and 36.

- `src/guides.ts`: `arcsAcrossByFloorSteps` holds the rule for both guides. It takes the panel's corners in the grid's own axes (along the horizon, and at right angles to it toward the floor). `fishEyeAcross` passes the corners relative to the fish-eye centre; the new `fourPointAcross` passes them in the 4-point grid's tilted axes. `fourPointGuides` takes the flag as its fifth argument and leaves out the evenly spread floor-side arcs that cross the middle upright inside the circle. `curvedGuides` passes `options.floorGrid` to it.
- `src/plan.ts`: `guidesScreenState` takes the "Type" choice as a fifth argument, `'directions'` by default, and shows the row for two level points with `'ends'`.
- `App.tsx`: passes `twoPoints` to `guidesScreenState`.
- `README.md`: the "Floor grid" bullet names the 4-point grid, and says the arcs beyond the circle stay evenly spread.
- Tests: `__tests__/guides.test.ts` ("the 4-point grid with the floor grid (TASK-0063)") and `__tests__/plan.test.ts`. The flag-off output is compared with `__tests__/fixtures/four-point-before-floor-grid.json`, saved from the code before this change.

Readings taken where the note is silent:
- A tie between two corners (both pulled onto the circle, or a level pair centred in the panel) goes to the corner farther from the centre, then the one nearer p along the horizon. This keeps the fish-eye's "left on a tie" from TASK-0062. The picture's script picks the other corner on such a tie; for a level pair both give the same arcs.
- An evenly spread arc counts as inside the circle when it crosses the middle upright within the radius plus 1e-6 px, as in the picture's script.

One existing test in the fish-eye group changed: "applies to fish-eye only: the other curved guides ignore it" said the 4-point grid ignores the flag. It now checks the 2-point and three-point curves only. The fish-eye tests themselves are unchanged and pass.

`npm test`: 487 passed, 0 failed. `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` report nothing.

The rendering, the build and the other notes are done (boxes 5 and 6). Build 1.1.8 holds this task. Edwin has not tried it on the device; that is [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]].
