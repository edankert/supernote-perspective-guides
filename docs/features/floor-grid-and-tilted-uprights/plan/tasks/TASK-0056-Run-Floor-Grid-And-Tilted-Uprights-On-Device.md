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
