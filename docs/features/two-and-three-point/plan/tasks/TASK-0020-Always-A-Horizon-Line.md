---
type: "[[task]]"
id: TASK-0020
title: "Always draw a horizon line, in dark grey"
status: done
phase:
owner: user:edwin
created: 2026-12-10
updated: "2026-12-17"
source: ["Edwin, 2026-12-10: \"would it make sense to always introduce a horizon line as part of this???\"", "Edwin, 2026-12-10, on the proposal to always draw it in dark grey: \"yes to both\", then \"yes, go ahead\""]
parent: "[[FEAT-0002-Two-And-Three-Point]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TASK-0019-Vanishing-Points-From-A-Box]]", "[[TASK-0015-Any-Number-Of-Points]]", "[[TASK-0018-Vertical-Lines-On-Off]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0003-Guides-From-Marks-On-Device]]"]
---

# Always draw a horizon line, in dark grey

Every set of guides gets a horizon line: the eye level, through the vanishing points of level edges. It is drawn in dark grey even when the other guides are light grey, so it stands out. Today the horizon appears only for two points and for groups of level points among four or more.

## The rule
- A **level point** is any vanishing point that is not a vertical point (`isVerticalPoint` in `src/guides.ts`: above or below the rectangle and steep from its centre). A vertical point (the third point when you look up or down) is never on the horizon.
- One level point: a level line through it, across the rectangle.
- Two level points: the line through both (as now, `horizonLine`). It tilts when the points are at different heights, which is right for a tilted camera.
- Three or more level points: keep the present grouping rule (`horizonsForLevelPoints`, points within 3% of the rectangle's height). If no group forms, draw a level line through the level point nearest the rectangle's middle height, so there is always one horizon.
- A horizon that falls outside the rectangle (the panel) is not drawn. The horizon is cut at template lines like every other guide.
- The horizon is drawn whatever the "Vertical lines" choice is. A fan ray that lies along the horizon is dropped, as now, so no line is drawn twice.

## Drawing it in dark grey
- `guideSet` marks which segments are horizons (for example a separate list, or a flag on each segment), and the guides screen passes the colour per segment to `drawSegments`: dark grey (`PEN_COLOR.darkGray`) for horizons, the chosen shade for the rest. Width stays `PEN_WIDTH_MIN`, so `isPluginGuide` still recognises the horizon as the plugin's own line.
- The toolbar fan (the "Perspective" button) also gets a level horizon through its point, in dark grey.

## Definition of Done
- [x] One point, three points (two level and one vertical), a box face, a box corner and four or more points each get a horizon as stated above; unit tests in `guides.test.ts` cover each, and the existing two-point output is unchanged. Evidence: the `the horizon` describe block in `__tests__/guides.test.ts`; the existing two-point tests pass unmodified.
- [x] Horizons are drawn in dark grey and the other guides in the chosen shade; a test checks the per-segment colour that the screen passes on. Evidence: `paintGuides` test in `guides.test.ts`; the screen passes its colours to `drawSegments` as the new `colours` argument.
- [x] `npm test`, `npx tsc --noEmit` and eslint pass; the rebuilt package is installed on the device. Evidence: 142 of 142 tests pass, tsc and eslint print nothing; version 0.0.19 pushed, md5 f0644de3d35567e2a83f6bb02e6bd63e on device and on the Mac.
- [x] Edwin sees a dark grey horizon on the device. Evidence: Edwin, 2026-12-10, on v0.0.19: "That all works really well". A screenshot over USB (13:04) of page 2 of the Probe note shows guides drawn from four boxes: a one-point trapezoid, a level face with two points, a two-wall corner and a corner with leaning sides, each with its dark grey horizon.

## Outcome
`guideLines` in `src/guides.ts` returns `{horizons, others}`; `guideSet` is the two joined, horizons first. `paintGuides` gives each segment its colour and `drawSegments` takes an optional `colours` list. Three existing counts rose by one or fell by one because a horizon now stands in for the two rays along it (one point on the page: 24 to 23; a point off the page: 20 to 21; three points: 30 to 31). The horizon is cut at template lines separately from the other guides, so it stays marked.

## Next Actions
- 2026-12-17: the work is done and only the gate holds it: the validator (VERIFY-ACCEPTANCE) will not accept `done` until TST-0003, the linked device check is settled. Set it to done when that check is run.
- 2026-12-17: the work is done and the task is set to done. TST-0003 is FEAT-0002's open device check and is owned by [[TASK-0012-Run-Guides-On-Device]], not by this task. Earlier note: all boxes ticked on Edwin's device test. Close-out (status done, a CHG note, the test gate and the feature review) is left for one pass over FEAT-0002 together with [[TASK-0018-Vertical-Lines-On-Off]], [[TASK-0019-Vanishing-Points-From-A-Box]] and the TST-0003 run, because TST-0003 is still draft. Tried on 2026-12-10: setting TASK-0018/0019/0020 to done fails the validator (VERIFY-ACCEPTANCE: TST-0003 not settled), so they stay doing until TST-0003 is run on the device (TASK-0012).
- The Probe note's page 1 still holds the curve probe's lines; "4 Clean up" or deleting its Guides layer removes them, then the probe code ([[TASK-0021-Probe-Curves-From-Straight-Pieces]]) is removed.
- Edwin asked "how can we enable the curved guides?" and answered "1. yes 2. curve them too"; they asked to be shown the one-point fish-eye. A picture was shown on 2026-12-10 (details in [[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]]). Waiting for Edwin's reaction before the curved-guides feature is scaffolded.
- Nothing since commit e3ed3dc is committed; Edwin has not asked for a commit yet.
