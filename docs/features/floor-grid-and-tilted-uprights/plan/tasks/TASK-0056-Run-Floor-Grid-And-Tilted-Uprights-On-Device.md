---
type: "[[task]]"
id: TASK-0056
title: "Run the floor grid and tilted uprights on the device with Edwin"
status: backlog
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, answering \"Which of the missing perspective features should be filed as features with tasks?\": \"I think we need to be able to create a floor grid in perspective first and fix the tilted up-rights together. Some of the other items are not necessarily guides and might need a different plugin? Can you group these into extra guide functionality and drawing aides?\"", "Edwin, 2026-12-12, cockpit card 0ea4b8537e36 (verbatim in TASK-0052, Decision record)"]
parent: "[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"
effort: "S"
due: ""
depends: ["[[TASK-0052-Uprights-At-Right-Angles-To-A-Tilted-Horizon]]", "[[TASK-0054-Floor-Grid-Row-And-Draw]]", "[[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]]"]
blocks: []
related: []
tests: ["[[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
---

# Run the floor grid and tilted uprights on the device with Edwin

Edwin tries the new guides on his Supernote and says whether they look right. A build after [[TASK-0052-Uprights-At-Right-Angles-To-A-Tilted-Horizon]] alone can go to him early for the upright-line steps.

## Definition of Done
- [ ] Each build is made with `npm run build:plugin` and installed with `npm run install:device`; Edwin is told the new version.
- [ ] [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]] is run with Edwin, and each step's outcome is in its Evidence, with screenshots over USB where useful. The steps cover: the grid from crosses and from a box with the row on; a small and a large "Number of lines"; a one-point grid; a "+" leaning about 15 degrees; a "+" the Supernote showed at about 3 degrees, which tilts the horizon 3 degrees; a "+" drawn at 0 degrees, which stays level; an X, which stays level; two points at different heights.
- [ ] Edwin's verdict on each planner's choice listed on [[FEAT-0007-Floor-Grid-And-Tilted-Uprights]] ("Agreed design") is recorded: the tile size from "Number of lines", the grid replacing the floor-side fan rays, the normal lens for one point, the 30-degree limit for an X, whole-degree rounding of the lean, and the ceiling fallback. Anything he overrules gets its own task.
- [ ] The draw time for a full floor grid at 24 and at 96 lines is recorded for [[RISK-0002-Line-Insert-Speed]].
- [ ] Anything that fails gets its own task.

## Steps
- [ ] Build, install, and tell Edwin the version.
- [ ] Run the check's steps with Edwin and record the results.
- [ ] Ask Edwin about each planner's choice and record his answers.

## Notes
- 2026-12-12: build 1.1.1 (versionCode 60) holds all of TASK-0052 to TASK-0055. It was copied to `MyStyle` on the connected Supernote with `npm run install:device`; the md5 on the device matches the build (`aae957b8…`). It still has to be installed on the Supernote from `MyStyle` before the run. Nothing is pushed to GitHub.

- 2026-12-12: Edwin tried 1.1.1 and reported an empty triangle under the horizon with the grid on, for two points and for one point. [[TASK-0057-Floor-Grid-Lines-Reach-The-Horizon]] fixed it. Build 1.1.2 (versionCode 61) replaces 1.1.1 in `MyStyle`; the md5 on the device matches the build (`b532c46d…`).

## Next Actions (handoff, 2026-12-12)
- **Done.** Build 1.1.2 (versionCode 61) was made with `npm run build:plugin` and copied to `MyStyle` on the Supernote with `npm run install:device`; the md5 on the device matches the build. Edwin was told the version in chat. It replaces 1.1.1, in which the grid left an empty triangle under the horizon ([[TASK-0057-Floor-Grid-Lines-Reach-The-Horizon]]). The code of TASK-0052 to TASK-0055 is committed locally (`d931e4d`), with the notes (`a77390a`) and the version bump (`edd0249`). Nothing is pushed.
- **Why this task stops here.** Every remaining box needs Edwin at the device: installing 1.1.2 from `MyStyle`, the 15 steps of [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]], his verdict on each planner's choice, and the draw times at 24 and 96 lines.
- **Next.** Edwin installs 1.1.2, looks first at whether the grid now has lines up to the horizon, and runs TST-0008. Each outcome goes into its Evidence. The verdicts go here and on [[FEAT-0007-Floor-Grid-And-Tilted-Uprights]], and the draw times into [[RISK-0002-Line-Insert-Speed]]. A failure or an overruled choice gets its own task. After the run, TASK-0052, TASK-0054 and TASK-0055 can move to `done`, then the feature, then the independent review.
- **Things to check first on the device.** Whether the horizon leans the same way as the drawn bar (the screen shows the tilt without a direction). Whether the Supernote shows whole degrees while a line is drawn (the lean is rounded to whole degrees). Whether a full-page grid at 24 lines is too slow: it adds 58 to 97 lines, about 4 to 6 s; raising `MIN_GRID_GAP_PX` in `src/grid.ts` above 24 is the first thing to try. Whether the lines near the horizon look right now that they are every second, then every fourth tile line.
- **Set aside.** A drawn tile as the grid's mark, the box's footprint as one tile, a third long line as the one-point horizon, and a 5-degree minimum lean: each closed by Edwin's words below.
- **Edwin's report on 1.1.1, in his words (2026-12-12).** "The fan out in a grid with 2 vanishing points with floor lines looks wrong now, there are no lines near the horizon (there is a triangle missing), why is this?" and "The same for the one vanishing point as well".
- **Edwin's decisions, in his words (2026-12-12).** On the tile: "Do we need this at all, can we not just assume a default spacing? Also, in the guides how does the person specify the size?" On the box: "Probably but this is not really necessary, since the box is only there as a guide?" On the one-point tilt: "Why a third line, why not use the most horizontal line in the cross as the tilt?" On the lean: "On the level bar, you can see the degrees when drawing a line on the supernote, so use the exact drawn bar degrees always."
