---
type: "[[task]]"
id: TASK-0076
title: "The Panel edges page lets several sources be ticked, and the row shows them on one line"
status: backlog
phase:
owner: unassigned
created: 2026-12-16
updated: 2026-12-17
source: ["Edwin, 2026-12-16: \"Create the following features: We need to be able to select the layers (including the template layer) used for the panels. This also means that we need to be able to ignore the template layer as well. We need to be able to specify the thickness of the lines (this needs to be standardised across the plugins).\""]
parent: "[[FEAT-0009-Panel-Edges-From-Several-Layers]]"
effort: "S"
due: ""
depends: ["[[TASK-0074-Panel-Edge-Choices-Become-A-Set]]", "[[TASK-0093-Sub-Pages-Show-Only-Back]]"]
blocks: ["[[TASK-0077-Run-Panel-Edges-From-Several-Layers-On-Device]]"]
related: ["[[TASK-0065-Compact-Guides-Screen-Old-Guides-First]]", "[[TASK-0049-One-Button-Style-And-One-Control-Width]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0012-Screen-Tests-With-The-SDK-Mocked]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]", "[[TST-0009-Panel-Edges-From-Several-Layers-On-Device]]"]
---

# The Panel edges page lets several sources be ticked, and the row shows them on one line

## Definition of Done
- [ ] On the "Panel edges" page (`subPage === 'edges'` in `App.tsx`), a tap on a line turns its tick on or off and the page stays open. ‹ goes back to the guides screen. The lines are the page's layers top first, then "Background Layer". There is no "None" line (FEAT-0009, open question 3).
- [ ] The "Panel edges" row on the guides screen shows the summary from TASK-0074 on one line, in the same control width as the other rows.
- [ ] The cut-off for the summary is set from a screenshot of the row on the device, and recorded in the constant's comment. If no screenshot can be had before the 1.3.0 tablet session, set it from the row's width in `App.tsx` styles, say so in the comment, and add a look at the row to [[TASK-0077-Run-Panel-Edges-From-Several-Layers-On-Device]].
- [ ] `__tests__/device-checks/screen.test.tsx` (TST-0012): the tests "TST-0005.11 (step 45)" and "TST-0005.13 (step 47)" are rewritten for ticks. The page lists "Sketch", "Main Layer", "Background Layer" with ticks on "Main Layer" and "Background Layer", shows only ‹, and stays open after a tap. After unticking everything, the row reads "None" when the screen opens again.
- [ ] [[TST-0005-Redesigned-Guides-Screen-On-Device]] steps 45 to 47: their Expect lines and computer-test rows match the ticked page.
- [ ] README "Panel edges" bullet describes the ticks, the "Background Layer" line (the template, named as in the Layers panel), the starting choice ("Background Layer" and Main Layer), "None" when nothing is ticked, and the layer order rule: white clears panel lines on the layers below it. The screenshot `docs/images/guides-screen.png` is noted as out of date if it is not retaken.
- [ ] [[TST-0007-Drawn-Panels-On-Device]] steps that say "Template only" or "None" are reworded for ticks, so the check still runs on the new build.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass, and a build is made with `npm run build:plugin` and installed with `npm run install:device`. The new version goes in this note.

## Steps
- [ ] Change the sub-page's `onPress` to toggle, and drop `setSubPage('main')` from it.
- [ ] Show the summary in the row.
- [ ] README, TST-0007, build.

## Notes
- Depends on [[TASK-0093-Sub-Pages-Show-Only-Back]], which changes the bar on this same page.
- The tick (`<Tick />`) is the same component the "Layer" page uses, so the two pages look alike. The difference is that "Layer" picks one and closes, while "Panel edges" ticks many and stays open. Edwin may find this confusing; TST-0009 asks him to look.
