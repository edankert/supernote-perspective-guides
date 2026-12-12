---
type: "[[plan]]"
title: "Floor grid and tilted uprights plan"
status: active
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, answering \"Which of the missing perspective features should be filed as features with tasks?\": \"I think we need to be able to create a floor grid in perspective first and fix the tilted up-rights together. Some of the other items are not necessarily guides and might need a different plugin? Can you group these into extra guide functionality and drawing aides?\""]
implements: ["[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"]
related: ["[[TASK-0018-Vertical-Lines-On-Off]]", "[[TASK-0020-Always-A-Horizon-Line]]"]
---

# Floor grid and tilted uprights plan

## Delivery sequence
1. Upright lines at right angles to a tilted horizon, for two level points at different heights ([[TASK-0052-Uprights-At-Right-Angles-To-A-Tilted-Horizon]]). Built and unit-tested; waits for the device run in step 5.
2. Two tasks that can run side by side, because they touch no file in common:
   - The floor grid maths from the vanishing points ([[TASK-0053-Floor-Grid-Maths-From-The-Vanishing-Points]]). Only `src/grid.ts` and `__tests__/grid.test.ts`.
   - A tilted horizon for one point, from the flatter bar of a cross ([[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]]). `src/marks.ts`, `src/guides.ts`, `src/perspective.ts`, `src/plan.ts`, `App.tsx` and their tests.
3. The "Floor grid" row on the guides screen, and the grid drawn with the guides ([[TASK-0054-Floor-Grid-Row-And-Draw]]). Needs both tasks in step 2.
4. README lines for the row and the cross's tilt, as part of step 3.
5. Build with `npm run build:plugin`, install, and run [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]] with Edwin ([[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]). A build after step 1 can go to Edwin early for the upright-line steps of that check.

## Dependencies
- **Hard:** step 3 needs both tasks of step 2; the tilt task needs step 1; step 5 needs steps 1, 2 and 3.
- **Soft:** none.

## Open questions
- None block work. The planner's choices listed on [[FEAT-0007-Floor-Grid-And-Tilted-Uprights]] ("Agreed design") go to Edwin at the device run.
