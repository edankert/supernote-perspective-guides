---
type: "[[task]]"
id: TASK-0053
title: "Floor grid maths: square tiles from the vanishing points alone"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, answering \"Which of the missing perspective features should be filed as features with tasks?\": \"I think we need to be able to create a floor grid in perspective first and fix the tilted up-rights together. Some of the other items are not necessarily guides and might need a different plugin? Can you group these into extra guide functionality and drawing aides?\"", "Edwin, 2026-12-12, cockpit card 0ea4b8537e36 (verbatim in TASK-0052, Decision record)"]
parent: "[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"
effort: "M"
due: ""
depends: []
blocks: ["[[TASK-0054-Floor-Grid-Row-And-Draw]]"]
related: []
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Floor grid maths: square tiles from the vanishing points alone

This task adds a new module, `src/grid.ts`, that returns the lines of a floor grid of square tiles inside a panel. The grid is worked out from one or two level vanishing points alone, with no drawn tile, as Edwin decided on 2026-12-12 ([[FEAT-0007-Floor-Grid-And-Tilted-Uprights]], "Agreed design"). Nothing on the screen changes yet: [[TASK-0054-Floor-Grid-Row-And-Draw]] adds the row and draws the grid. This task can run at the same time as [[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]]; the two touch no file in common.

## Files this task may touch
- `src/grid.ts` (new).
- `__tests__/grid.test.ts` (new).

Nothing else. It may import from `src/perspective.ts` (`Point`, `Rect`, `Segment`, `clipToPage`) and `src/pixels.ts` (`MIN_PIECE_PX`), and must not change them. Nothing in `src/grid.ts` imports sn-plugin-lib.

## Definition of Done
- [x] `src/grid.ts` exports `floorGrid(level: Point[], rect: Rect, count: number, opts?: {vertical?: Point; tilt?: number}): Segment[]`. `level` holds one or two level vanishing points; any other number returns `[]`. `tilt` is in radians and applies only with one point.
- [x] It also exports the two families before rounding and cutting, so the tests can check the geometry without rounding errors, for example `floorGridFamilies(...)` returning `{family1: Line[]; family2: Line[]; horizon: {c: Point; u: Point; n: Point}} | null`, where a `Line` is a point and a direction. The exact shape is the implementer's choice.
- [x] It exports the named constants `MIN_GRID_GAP_PX = 10` and `MAX_GRID_LINES = 80` (first guesses, tuned on the device).
- [x] The geometry below is implemented as written.
- [x] Every test under "Tests" passes. `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` pass.

## Geometry
Words used below:
- **Horizon direction `u`:** the unit vector along the horizon, pointing right on the page.
- **Floor normal `n`:** the unit vector at right angles to `u`, pointing to the floor side (down the page when the horizon is level).
- **Centre `C`:** the point on the horizon straight ahead of the viewer.
- **Viewing distance `F`:** how far the viewer's eye is from `C`, in page pixels.

A ground point at sideways distance `X` and depth `Z > 0` lands on the page at `C + (F / Z) * (X * u + H * n)`, where `H` is any height (it only sets the scale).

**Two level points.** Call the left one `V1` and the right one `V2`; `u` runs from `V1` to `V2`.
- `C` is the foot of the perpendicular from the rectangle's middle onto the line `V1V2`, kept between 10% and 90% of the way from `V1` to `V2`.
- With `opts.vertical` (three points), `C` is instead the foot of the perpendicular from the vertical point onto `V1V2`, when that foot falls strictly between `V1` and `V2`. Otherwise the two-point rule applies.
- `a = |C - V1|`, `b = |V2 - C|`, `F = sqrt(a * b)`. No lens is assumed: two points at right angles fix `F`.

**One level point `V`.** `C = V`. `u = (cos tilt, sin tilt)`, with `tilt` 0 when not given. `F` is the length of the rectangle's diagonal (a normal lens). This is the planner's assumption, recorded on the feature.

**Floor side or ceiling side.** The grid goes on the floor side of the horizon. When no part of the rectangle lies on the floor side (the horizon is below the whole panel), flip `n` and use the ceiling side.

**Measuring line.** This is the line parallel to the horizon through the rectangle corner farthest from the horizon on the grid's side. `m` is its page distance from the horizon. On this line, ground distances show at one even scale.

**Tile size.** `s = max(2 * E / count, 2 * MIN_GRID_GAP_PX)`, where `E` is the rectangle's extent along `u` (the length of the rectangle's shadow on the horizon direction). `s` is the page length a tile side would have if it lay along the measuring line. With the default count of 24, about 12 tiles fit across the near edge. The lower bound `2 * MIN_GRID_GAP_PX` is a planner's choice: without it, a narrow panel at 96 lines would give tiles under 10 px, and the gap rule below would stop the grid next to its first line.

**Two-point families.**
- Family 1: page lines from `V1` through points on the measuring line spaced `d1 = s * sqrt(b*b + F*F) / b` apart.
- Family 2: page lines from `V2` through points on the measuring line spaced `d2 = s * sqrt(a*a + F*F) / a` apart. (`d1 / d2 = sqrt(a / b)`.)
- Both families are anchored so one line of each passes through the point of the measuring line nearest `C`'s foot on it.

**One-point families.**
- Family 1: page lines from `V` through points on the measuring line spaced `s` apart, anchored at `C`'s foot on it.
- Family 2: lines parallel to the horizon at page distance `y_j = m / (1 + j * s / F)` from it, for `j = 0, 1, 2, ...`. Line `j = 0` is the measuring line itself, which touches the rectangle only at a corner or along an edge; leave it out when it has no length inside the rectangle or lies along the rectangle's edge.

**Cutting and stopping.**
- Each family-1 or family-2 line through a vanishing point is the ray from that point through its measuring-line point, cut to the rectangle with `clipToPage`. It stays on the grid's side of the horizon by construction.
- Walk each family outward from its anchor in both directions. Stop a direction when either of these holds: the line no longer meets the rectangle and no later line in that direction can; or both ends of the cut line are within `MIN_GRID_GAP_PX` of the previous kept line's ends (the lines bunch toward the horizon).
- At most `MAX_GRID_LINES` lines per family.
- Drop pieces shorter than `MIN_PIECE_PX`. Round the ends to whole pixels, like the other guides.

## Tests (`__tests__/grid.test.ts`)
Use the full page (`{left: 0, top: 0, right: 1920, bottom: 2560}`) unless a test says otherwise, and also a panel of about 900 × 600 px. Geometry checks use the unrounded families; checks on the returned segments allow for rounding to whole pixels.
- [x] **Square tiles, two points.** From the unrounded families, take the corners of every tile within the rectangle. The diagonals running one way all meet the horizon at one point within 1 px, and so do the diagonals running the other way.
- [x] **Square tiles, one point.** The same check for a one-point grid: the diagonals of the tiles meet the horizon at one point within 1 px (at distance `F` from `V` along the horizon).
- [x] **Lines run to their points.** In the unrounded families, every family-1 line passes within 1 px of `V1` and every family-2 line within 1 px of `V2`. In the returned segments, every segment lies within 2 px of a line through its family's point, measured at the segment's two ends.
- [x] **Depth in one point.** One-point family-2 lines get closer together toward the horizon, and none crosses it.
- [x] **Stays in bounds.** No returned segment has an end outside the rectangle (allowing 1 px for rounding), and none crosses the horizon.
- [x] **Ceiling grid.** A horizon below the whole panel gives a grid above the horizon, on the ceiling side.
- [x] **Tilted two-point horizon.** Two points at different heights give a grid whose measuring line runs along the tilted horizon: the family-1 points on it are spaced `d1` apart along `u`.
- [x] **Line count limits.** `count` 4 and `count` 96 both give at most `MAX_GRID_LINES` lines per family, and no two kept neighbours in a family have both ends within `MIN_GRID_GAP_PX`. Check this on both the full page and the smaller panel.
- [x] **More lines, smaller tiles.** `count` 48 gives a smaller tile than `count` 24 for the same points.
- [x] **Three points.** With `opts.vertical` whose foot falls between `V1` and `V2`, `C` is that foot (check through the diagonal vanishing point or an exported helper).
- [x] **Wrong inputs.** Zero level points or three level points give `[]`.

## Steps
- [x] Write `C`, `u`, `n`, `F` and the measuring line for the one-point and two-point cases, with the ceiling fallback.
- [x] Write the two families, anchored and walked outward, with the stopping rules.
- [x] Cut, drop short pieces, round.
- [x] Write the tests above.

## Outcome
- `src/grid.ts` exports `floorGrid` (the rounded segments), `floorGridFamilies` (both families before rounding, with `C`, `u`, `n`, `F`, `m`, the tile size `s`, the steps `d1` and `d2`, and whether the grid went to the ceiling), the types `Line`, `GridLine` and `FloorGridFamilies`, and the constants `MIN_GRID_GAP_PX` and `MAX_GRID_LINES`. Each kept line carries its step number from the anchor and its rounded piece, so the tests can tell neighbours apart.
- The one-point measuring line (`j = 0`) is always left out. It passes through the panel's farthest corner, so it either touches only that corner or runs along an edge, which are the two cases the note says to leave out.
- A line that walks past the panel is found with a range worked out in advance: the measuring-line positions whose line from the vanishing point meets the part of the panel on the grid's side. A line whose piece is shorter than `MIN_PIECE_PX` is skipped, and the walk goes on.
- `__tests__/grid.test.ts` holds 111 tests. They run on the full page and on a 900 × 600 px panel, with level and tilted horizons, points on and off the panel, a ceiling grid and three points.
- The note's diagonal check proves less than its heading says. Two families of evenly spaced lines always give tiles whose diagonals meet at one point on the horizon, square or not. With `d1` replaced by `s`, the two-point diagonal test still passed. The tests therefore also map each tile's corners back onto the floor, using a viewing distance worked out in the test, and check that all four sides and both diagonals are equal. That check fails when `F`, `d1` or `d2` is wrong.
- Line counts at 24 lines are higher than [[RISK-0002-Line-Insert-Speed]] assumes. On the full page, two points at y 900 give 41 + 41 lines, and one point at (960, 900) gives 63 + 37. With the point on the panel, family-1 lines keep coming along the side edges until they are 10 px apart near the horizon.

## Notes
- The tile size comes from the "Number of lines" row through `count`; that is a planner's choice on the feature, which Edwin can overrule after the device run.
- The grid can hold more lines than the fans it replaces. [[RISK-0002-Line-Insert-Speed]] has the timing.
