---
type: "[[task]]"
id: TASK-0076
title: "The Panel edges page lets several sources be ticked, and the row shows them on one line"
status: doing
phase:
owner: unassigned
created: 2026-12-16
updated: 2026-12-18
source: ["Edwin, 2026-12-16: \"Create the following features: We need to be able to select the layers (including the template layer) used for the panels. This also means that we need to be able to ignore the template layer as well. We need to be able to specify the thickness of the lines (this needs to be standardised across the plugins).\"", "Edwin, 2026-12-18, cockpit card d3f206582ddb: \"Wait in 1.3.0: Keep it in 1.3.0 and wait until the shared picker files are finished, then build on them\"; condition met 2026-12-18"]
parent: "[[FEAT-0009-Panel-Edges-From-Several-Layers]]"
effort: "S"
due: ""
depends: ["[[TASK-0074-Panel-Edge-Choices-Become-A-Set]]", "[[TASK-0093-Sub-Pages-Show-Only-Back]]"]
blocks: ["[[TASK-0077-Run-Panel-Edges-From-Several-Layers-On-Device]]"]
related: ["[[TASK-0065-Compact-Guides-Screen-Old-Guides-First]]", "[[TASK-0049-One-Button-Style-And-One-Control-Width]]", "[[RISK-0010-Copied-Panel-Files-May-Change-In-Their-Own-Repos]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0012-Screen-Tests-With-The-SDK-Mocked]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]", "[[TST-0009-Panel-Edges-From-Several-Layers-On-Device]]"]
---

# The Panel edges page lets several sources be ticked, and the row shows them on one line

The "Panel edges" row and its page stay this plugin's own screens, with ticks. The other plugins' picker, a picture of the page that the user taps, is not used here: this plugin's panel comes from the lassoed marks. The page only calls the shared functions from `src/panels.ts` (copied in TASK-0074) for its rows, its ticks and its summary.

## Definition of Done
- [x] On the "Panel edges" page (`subPage === 'edges'` in `App.tsx`), the lines come from the shared `panelChoices`, labelled with `choiceLabel` and keyed with `choiceKey`; a tick shows where `isTicked` is true. A tap on a line calls `toggleChoice`, and the page stays open. ‹ goes back to the guides screen. The lines are the page's layers top first, then "Background Layer". There is no "None" line (FEAT-0009, open question 3).
- [x] The "Panel edges" row on the guides screen shows the shared `sourcesSummary` on one line, in the same control width as the other rows.
- [x] The shared cut-off (`SUMMARY_MAX`, 40 characters) is checked against the row's width in `App.tsx` styles: a computer test renders a 40-character summary in the row and finds it on one line. If 40 does not fit, the row shortens the text on its own side (for example `numberOfLines={1}`), the copy of `panels.ts` is not edited, and a smaller cut-off goes in the report as a follow-up for the shared file. A look at the row on the device is part of [[TASK-0077-Run-Panel-Edges-From-Several-Layers-On-Device]].
- [x] `__tests__/device-checks/screen.test.tsx` (TST-0012): the tests "TST-0005.11 (step 45)" and "TST-0005.13 (step 47)" are rewritten for ticks. The page lists "Sketch", "Main Layer", "Background Layer" with ticks on "Main Layer" and "Background Layer", shows only ‹, and stays open after a tap. After unticking everything, the row reads "None" when the screen opens again.
- [x] [[TST-0005-Redesigned-Guides-Screen-On-Device]] steps 45 to 47: their Expect lines and computer-test rows match the ticked page.
- [x] README "Panel edges" bullet describes the ticks, the "Background Layer" line (the template, named as in the Layers panel), the starting choice ("Background Layer" and Main Layer), "None" when nothing is ticked, and the layer order rule: white clears panel lines on the layers below it. The screenshot `docs/images/guides-screen.png` is noted as out of date if it is not retaken.
- [x] [[TST-0007-Drawn-Panels-On-Device]] steps that say "Template only" or "None" are reworded for ticks, so the check still runs on the new build.
- [x] `src/panels.ts` and `src/pixels.ts` are not edited; the shared-files test from TASK-0074 still passes.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass, and a build is made with `npm run build:plugin`. The new version, 1.2.20, goes in this note.
- [ ] The build is installed with `npm run install:device` and the page is looked at on the tablet: the "Panel edges" page shows the ticks, a tap ticks and the page stays open, and a long summary shows on one line with "…" at its end. This needs the tablet; it is checked in [[TASK-0077-Run-Panel-Edges-From-Several-Layers-On-Device]] and the final session TASK-0096.

## Steps
- [x] Change the sub-page's `onPress` to `toggleChoice`, and drop `setSubPage('main')` from it. The remembered ticks (`stopAtMemory` today) hold a `PanelSources`, and the page opens with `sourcesAfterRemember`.
- [x] Show the summary in the row.
- [x] README, TST-0007, build.

## Notes
- Depends on [[TASK-0093-Sub-Pages-Show-Only-Back]], which changes the bar on this same page.
- The tick (`<Tick />`) is the same component the "Layer" page uses, so the two pages look alike. The difference is that "Layer" picks one and closes, while "Panel edges" ticks many and stays open. Edwin may find this confusing; TST-0009 asks him to look.

## Outcome
Built in 1.2.20. The page, the row and the screen tests were mostly in place from TASK-0074 (1.2.18), which gave the "Panel edges" page its ticks, and TASK-0075 (1.2.19), which reads the ticked layers in layer order. This task finished what was left. A tap on a line ticks or unticks it and the page stays open, with only ‹ in the bar. The page lists the layers top first, then "Background Layer", with no "None" line. The row shows `sourcesSummary` in the same control column as the other rows.

The 40-character cut-off does not fit the row: 40 characters at the row's 22-unit text are about 440 units wide, and the control column is 260 units. The row therefore keeps the text on one line itself (`numberOfLines={1}`, ending in "…"), and `src/panels.ts` is not edited. A test renders a 40-character summary ("Background Layer, " and a 22-letter layer name) and finds it as one piece of text with `numberOfLines` 1 (new helper `rowValueIsOneLine` in `test-support/screen.ts`). Follow-up for the shared file: a cut-off of about 20 characters would fit the column whole, so "Background Layer, Main Layer" (28) still shows "Background Lay…" here; the shared `SUMMARY_MAX` would have to drop to 20 for the whole name to show, which Edwin decides.

The screen tests for steps 45 and 47 already used ticks; the rest of the work was the notes. TST-0005 steps 12, 14 and their Expect lines and computer-test rows now speak of ticks, TST-0007's steps 1, 4, 5, 7 and 8 name the ticks instead of "Main Layer", "Template only" and "None", and the README "Panel edges" bullet describes the ticks, "Background Layer", the starting choice, "None", and the layer order rule. It says `docs/images/guides-screen.png` is out of date; it was not retaken.

Tests: `npm test`, 18 suites, 781 tests, all pass; `npx tsc --noEmit` is clean; eslint on `App.tsx`, `src`, `__tests__` and `test-support` has 0 errors (4 old warnings in `native-decode.test.ts`). `npm run lint` for the whole repo still reports errors only in `tools/cockpit/.../static/*.js`, which this task did not touch. `src/panels.ts` and `src/pixels.ts` are untouched and the shared-files test passes.

Status stays `doing`: `validate-docs` refuses `done` while the acceptance test TST-0009 covering this task has no ledger verdict, and that verdict needs the tablet (TASK-0077 and TASK-0096). Not done: the install on the tablet and the look at the page there (the unticked box above). Nothing was run on the tablet.

## Handoff (2026-12-18)
- **Done:** built in 1.2.20 (commit 4c65c00); the last 1.3.0 build task. The status stays `doing` until [[TST-0009-Panel-Edges-From-Several-Layers-On-Device]] has a tablet verdict ([[TASK-0077-Run-Panel-Edges-From-Several-Layers-On-Device]] inside [[TASK-0096-Run-The-Fixes-On-The-Tablet]]). 1.2.20 was copied to `MyStyle` on 2026-12-18 for Edwin's test.
- **Open:** the row cuts "Background Layer, Main Layer" to "Background Lay…"; showing it whole needs the shared `SUMMARY_MAX` lowered or shorter names, a change to the shared file (follow-up for the other plugins, Edwin's call after he sees it).
- **Edwin's words:** "start building 1.3.0 in the planned order".
