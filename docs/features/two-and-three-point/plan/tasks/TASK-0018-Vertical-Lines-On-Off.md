---
type: "[[task]]"
id: TASK-0018
title: "Choose whether the guides include vertical lines"
status: done
phase:
owner: user:edwin
created: 2026-12-10
updated: "2026-12-17"
source: ["Edwin, 2026-12-10: \"why do we get the horizontal lines is this because we don't have the horizontal points defined?\" then, offered an on/off choice: \"yes, add the vertical lines on/off option\""]
parent: "[[FEAT-0002-Two-And-Three-Point]]"
effort: "XS"
due: ""
depends: []
blocks: []
related: ["[[TASK-0015-Any-Number-Of-Points]]", "[[TASK-0010-Draw-Guides-Lasso-Button]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0003-Guides-From-Marks-On-Device]]"]
---

# Choose whether the guides include vertical lines

With one, two, or four or more vanishing points, the guide set adds evenly spaced vertical lines for upright edges such as walls and door frames. Edwin read them as unwanted "horizontal lines". This task adds a choice on the guides screen, so the vertical lines can be left out.

## Definition of Done
- [x] The guides screen has a choice "Vertical lines" with "On" (the default) and "Off". It remembers the last choice for as long as the plugin runs, like "Stop at". Evidence: built in v0.0.17: the choice sits under "Line colour" in `App.tsx` and is kept in module state (`verticalsMemory`). It shows for hand-drawn frames, template boxes and the whole page.
- [x] With "Off", `guideSet` draws no vertical lines for any number of points; the fans and the horizon lines are unchanged. With "On", the output is the same as before. Evidence: `guideSet(points, rect, count, {verticals})` in `src/guides.ts`; the default leaves every existing test unchanged.
- [x] Unit tests cover "Off" for one, two and four points; `npm test`, `npx tsc --noEmit` and eslint pass; the rebuilt package is on the device. Evidence: two tests in `guides.test.ts`: with "Off", every line for one, two and four points aims at a point or is a horizon, and no full-height vertical line is drawn; with "On" the output equals the old output. `npm test` 119 passed; tsc and eslint clean; v0.0.17 installed in MyStyle (md5 checked by `npm run install:device`).
- [x] Edwin sees the choice work on the device. Evidence: Edwin, 2026-12-10, on v0.0.19: "That all works really well". A screenshot over USB (13:04) of page 2 of the Probe note shows guides drawn from four boxes: a one-point trapezoid, a level face with two points, a two-wall corner and a corner with leaning sides, each with its dark grey horizon.

## Notes
- Three points never draw vertical lines (the third point gives the upright direction), so the choice changes nothing there.
- The toolbar fan ("Perspective" button) has no vertical lines, so the choice is shown only on the guides screen.

## Next Actions
- 2026-12-17: the work is done and only the gate holds it: the validator (VERIFY-ACCEPTANCE) will not accept `done` until TST-0003, the linked device check is settled. Set it to done when that check is run.
- Stale: the last box is ticked on Edwin's v0.0.19 run ("That all works really well"), so installing v0.0.17 is no longer a step.
- Edwin's decision, in their words: "yes, add the vertical lines on/off option". On is the default, so nothing changes unless they pick Off.
- Nothing since commit e3ed3dc is committed; Edwin has not asked for a commit yet.
- At 11:34 on 2026-12-10 the guides screen on the device had no "Vertical lines" row, so the device was still running v0.0.16. Edwin was asked to install v0.0.17 (stale, see the first line).
- Open design question, recorded in FEAT-0002 under "Points off the page": Edwin proposed marking off-page points with a box drawn in perspective. Waiting for their answer before any new task note or code.
- After that, return focus to TASK-0017, whose remaining checks are "Stop at: All layers below" and a template with no boxes.
