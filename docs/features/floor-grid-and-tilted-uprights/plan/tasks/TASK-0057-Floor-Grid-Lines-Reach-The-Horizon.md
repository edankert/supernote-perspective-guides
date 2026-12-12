---
type: "[[task]]"
id: TASK-0057
title: "Floor grid lines continue up to the horizon"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, after trying build 1.1.1: \"The fan out in a grid with 2 vanishing points with floor lines looks wrong now, there are no lines near the horizon (there is a triangle missing), why is this?\"", "Edwin, 2026-12-12: \"The same for the one vanishing point as well\""]
parent: "[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"
effort: "S"
due: ""
depends: ["[[TASK-0053-Floor-Grid-Maths-From-The-Vanishing-Points]]"]
blocks: ["[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
related: ["[[TASK-0054-Floor-Grid-Row-And-Draw]]", "[[RISK-0002-Line-Insert-Speed]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Floor grid lines continue up to the horizon

With "Floor grid" on, build 1.1.1 leaves an empty triangle under the horizon. After this task the tile lines continue up to the horizon, so the floor side has lines everywhere, as the fans had before.

> [!quote] As reported (Edwin, 2026-12-12, build 1.1.1 on the device)
> The fan out in a grid with 2 vanishing points with floor lines looks wrong now, there are no lines near the horizon (there is a triangle missing), why is this?

## Cause
- The fan lines on the floor side are left out when the grid is on, because the tile lines run to the same vanishing points ([[TASK-0054-Floor-Grid-Row-And-Draw]]).
- Each family of tile lines stops as soon as a line is within `MIN_GRID_GAP_PX` (10 px) of its neighbour at both ends (`fanFamily` and `depthFamily` in `src/grid.ts`). Tiles shrink toward the horizon, so this happens well below it: about 120 px below in a 900 × 600 px panel. Each family stops along a line through its own vanishing point, and between those two lines and the horizon nothing is drawn.

## Fix
When a line would be too close to the one before it, the walk does not stop. It doubles its stride: it draws every second tile line, then every fourth, and so on. Every drawn line is still a tile edge, counted from the same anchor line, so far away the grid shows blocks of 2 × 2, then 4 × 4 tiles. A family stops only when its next line would lie within half of `MIN_GRID_GAP_PX` of the horizon, which is drawn anyway.

## Definition of Done
- [x] In `fanFamily` and `depthFamily`, a bunched line doubles the stride and the walk goes on at whole multiples of the stride from the anchor. No two kept neighbours are bunched.
- [x] A family whose lines approach the horizon inside the panel ends close to it: within 2.5 × `MIN_GRID_GAP_PX` (60 px) at 24 lines. A family stops at the horizon or at the panel's limit. (Changed while building, see Notes: the first wording said 2 × the gap + 1 px and let a family stop at `MAX_GRID_LINES`.)
- [x] `MAX_GRID_LINES` never cuts a family off short of the horizon. A family over the limit is built again with twice the gap, so it gets thinner everywhere.
- [x] Tests in `__tests__/grid.test.ts`: for two points and for one point, level and tilted, each family comes close to the horizon at 24 and at 96 lines; every kept line's step number is a whole multiple of the stride in force; no two neighbours are bunched; the existing checks (lines reach their vanishing point, tiles are square, nothing crosses the horizon or leaves the panel) still pass, changed only where they assumed neighbours one step apart, each change named in Notes.
- [x] The line counts for the full page at 24 and 96 lines are recorded in Notes for [[RISK-0002-Line-Insert-Speed]].
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` pass. A new build is made and copied to the device, and Edwin is told the version.

## Notes
- 2026-12-12, later: Edwin tried build 1.1.2 and rejected the skipping ("I don't think we should start changing the distance for the boxes further away"). [[TASK-0058-Bigger-Floor-Tiles-At-One-Even-Spacing]] removed it. The notes below describe build 1.1.2 only.
- 2026-12-12, what was built. `fanFamily` and `depthFamily` in `src/grid.ts` double their stride at a bunched line and go on, as the Fix section says. A line within half the gap of the horizon ends the walk.
- The gap had to grow. With the gap at 10 px, lines that continue to the horizon gave 139 to 173 grid lines on a full page at 24 lines, about 9 to 11 s of drawing. `MIN_GRID_GAP_PX` is now 24 px, about 2 mm on the page. It is still a first guess for Edwin to tune on the device.
- The smallest tile has its own constant now. The tile side on the measuring line was at least 2 × `MIN_GRID_GAP_PX`; raising the gap would have made the smallest tile 48 px. It is now `MIN_TILE_PX` = 20 px, the same value as before.
- `MAX_GRID_LINES` stays at 80 and no longer cuts a family short. A family with more than 80 lines is built again with twice the gap (`withinLimit`). This happens only at high line counts on a full page.
- Tests changed. "spaces the lines across the view closer together toward the horizon" now compares two gaps only when both span the same number of tiles, because the gap opens again where the stride doubles. "sets the tile from the panel width and count" checks `MIN_TILE_PX`. New block "grid lines continue up to the horizon (TASK-0057)": 31 tests.
- Line counts with the grid on, counted with `guideLines` (grid lines added, floor-side fan lines left out), at 63 ms a line:

  | Marks and panel | 24 lines: off → on | 96 lines: off → on |
  | --- | --- | --- |
  | One point (960, 900), full page | 47 → 144 (+97) | 191 → 258 (+67) |
  | Two points (300, 900) and (1600, 900), full page | 69 → 151 (+82) | 285 → 340 (+55) |
  | Two points (-800, 900) and (2700, 900), full page | 73 → 131 (+58) | 289 → 339 (+50) |
  | Two points, 900 × 600 px panel | 73 → 80 (+7) | 289 → 253 (-36) |
  | One point, 900 × 600 px panel | 47 → 74 (+27) | 191 → 195 (+4) |

  On a full page at 24 lines the grid adds 58 to 97 lines, about 3.7 to 6.1 s. Before this task it added 53 to 89. In a comic panel it adds under 2 s.
- A rendering of four cases (two points, one point, one point tilted 12 degrees, two points tilted without the grid) shows lines all the way up to the horizon and no empty triangle. The picture was a local file and is not kept.
- Checks: `npm test` 10 suites, 468 passed; `npx tsc --noEmit` clean; `npx eslint src App.tsx __tests__` clean.
- Build 1.1.2 (versionCode 61) was made with `npm run build:plugin` and copied to `MyStyle` on the Supernote with `npm run install:device`; the md5 on the device matches the build (`b532c46d…`). Edwin still has to install it from `MyStyle`. Whether the grid now looks right to him is part of [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]].
