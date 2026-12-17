---
type: "[[task]]"
id: TASK-0019
title: "Vanishing points from a box drawn in perspective"
status: done
phase:
owner: user:edwin
created: 2026-12-10
updated: "2026-12-17"
source: ["Edwin, 2026-12-10: \"how about the user creates a box and using the box we can identify the different vanishing points?\"", "Edwin, 2026-12-10, asked whether one face gives two points and a corner with more faces gives three: \"yes\"", "Edwin, 2026-12-10: \"we can simply create crosses to create the guides in the panels/page, this would support 4 point perspective. And/or we can create a box with either number of faces showing and the vanishing points are calculated from this.\""]
parent: "[[FEAT-0002-Two-And-Three-Point]]"
effort: "M"
due: ""
depends: []
blocks: []
related: ["[[TASK-0014-Marks-From-Lines-Only]]", "[[TASK-0015-Any-Number-Of-Points]]", "[[TASK-0010-Draw-Guides-Lasso-Button]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0003-Guides-From-Marks-On-Device]]"]
---

# Vanishing points from a box drawn in perspective

Edwin marks points that lie off the page by drawing lines, and the plugin then asks which lines belong together, in a list of numbered readings that do not appear on the page. Instead, Edwin draws a box in perspective with the straight-line tool, and the plugin works out the vanishing points from the box's edges. No question is asked.

## How a box is read
- A **face** is four straight lines that join end to end in a loop (ends within the frame-corner distance, `CORNER_PX` or its equivalent in `src/marks.ts`).
- The edges of a box fall into **directions**: the two opposite sides of a face share a direction, and a line shared by two faces links those faces' directions. (A union-find over edges: join each face's opposite sides.)
- Each direction with two or more edges that are not parallel (within `PARALLEL_LIMIT_DEG`) gives one vanishing point: the point nearest to all of its edge lines (least squares), or simply the crossing when there are two.
- A direction whose edges are parallel gives no point: horizontal parallel edges are a face seen straight on, and vertical parallel edges are upright walls, which the vertical lines cover.
- So one slanted face gives two points (two-point perspective). A face with one parallel pair gives one point (one-point perspective). A corner showing three faces gives three points, the third from the edges that lean together vertically.
- A straight-sided, level rectangle that shares no edge with another face is still a panel frame, as now. A level rectangle that shares an edge with a slanted face (the front of a one-point box) is a box face.
- Several boxes in one lasso give all their points together (for example two boxes turned differently give four points). X marks, circles and a horizon with lines crossing it can sit beside a box; all their points are drawn.

## Loose lines
- The "lines N and M meeting each other" readings are removed: loose lines are no longer paired up by guessing, and the numbered question list for them goes away.
- What stays for lines that are not part of a box: an X (two short crossing lines), a horizon with lines crossing it, and two lines given alone (their crossing). Lines that fit none of these are left out, and the screen says how many were left out and suggests drawing a box.
- If a 'choose' result can no longer happen, the choose screen code may be removed; otherwise keep it.

## Definition of Done
- [x] `readMarks` reads one slanted face as two points, a face with one parallel pair as one point, a three-face corner as three points, and two separate boxes as four points; a level rectangle on its own is still a panel. Unit tests in `marks.test.ts` cover each, using hand-made line lists with ends a few pixels apart, as drawn by hand. Evidence: `__tests__/marks.test.ts`, describe "readMarks: boxes drawn in perspective" (slanted face, wobbled face, one-point box, three-face corner exact and wobbled, two boxes giving four points, level rectangle still a panel).
- [x] Loose lines are no longer paired by guessing; Edwin's seven-line case (a horizon, two lines crossing it, four loose lines) draws from the horizon's two points and reports four lines left out. Unit test included. Evidence: `marks.test.ts`, describe "readMarks: loose lines are not paired by guessing" (seven-line case gives 2 points and `leftOut` 4).
- [x] The guides screen describes what was found in plain words, for example "A box: 2 vanishing points, both off the page." The panel (template box or drawn frame) is found from the marks as before. Evidence: `describeMarks` tests in `plan.test.ts`; `App.tsx` passes the page size so the text says "both off the page".
- [x] `npm test`, `npx tsc --noEmit` and eslint pass; the rebuilt package (`npm run build:plugin`) is installed with `npm run install:device`. Evidence: 131 of 131 tests pass, tsc and eslint print nothing; version 0.0.18 built and pushed to `MyStyle` (md5 98db78eb6e288ecd2d50e6251ef3a797 on both sides).
- [x] Edwin draws a box on the device and gets guides from its points. Evidence: Edwin, 2026-12-10, on v0.0.19: "That all works really well". A screenshot over USB (13:04) of page 2 of the Probe note shows guides drawn from four boxes: a one-point trapezoid, a level face with two points, a two-wall corner and a corner with leaning sides, each with its dark grey horizon.

## Outcome
- `src/marks.ts`: `takeFrames` became `takeFaces` (finds every four-line loop, a union-find over opposite sides gives each box's directions, a least-squares crossing gives each point). Loose lines now go through `readHorizon` only: the flat line that the most other lines cross (segment to segment, ends within `FRAME_CORNER_GAP`) is the horizon; two lines alone still give their crossing. The 'choose' result, `Candidate`, the steep-line pairing and the numbered list in `App.tsx` are removed.
- `ok` results carry `boxes` (points per box) and `leftOut` (lines that fit no mark); `describeMarks(result, page?)` says "A box: 2 vanishing points, both off the page." and "4 lines were left out...".
- Readings chosen: a horizon's crossing lines must touch or cross the horizon within `FRAME_CORNER_GAP` (before, lines that only met it when extended also counted); a level rectangle sharing a line with any other face is a box face; a line drawn twice (two copies of a shared edge) is not merged, so each shared edge should be drawn once.

## Notes
- Edwin's answers, in their words: one face gives two points and a corner with more faces gives three: "yes".
- Four-point (curvilinear) and fish-eye perspective draw curved guide lines; they are not part of this task. See [[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]].

## Next Actions
- 2026-12-17: the work is done and only the gate holds it: the validator (VERIFY-ACCEPTANCE) will not accept `done` until TST-0003, the linked device check is settled. Set it to done when that check is run.
- Edwin installs v0.0.18 (on the device in MyStyle, md5 checked). They draw one box face and one three-face corner with the straight-line tool, lasso each and tap "Draw guides" ([[TST-0003-Guides-From-Marks-On-Device]] step 10). They also try "Vertical lines: Off" ([[TASK-0018-Vertical-Lines-On-Off]]).
- Things to watch on the device: receding lines that stop short of the horizon are now left out, because a crossing line must touch it; a shared box edge drawn twice splits the box in two; a face whose sides are within 2 degrees of parallel gives no point for that pair.
- Edwin's decisions, in their words: "yes" to one face giving two points and a corner giving three; "I will test 0.17 when the new functionality is in."
- Edwin said "yes to both" (2026-12-10): always draw a dark grey horizon through the level vanishing points, and run a device probe for fish-eye guides made of short straight pieces ([[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]]). Before implementing, Edwin asked: "one horizontal face can result in either one or 2 vanishing points?" Answer given: yes. A level face gives 1 point (one pair of sides level on the page) or 2 (both pairs converge). An upright wall gives 1 point, plus a third only if its upright sides lean. The earlier chat description, "the side of a building gives two points", was wrong; the code was already right. Waiting for Edwin to confirm. Then write one task note for the horizon and one for the probe, and build both.
- Set aside: pairing loose lines by pen colour or by drawing order, and a question screen with pictures.
- Nothing since commit e3ed3dc is committed; Edwin has not asked for a commit yet.
