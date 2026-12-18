---
type: "[[task]]"
id: TASK-0093
title: "The Layer and Panel edges pages show only ‹, with no ✕, and the ‹ is as big as the ✕"
status: done
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-18
source: ["Edwin, 2026-12-17, release test of 1.2.0, TST-0005 step 19: \"the layers page has an x on it, this should only be the < button.\"", "Edwin, 2026-12-17, cockpit card 64e0638992a0: fix it after the test, in the next release with ISS-0007", "Edwin, 2026-12-18, on ISS-0011: \"the back button icon < is not big enough, it seems to be significantly smaller than the usual back icon\"", "Edwin, 2026-12-18: \"Can we include the open issues (I think ISS 0003 and 0001 are fixed?) and FEAT-0008 and FEAT-0015 into this release? I think we should have enough information now for ISS-0005 and ISS-0006 has also been implemented now?\""]
parent: "[[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]"
effort: "S"
due: ""
depends: []
blocks: ["[[TASK-0076-Panel-Edges-Page-With-Ticks]]"]
related: ["[[ISS-0008-Sub-Pages-Show-Close-As-Well-As-Back]]", "[[ISS-0011-Back-Button-Smaller-Than-Close-And-System-Back]]", "[[FEAT-0004-Guides-Screen-Redesign]]"]
tests: ["[[TST-0012-Screen-Tests-With-The-SDK-Mocked]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
---

# The Layer and Panel edges pages show only ‹, with no ✕, and the ‹ is as big as the ✕

Fixes [[ISS-0008-Sub-Pages-Show-Close-As-Well-As-Back]] and [[ISS-0011-Back-Button-Smaller-Than-Close-And-System-Back]]. On the "Layer" and "Panel edges" pages of the guides screen, the black bar shows a ✕, which closes the plugin, next to the ‹, which goes back. After this task those two pages show only ‹, in the place the ✕ has on the main screen. The main guides screen and the fan screen keep their ✕. The ‹ is also drawn as big as the ✕: today it is a text character, less than half as wide as the ✕ and about 70 % of its height.

## The fix
`TitleBar` in `App.tsx` draws the ✕ always and adds the ‹ when `onBack` is set. Draw the ✕ only when there is no `onBack`, and update the comment above `TitleBar` to say so.

The ‹ itself (ISS-0011): draw it as a shape rather than the text character ‹ (U+2039). For example, a `View` with a left and a bottom border turned 45 degrees, about 22 style units across with borders about 2 units thick, so it matches the ✕ of `barIcon` (font size 34). The tap area stays at least as big as `barButton`, and `accessibilityLabel="Back"` stays. The rule for the title bar shared by the plugins is recorded in `../supernote-plugins-common/docs/reference/REF-0008-Screens-Shared-By-The-Plugins.md`; link to it rather than copy it.

## Definition of Done
- [x] `__tests__/device-checks/screen.test.tsx`: on the Layer page and on the Panel edges page, `hasButton('Back')` is true and `hasButton('Close')` is false. On the main guides screen and the fan screen, `hasButton('Close')` is true and `hasButton('Back')` is false. The tests that press 'Close' after going back to the main screen still pass.
- [x] [[TST-0005-Redesigned-Guides-Screen-On-Device]], Expect lines for steps 11 and 18: "with ‹ at the left of the bar" becomes "with only ‹ at the left of the bar, and no ✕".
- [x] The ‹ is drawn as a shape the size of the ✕, not as the text character ‹; a screen test still finds it by `accessibilityLabel="Back"`.
- [x] `npm test`, `npx tsc --noEmit` and eslint pass.

## Acceptance checks reopened
- [[TST-0005-Redesigned-Guides-Screen-On-Device]] step 19 (hand step): Edwin saw the ✕ on the Layer page there. Rerun in [[TASK-0096-Run-The-Fixes-On-The-Tablet]]; steps 11 and 18 are computer tests. The same session takes a screenshot of the Layer page and of the main screen to compare the ‹ with the ✕ (ISS-0011, "How to check").

## Notes
- [[FEAT-0009-Panel-Edges-From-Several-Layers]] is in 1.3.0, and its [[TASK-0076-Panel-Edges-Page-With-Ticks]] changes the same Panel edges page, so this task comes first (TASK-0076 depends on it).
- 1.3.0 adds two more sub-pages: the fan screen's "Layer" page ([[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]]) and the "Line width" page ([[TASK-0079-Line-Width-Lists-Every-Pen-Size]]). Both pass `onBack` to `TitleBar`, so they get only ‹ from this change with no extra work. Their own tasks test it.

## Outcome
Done on the Mac, 2026-12-18. `TitleBar` in `App.tsx` now draws the ✕ only when there is no `onBack`, and the ‹ only when there is one, so the Layer and Panel edges pages show just ‹. The ‹ is a `View` 22 units square with a 2-unit left and bottom border turned 45 degrees (`styles.backChevron`), still a `Pressable` with `accessibilityLabel="Back"` and the `barButton` tap area. The screen tests check Back present and Close absent on the two sub-pages, and Close present and Back absent on the main screen and the fan screen. TST-0005 steps 11 and 18 now expect "only ‹ at the left of the bar, and no ✕". `npm test`: 16 suites, 655 tests passed; `npx tsc --noEmit` and eslint on `App.tsx` and the screen test report nothing. Build 1.2.7 made with `npm run build:plugin`.

What the tablet must show (TASK-0096, TST-0005 step 19 and the ISS-0011 screenshots): the Layer and Panel edges pages have no ✕, and the ‹ looks about as big as the ✕ on the main screen. The chevron's size and left offset (8 units) were chosen without seeing it on the Supernote, so they may need a nudge.
