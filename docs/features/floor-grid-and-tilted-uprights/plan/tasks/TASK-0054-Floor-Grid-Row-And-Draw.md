---
type: "[[task]]"
id: TASK-0054
title: "Floor grid row on the guides screen, and the grid drawn with the guides"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-15
source: ["Edwin, 2026-12-12, answering \"Which of the missing perspective features should be filed as features with tasks?\": \"I think we need to be able to create a floor grid in perspective first and fix the tilted up-rights together. Some of the other items are not necessarily guides and might need a different plugin? Can you group these into extra guide functionality and drawing aides?\"", "Edwin, 2026-12-12, cockpit card 0ea4b8537e36 (verbatim in TASK-0052, Decision record)"]
parent: "[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"
effort: "M"
due: ""
depends: ["[[TASK-0053-Floor-Grid-Maths-From-The-Vanishing-Points]]", "[[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]]"]
blocks: ["[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
related: ["[[FEAT-0004-Guides-Screen-Redesign]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
---

# Floor grid row on the guides screen, and the grid drawn with the guides

The guides screen gets a "Floor grid" row. With it on, the floor grid from [[TASK-0053-Floor-Grid-Maths-From-The-Vanishing-Points]] is drawn with the other guides, in the same shade, cut at the panel and at template lines like them. Start this task after [[TASK-0053-Floor-Grid-Maths-From-The-Vanishing-Points]] and [[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]] are done: it uses `floorGrid` from the first and the one-point tilt from the second.

## Files this task may touch
- `src/guides.ts`, `src/plan.ts`, `App.tsx`, `README.md`.
- `__tests__/guides.test.ts`, `__tests__/plan.test.ts`.
- `src/grid.ts` only to fix a defect found while joining it up, with the reason in Notes.

## Definition of Done
- [x] **The row.** A new row "Floor grid" with an Off/On toggle, Off by default, remembered while the plugin runs like the other choices (see `verticalsMemory` in `App.tsx`). Its `RowKey` is `'grid'`, placed after `'verticals'` in `guidesRows`.
- [x] **When the row shows.** For "Lines: Straight" when the marks give one or two level points, plus at most one vertical point (`isVerticalPoint` in `src/guides.ts` tells them apart). Not for "Lines: Curved", not for zero level points, not for three or more level points. `GuidesScreenState` gets a `showGrid` field for this.
- [x] **The description.** A `ROW_DESCRIPTIONS` entry in plain words, for example: "Draws floor tiles below the horizon that shrink with distance, so you can place figures and objects in scale. A higher number of lines gives smaller tiles."
- [x] **The guides with the grid on.** `guideLines(points, rect, count, options)` takes `options.floorGrid: boolean`. When it is true and the row's conditions hold, `guideLines` adds `floorGrid`'s lines to `others`. It passes the level points, the vertical point as `opts.vertical` when there is one, and `options.tilt` with one point. It leaves out the fan rays of the level points that lie on the grid's side of the horizon (a ray from a point on the horizon lies wholly on one side). The fans on the other side, the vertical point's fan, the horizon and the upright lines stay.
- [x] **The guides with the grid off** are exactly what `guideLines` returns today.
- [x] **Drawing.** The grid lines go through the existing `cutGuides` / panel steps unchanged, in the chosen shade and the guide width, so `isPluginGuide` treats them as the plugin's own lines and a new draw in the panel removes them. Check that `cutSegment` (`src/pixels.ts`) handles one-point grid lines that pass through no vanishing point, as it handles upright lines; say what was found in Notes.
- [x] **README.md.** A bullet for the "Floor grid" row in "The guides screen". One sentence in the "A cross (X)" bullet under "Marks the plugin understands": with one cross, the flatter bar's angle sets the horizon's tilt, as the Supernote shows it while drawing; an X (bars at about 45 degrees) keeps a level horizon.
- [x] The tests below pass. `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` pass.

## Tests
- [x] `__tests__/plan.test.ts`: `guidesRows` shows `'grid'` after `'verticals'` for straight lines with one level point, with two level points, and with two level points plus a vertical point. It hides it for curved lines, for a single vertical point, and for three level points. `ROW_DESCRIPTIONS.grid` exists.
- [x] `__tests__/guides.test.ts`: with `floorGrid: false`, the output equals the output without the option, for one, two and three points. With `floorGrid: true` and two level points with the horizon across the panel, the output holds `floorGrid`'s lines, holds no fan ray of the level points below the horizon, and still holds the rays above it, the horizon and the upright lines. With one tilted point (`tilt` set) and the grid on, the grid's measuring line runs along the tilted horizon. With the horizon below the panel, the grid is on the ceiling side and the ceiling-side rays are the ones left out.

## Steps
- [x] Add `showGrid` to `guidesScreenState`, `'grid'` to `RowKey`, `guidesRows` and `ROW_DESCRIPTIONS`.
- [x] Add the toggle and its memory in `App.tsx`; pass `floorGrid` to the three `guideLines` calls.
- [x] Add `options.floorGrid` to `guideLines` and `guideSet`: add the grid, leave out the rays on the grid's side.
- [x] Check `cutSegment` with grid lines; write the README lines; write the tests above.

## Acceptance checks reopened
- [[TST-0005-Redesigned-Guides-Screen-On-Device]]: one more row, shown only for straight guides with one or two level points.
- [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]], the floor grid steps.

## Outcome
- The guides screen has a "Floor grid" row (Off or On, Off by default) after "Vertical lines". It is remembered while the plugin runs (`gridMemory` in `App.tsx`), and the three straight `guideLines` calls in `drawGuides` pass it as `floorGrid`.
- The row's text is: "Draws floor tiles below the horizon that shrink with distance, so you can place figures and objects in scale. The tiles replace the guide lines below the horizon. A higher number of lines gives smaller tiles." The middle sentence is added to the note's example, because the fan lines below the horizon disappear when the row is turned on. The "Number of lines" text is unchanged.
- When the row shows is decided in one place, `floorGridApplies(rect, points)` in `src/guides.ts`: one or two level points and at most one vertical point. `guidesScreenState` uses it for `showGrid` (Straight only), and `guideLines` uses it before adding a grid.
- `guideLines` builds the grid with `floorGridFamilies` and takes the side from the families' horizon (`c` and `n`): a level point's fan ray whose middle is more than 1 px on the grid's side is left out. For a ceiling grid `n` is already flipped, so the rays above the horizon are the ones left out. The tilt goes to the grid only when `guideLines` itself tilts the horizon (exactly one point, and it is level), so the grid and the drawn horizon always agree.
- With one point and an even number of lines, one fan ray points straight down from the point. It is the same line as the grid's middle line, so it is drawn once.
- When the grid has no line inside the panel, no fan ray is left out, so the panel is never left with nothing on the floor side.
- `cutSegment` (`src/pixels.ts`) needed no change. It walks a line from the end nearer a vanishing point; a one-point line across the view runs through no vanishing point, so it is walked from whichever end is nearer the point, exactly as an upright line is. In an open panel every grid line comes back whole, give or take one cell at each end. Where a wall stands in the panel, a line across the view is cut to one piece on one side of the wall, as an upright line or a ray is. `__tests__/plan.test.ts`, "cutGuides with floor grid lines", checks both.
- Lines per draw on the full page, with "Vertical lines" on (grid lines added, fan rays left out, net change):
  - 24 lines, one point at (960, 900): 99 added, 10 left out, net +89 (47 lines become 136).
  - 24 lines, one point at (960, 1280): 81 added, 8 left out, net +73.
  - 24 lines, two points on the page at (300, 900) and (1600, 900): 99 added, 22 left out, net +77.
  - 24 lines, two points off the page at (-800, 900) and (2700, 900): 80 added, 27 left out, net +53.
  - 24 lines, two points far off at (-3000, 1000) and (5000, 1000): 87 added, 27 left out, net +60.
  - 96 lines, one point at (960, 900): net +64. 96 lines, two points at (-800, 900) and (2700, 900): net +33.
  At about 63 ms a line ([[RISK-0002-Line-Insert-Speed]]), net +53 to +89 is about 3.3 s to 5.6 s more per draw at 24 lines, over the feature's 3 s target. `MIN_GRID_GAP_PX` was not changed; Edwin decides it after looking at a rendering.
- Tests: `npm test` 437 passed, 0 failed (10 suites). `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` pass with no warnings.

## Notes
- 2026-12-15: Edwin ran the floor grid on the tablet ([[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]): "Both the stay awake and tghe floor-grid have been run on the tablet". He raised no point about it. The task is `done`.
- Each grid line is one element at about 63 ms ([[RISK-0002-Line-Insert-Speed]]). The device run records the draw time at 24 and 96 lines.
- The "Number of lines" row's own description says the upright lines use the same number. Adding "and sets the floor grid's tile size" to it is allowed in this task if the grid row's description alone reads unclear.

## Next Actions (handoff, 2026-12-12)
- **Done.** The code and its unit tests are finished and committed; `npm test` (437 passed), `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` pass.
- **Why the status is not `done`.** The task lists [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]], a hand-run device check still at `draft`, and nothing has been built for the device. The status moves to `done` after Edwin's device run ([[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]).
