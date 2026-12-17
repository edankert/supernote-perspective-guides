---
type: "[[task]]"
id: TASK-0029
title: "Rebuild the guides screen as a form, with the new controls"
status: done
phase:
owner: user:edwin
created: 2026-12-10
updated: "2026-12-17"
source: ["Edwin, 2026-12-10: the 12-point list of changes to the guides screen, quoted under Goal", "Edwin, 2026-12-10, on the proposal: \"The default layer is a new layer or an existing layer called Guides (like now)\""]
parent: "[[FEAT-0004-Guides-Screen-Redesign]]"
effort: "M"
due: ""
depends: []
blocks: ["[[TASK-0031-Run-Redesigned-Screen-On-Device]]"]
related: ["[[TASK-0017-Guides-Stop-At-Template-Lines]]", "[[TASK-0023-Draw-Curves-And-Screen-Choices]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
---

# Rebuild the guides screen as a form, with the new controls

This task changes how the guides screen looks and what its rows offer. It covers items 1 to 7 and 10 to 12 of the agreed proposal in [[FEAT-0004-Guides-Screen-Redesign]], "Scope". The layer row is [[TASK-0030-Choose-Or-Name-The-Layer]].

## Definition of Done
- [x] Each row of the guides screen has its label in a fixed-width left column and its choices on the same line to the right. Seen on the device in 0.0.27, 2026-12-10 (screenshot over adb).
- [x] "Draw" is normal width, lined up with the choices column, under the last row. Seen on the device in 0.0.27, 2026-12-10 (screenshot over adb).
- [x] "Number of lines" is a "−  n  +" stepper: steps of 4, from 4 to 96, opening at 24. "−" is disabled at 4 and "+" at 96. The stepping rule is a pure function in `src/plan.ts` with unit tests. Settled by [[TST-0005-Redesigned-Guides-Screen-On-Device]] steps 3, 4 and 5.
- [x] "Line colour" offers "Black", "Dark grey" and "Light grey" (pen colours 0, 157 and 201). Black is added to the guide colours in `src/marks.ts`, so the plugin still recognises its own black guides. Open question 1 on the feature may change this.
- [x] "Lines" shows two picture buttons, a fan of straight lines and a fan of curved lines, each with a short caption under it. The pictures are two small PNG files under `assets/`, loaded with `require`. The chosen one is clearly marked on e-ink (for example a thick black border). Seen on the device in 0.0.27, 2026-12-10 (screenshot over adb).
- [x] The "Two points" row is labelled "Type", with "2-point" for today's "Two directions" and "4-point" for today's "Both ends" (`TWO_POINTS_CHOICES` in `src/plan.ts`). It shows in the same cases as today.
- [x] "Stop at" offers "Don't stop" as a third choice. With it, the plugin does not read the template and the guides fill the page (or the drawn frame).
- [x] The screen no longer shows "No panel: drawing on the whole page." (`describeMarks` in `src/plan.ts`); the drawn-frame size sentence stays. The template message reads "Reading your template…".
- [x] After a successful draw the plugin screen closes by itself (`PluginManager.closePluginView()`). After a failure, or a message such as "No guide line fits inside the box", it stays open. Settled by [[TST-0005-Redesigned-Guides-Screen-On-Device]] steps 6, 7 and 17 (closes) and step 15 (stays open).
- [x] The toolbar "Perspective" fan screen uses the same stepper and colour row (feature "Assumptions"). Settled by [[TST-0005-Redesigned-Guides-Screen-On-Device]] step 29.
- [x] `npm test`, `npx tsc --noEmit` and eslint pass.
- [x] The horizon is drawn one pen width thicker than the other guides, with a "Horizon: Thin / Thick" choice (Thick by default, remembered while the plugin runs), and one shade darker than the chosen line colour: light grey guides get a dark grey horizon, dark grey and black guides get a black one. `isPluginGuide` still recognises the horizon, so redrawing removes it. Edwin, 2026-12-10: "the horizon line, can we make this a little thicker then the other lines (can be an option as well) and make it a little darker then the line colour used?"
- [x] The line colour choice shows plain colour squares (black, dark grey, light grey) instead of words, with the chosen one marked by a thick border. Edwin, 2026-12-10: "can we not use text for the colours but just the colours as is used on the screen?" Seen on the device in 0.0.27, 2026-12-10 (screenshot over adb).

## Notes
- The current rows are in `App.tsx` from the `options` block onwards; the choice lists (`STOP_AT_CHOICES`, `LINES_CHOICES`, `TWO_POINTS_CHOICES`) are in `src/plan.ts`. Two tests in `__tests__/plan.test.ts` expect the "No panel" sentence and need updating.
- The "Don't stop" path: today `prepareTemplateRegion` in `src/supernote.ts` reads the template unless the lasso held a drawn frame. "Don't stop" skips it, and the area drawn is the whole page.
- The pictures can be drawn as SVG and exported to PNG at the size they show on screen. Keep them black on white with no grey fill, so they stay sharp on e-ink.

## Outcome
Built and installed as 0.0.27 (`npm run build:plugin`, `npm run install:device`). `npm test` 223 passed, 0 failed; `npx tsc --noEmit` and eslint are clean. The built package holds the two pictures (`drawable-*/assets_linesstraight.png`, `assets_linescurved.png`).

Ticked above: the colour list with black (`LINE_COLOURS` and `GUIDE_COLOURS` in `src/marks.ts`), the Type labels, "Don't stop" (`prepareTemplateRegion` returns at once and reads no template), the removed "No panel" sentence, and the horizon. Left open because they need the screen seen on the device ([[TST-0005-Redesigned-Guides-Screen-On-Device]], [[TASK-0031-Run-Redesigned-Screen-On-Device]]): the label column, the Draw button's width, the stepper, the colour squares, the picture buttons, closing after a draw, and the fan screen. The screen was not open on 0.0.27 when checked, so no screenshot of it exists.

Readings and guesses:
- Open question 1: built option (a). Black joins the guide colours, so a user's black line in the thinnest technical pen is read as a guide.
- The thick horizon is pen width 200 (`HORIZON_WIDTH_THICK` in `src/marks.ts`), one step above the 100 minimum. The width steps the device offers are not known; this is a guess for the device check. `isPluginGuide` accepts widths 100 and 200 in colours 0, 157 and 201; tests cover every colour and width the plugin paints.
- "Horizon: Thin / Thick" shows on the fan screen as well as the guides screen, since both draw a horizon. Thin is still one shade darker than the lines.
- The screen closes only when every line went in and the draw note has no "Could not…" sentence (for example a failed reload), so that sentence can be read.


Handoff 2026-12-10 (updated): 0.0.28 is now on the device with the "Guides 2" name fix; the screen layout, colour squares, picture buttons and layer row were checked on the device in 0.0.27. Still to check by Edwin: drawing (closing after a draw, thick horizon, Don't stop, a named new layer, the stepper limits, the fan screen). Earlier: 0.0.27 is built and copied to the device (223 tests pass, tsc clean). Next: Edwin reinstalls 0.0.27 on the Supernote, opens the guides screen and runs TST-0005 under TASK-0031. Edwin's decisions in their words: "The default layer is a new layer or an existing layer called Guides (like now)"; the horizon "a little thicker then the other lines (can be an option as well) and … a little darker then the line colour used"; "not use text for the colours but just the colours". Open guesses to check on the device: the thick horizon width (200) and what getLayers returns for a note without layers.

## Outcome
2026-12-17, 1.2.0, release test REL-0003: the steps this task waited on are settled. Steps 3, 4, 5, 15 and 29 are covered by computer tests that run in CI, and steps 6, 7 and 17 too; step 7 also passed on the tablet (light grey 217 to 231, horizon 157). TST-0005 is passed in the ledger. Edwin wants the fan screen to close by itself after a good draw too, which is ISS-0010 and not part of this task.
