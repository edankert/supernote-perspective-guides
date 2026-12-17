---
type: "[[task]]"
id: TASK-0093
title: "The Layer and Panel edges pages show only ‹, with no ✕"
status: backlog
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17, release test of 1.2.0, TST-0005 step 19: \"the layers page has an x on it, this should only be the < button.\"", "Edwin, 2026-12-17, cockpit card 64e0638992a0: fix it after the test, in the next release with ISS-0007"]
parent: "[[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]"
effort: "S"
due: ""
depends: []
blocks: ["[[TASK-0076-Panel-Edges-Page-With-Ticks]]"]
related: ["[[ISS-0008-Sub-Pages-Show-Close-As-Well-As-Back]]", "[[FEAT-0004-Guides-Screen-Redesign]]"]
tests: ["[[TST-0012-Screen-Tests-With-The-SDK-Mocked]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
---

# The Layer and Panel edges pages show only ‹, with no ✕

Fixes [[ISS-0008-Sub-Pages-Show-Close-As-Well-As-Back]]. On the "Layer" and "Panel edges" pages of the guides screen, the black bar shows a ✕, which closes the plugin, next to the ‹, which goes back. After this task those two pages show only ‹, in the place the ✕ has on the main screen. The main guides screen and the fan screen keep their ✕.

## The fix
`TitleBar` in `App.tsx` draws the ✕ always and adds the ‹ when `onBack` is set. Draw the ✕ only when there is no `onBack`, and update the comment above `TitleBar` to say so.

## Definition of Done
- [ ] `__tests__/device-checks/screen.test.tsx`: on the Layer page and on the Panel edges page, `hasButton('Back')` is true and `hasButton('Close')` is false. On the main guides screen and the fan screen, `hasButton('Close')` is true and `hasButton('Back')` is false. The tests that press 'Close' after going back to the main screen still pass.
- [ ] [[TST-0005-Redesigned-Guides-Screen-On-Device]], Expect lines for steps 11 and 18: "with ‹ at the left of the bar" becomes "with only ‹ at the left of the bar, and no ✕".
- [ ] `npm test`, `npx tsc --noEmit` and eslint pass.

## Acceptance checks reopened
- [[TST-0005-Redesigned-Guides-Screen-On-Device]] step 19 (hand step): Edwin saw the ✕ on the Layer page there. Rerun in [[TASK-0096-Run-The-Fixes-On-The-Tablet]]; steps 11 and 18 are computer tests.

## Notes
- [[FEAT-0009-Panel-Edges-From-Several-Layers]] is in 1.3.0, and its [[TASK-0076-Panel-Edges-Page-With-Ticks]] changes the same Panel edges page, so this task comes first (TASK-0076 depends on it).
- 1.3.0 adds two more sub-pages: the fan screen's "Layer" page ([[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]]) and the "Line width" page ([[TASK-0079-Line-Width-Lists-Every-Pen-Size]]). Both pass `onBack` to `TitleBar`, so they get only ‹ from this change with no extra work. Their own tasks test it.
