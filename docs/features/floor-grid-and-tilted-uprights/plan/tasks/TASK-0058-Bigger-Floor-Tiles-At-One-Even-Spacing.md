---
type: "[[task]]"
id: TASK-0058
title: "Bigger floor tiles, every tile line drawn at one even spacing"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, after trying build 1.1.2: \"That looks crazy, can we make the boxes significantly bigger closer to the viewer and I don't think we should start changing the distance for the boxes further away. Also, I think the fan-out is wrong it seems to be denser in some places then others?\""]
parent: "[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"
effort: "S"
due: ""
depends: ["[[TASK-0057-Floor-Grid-Lines-Reach-The-Horizon]]"]
blocks: ["[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
related: ["[[TASK-0054-Floor-Grid-Row-And-Draw]]", "[[RISK-0002-Line-Insert-Speed]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Bigger floor tiles, every tile line drawn at one even spacing

Edwin tried the floor grid of build 1.1.2 and it "looks crazy". After this task the tiles near the viewer are about three times as wide, every tile line is drawn at the same floor spacing, and no tile line is skipped far away.

> [!quote] As reported (Edwin, 2026-12-12, build 1.1.2 on the device)
> That looks crazy, can we make the boxes significantly bigger closer to the viewer and I don't think we should start changing the distance for the boxes further away. Also, I think the fan-out is wrong it seems to be denser in some places then others?

## What the device showed
A screenshot taken over USB shows a one-point grid in a panel about 550 px wide, under a tilted horizon.
- The tiles are about 46 px wide at the near edge, twelve across. The panel is covered in small boxes.
- Near the cross the lines pile up in bands: dense, then open, then dense again. That is the skipping of [[TASK-0057-Floor-Grid-Lines-Reach-The-Horizon]] (every second tile line, then every fourth).
- Below the horizon the lines to the cross are far denser than the fan above it.

## What changes
- **Bigger tiles (Edwin's request).** "Number of lines" divided by 6 is the number of tiles across the near edge: 4 tiles at the default 24 lines, where there were 12. There are never fewer than 2 tiles across. The factor 6 is my choice of "significantly bigger"; Edwin has not seen it yet.
- **No skipping (Edwin's request).** Each set of tile lines draws every tile line, and stops where the next line would be closer than `MIN_GRID_GAP_PX` to the one before. This undoes the stride doubling of TASK-0057. `MIN_GRID_GAP_PX` is 20 px (it was 10 in build 1.1.1 and 24 in 1.1.2): in a rendering, 10 px drew a heavy band of nearly touching lines below the horizon.
- **The strip near the horizon (my choice).** Tiles shrink toward the horizon without end, so a set of tile lines has to stop somewhere below it. That left the empty triangle Edwin reported on build 1.1.1. Bigger tiles make the strip smaller. In what is left of it, the ordinary fan lines of that vanishing point are kept, so the fan below the horizon joins the fan above it. Fan lines that fall where tiles are drawn are still left out.

## Why the lines to a vanishing point are not evenly spread
Square tiles put the lines to a vanishing point at even steps along the near edge of the floor. Seen from the vanishing point, such lines are far apart straight ahead and closer together toward the horizon. That is correct for tiles and stays. The bands of dense and open lines came from the skipping and go away with it.

## Definition of Done
- [x] The tile side on the measuring line (the line along the near edge of the floor) is the panel's extent divided by `count / 6`, with at least 2 tiles across and never under `MIN_TILE_PX`.
- [x] `fanFamily` and `depthFamily` in `src/grid.ts` keep every tile line until the next would bunch, then stop. Neighbouring kept lines are always one tile apart.
- [x] In `src/guides.ts`, with the grid on, a floor-side fan line of a level point is kept when it lies between the horizon and that point's outermost tile line, more than `MIN_GRID_GAP_PX` from that line at its far end. Other floor-side fan lines are left out as before.
- [x] Tests cover the three points above; tests of TASK-0057's skipping are removed or changed, each named in Notes.
- [x] A rendering of the screenshot's cases is looked at before the build.
- [x] The line counts for the full page at 24 and 96 lines are recorded in Notes for [[RISK-0002-Line-Insert-Speed]].
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` pass. A new build is made and copied to the device, and Edwin is told the version.

## Notes
- 2026-12-12, what was built. In `src/grid.ts`: `LINES_PER_TILE = 6` and `MIN_TILES_ACROSS = 2` set the tile; the stride doubling, `MAX_STRIDE` and `atHorizon` are gone; `MIN_GRID_GAP_PX` is 20. `MAX_GRID_LINES` stays 80, and a family over it is still built again with twice the gap. In `src/guides.ts`, `floorGridFor` now tests each fan line against the tile lines of its own vanishing point.
- The rendering used the two panels from the device screenshot (one tilted point in a 555 × 485 px panel; two points inside a 1440 × 1010 px panel), two points outside a comic panel, and one level point in a comic panel. At 10 px the lines under the horizon drew a heavy band; at 20 px the grid reads clearly. The pictures were local files and are not kept.
- What still shows near the horizon. With a vanishing point inside the panel, the ordinary fan has a line only every 15 degrees, so the strip under the horizon (about 10 to 15 degrees) often holds no fan line and stays empty. With vanishing points outside the panel the fan is denser and the strip gets one or more lines. Edwin has not judged this yet.
- Tests changed. `__tests__/grid.test.ts`: the block "grid lines continue up to the horizon (TASK-0057)" (31 tests of the skipping) is replaced by "every tile line is drawn, one tile apart (TASK-0058)"; "spaces the lines across the view closer together" is back to comparing every pair of gaps; "sets the tile from the panel width and count" checks the new tile sizes. `__tests__/guides.test.ts`: the two-point and three-point grid tests now expect only the fan lines among the tiles to go; a new test checks the fan lines kept in the strip. `__tests__/plan.test.ts`: the row's text, and a 580 × 380 px panel now has 3 lines across the view where the test asked for more than 3.
- The row's text on the screen now reads: "Draws floor tiles below the horizon that shrink with distance, so you can place figures and objects in scale. The tiles replace the guide lines below the horizon, except close to the horizon, where tiles would be too small to draw. A higher number of lines gives smaller tiles." `README.md` says the same and names the four tiles at 24 lines.
- Line counts with the grid on, counted with `guideLines`, at 63 ms a line:

  | Marks and panel | 24 lines: off → on | 96 lines: off → on |
  | --- | --- | --- |
  | One point (960, 900), full page | 47 → 79 (+32) | 191 → 228 (+37) |
  | Two points (300, 900) and (1600, 900), full page | 69 → 91 (+22) | 285 → 300 (+15) |
  | Two points (-800, 900) and (2700, 900), full page | 73 → 83 (+10) | 289 → 269 (-20) |
  | Two points, 900 × 600 px panel | 73 → 65 (-8) | 289 → 242 (-47) |
  | One point, 900 × 600 px panel | 47 → 54 (+7) | 191 → 182 (-9) |

  On a full page at 24 lines the grid adds 10 to 32 lines, about 0.6 to 2 s, inside the feature's 3 s target. Build 1.1.2 added 58 to 97.
- Checks: `npm test` 10 suites, 463 passed; `npx tsc --noEmit` clean; `npx eslint src App.tsx __tests__` clean.
- Build 1.1.3 (versionCode 62) was made with `npm run build:plugin` and copied to `MyStyle` on the Supernote with `npm run install:device`; the md5 on the device matches the build (`3c5afee7…`). Edwin still has to install it from `MyStyle`. His verdict on the tile size and on the strip near the horizon is part of [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]].
