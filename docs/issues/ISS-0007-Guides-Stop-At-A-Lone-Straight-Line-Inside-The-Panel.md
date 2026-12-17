---
type: "[[issue]]"
id: ISS-0007
title: "Guides stop at a lone straight line inside the panel, though it closes nothing off"
status: open
phase:
owner: unassigned
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17, during the release test of 1.2.0, step 8 (TST-0003.10): \"Can you check the current screen, it tried to satisfy TST-0003 Step 10 ...\" and \"I would have expected the lines to continue since there was no panel in the way.\"", "Edwin, 2026-12-17: \"Create an issue for this, do not fix.\""]
reported_by: "user:edwin"
question: ""
severity: medium
component: "src/pixels.ts (applyPageStrokes, cutSegment), src/supernote.ts (prepareTemplateRegion), App.tsx (panel: cut guides)"
parent: "[[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]"
related: ["[[FEAT-0006-Panels-Drawn-On-The-Page]]", "[[TASK-0040-Panel-Edges-From-The-Page]]", "[[TST-0003-Guides-From-Marks-On-Device]]", "[[TST-0007-Drawn-Panels-On-Device]]", "[[REL-0003-v1.2.0]]"]
tests: ["[[TST-0003-Guides-From-Marks-On-Device]]"]
---

# Guides stop at a lone straight line inside the panel, though it closes nothing off

## Problem
Guides stop at any straight line on the "Panel edges" layer, even a short line in the middle of the panel that touches nothing. Edwin sees a gap behind the line, where the guides should have carried on. On page A of the release test, the guides stopped at the crossbar of the X drawn for step 1.

The cause is in how each guide is cut. The plugin first finds the panel by filling outward from the marks; a lone line does not change that panel. Then it walks each guide outward from its vanishing point and stops it at the first wall cell (`cutSegment` in `src/pixels.ts`). Every straight line drawn with Smart Straight Line on the chosen layer is a wall (`applyPageStrokes`), so a guide that runs into the X stops there.

This is not the case decided on 2026-12-11 in [[FEAT-0006-Panels-Drawn-On-The-Page]], open question 1. That decision kept a closed shape of straight lines as the panel when it surrounds the marks. Here the line surrounds nothing.

> [!quote] As reported — 2026-12-17 (user:edwin)
> Can you check the current screen, it tried to satisfy TST-0003 Step 10 ...
>
> I would have expected the lines to continue since there was no panel in the way.

## Repro
On 1.2.0 (REL-0003), Sketchbook template, "Panel edges" set to "Main Layer":
1. On "Main Layer", draw a small X near the middle of the page with Smart Straight Line.
2. In the bottom quarter, draw a nearly level line across the page and two lines that cross it near each end.
3. Lasso only those three lines (not the X), tap "Draw guides", then "Draw".

## Expected
Guides run on past the X up to the panel's edge, here the Sketchbook frame. A straight line stops guides only when it bounds the panel: it is part of the panel's edge, or it touches that edge.

## Actual
The vertical lines under the X's crossbar, and the fan lines that reach it, start or stop at the crossbar. The area above it has no guides in the X's width.

## Evidence
- Tablet screen, 2026-12-17 13:43, page 6 of 11 of a Sketchbook note: the vertical guides at about x 680 to 860 begin at the crossbar (y about 715), and a fan line from the left vanishing point ends on it.
- Device log, draw at 13:40:29: `panel: flood fill 586 ms`, `panel: cut guides 308 ms`, `draw: makeElements 89`. So the panel was found and the guides were cut against it.
- The rest of TST-0003 step 10 held: two vanishing points, a horizon through both crossings, a fan from each, vertical lines, and the guides from step 9 gone.

## Next Actions
- [ ] Planned for 1.3.0 on 2026-12-17: [[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]], under [[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]. The tablet check is [[TASK-0096-Run-The-Fixes-On-The-Tablet]].
- [ ] Not fixed now, by Edwin's decision ("do not fix"). Later the same day he answered an older cockpit card (422d2acaab6b) with "Fix now" and the comment "I thought we already created an issue for this?". The two answers disagree, so the agent asked again before changing any code. On card d06d2a716694 Edwin settled it: "Do not fix". ISS-0007 stays open for a later release. When it is planned, a task under [[FEAT-0006-Panels-Drawn-On-The-Page]] or a new feature takes it.
- [x] How far the fix goes, decided by Edwin on 2026-12-17 (cockpit card 99d4db789a1d): ink that closes nothing off never stops the guides; a closed shape still does, but only on a layer chosen under "Panel edges" or in the template. So the issue's first idea, filling every hole, is not built. The fix fills only ink that encloses nothing ([[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]], "Which ink can stop the guides").
- [ ] The step 8 result in the release test is Edwin's to record. The check's wording does not mention this case.
