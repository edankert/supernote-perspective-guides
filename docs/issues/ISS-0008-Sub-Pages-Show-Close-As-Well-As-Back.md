---
type: "[[issue]]"
id: ISS-0008
title: "The Layer and Panel edges pages show a ✕ next to the ‹, where only ‹ should show"
status: open
phase:
owner: unassigned
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17, during the release test of 1.2.0, TST-0005 step 19: \"The layers are in the same order but the layers page has an x on it, this should only be the < button.\""]
reported_by: "user:edwin"
question: ""
severity: low
component: "App.tsx (TitleBar)"
parent: "[[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]"
related: ["[[FEAT-0004-Guides-Screen-Redesign]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]", "[[REL-0003-v1.2.0]]"]
tests: ["[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
---

# The Layer and Panel edges pages show a ✕ next to the ‹, where only ‹ should show

## Problem
On the "Layer" page of the guides screen, the black bar at the top shows both a ✕ and a ‹. Edwin expects only the ‹ there, the button that goes back to the main guides screen. The "Panel edges" page has the same bar, so it shows both too.

The cause: `TitleBar` in `App.tsx` always draws the ✕, which closes the plugin, and adds the ‹ when the page has `onBack`. Its comment says so: "✕ closes the plugin, ‹ (on a sub-page) goes back".

> [!quote] As reported — 2026-12-17 (user:edwin)
> The layers are in the same order but the layers page has an x on it, this should only be the < button.

## Repro
On 1.2.0 (REL-0003): lasso an X in a standard note, tap "Draw guides", then tap the "Layer" row (or the "Panel edges" row).

## Expected
The bar shows only ‹ at the left and the page title. Tapping ‹ goes back to the main guides screen.

## Actual
The bar shows ✕ and ‹ side by side. The ✕ closes the plugin from the sub-page.

## Evidence
- `App.tsx` lines 109 to 126 (`TitleBar`): the ✕ `Pressable` is drawn unconditionally; the ‹ one only when `onBack` is set. Line 656 passes `onBack` on the Layer and Panel edges pages.
- The rest of TST-0005 step 19 held: the plugin's layer list is in the same order as the Layers panel.

## Next Actions
- [ ] Planned for 1.3.0 on 2026-12-17: [[TASK-0093-Sub-Pages-Show-Only-Back]], under [[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]. The tablet check is [[TASK-0096-Run-The-Fixes-On-The-Tablet]].
- [ ] Not fixed yet; Edwin reported it during the release test. Edwin decided on 2026-12-17 (card 64e0638992a0): fix it after the 1.2.0 release test, in the next release together with [[ISS-0007-Guides-Stop-At-A-Lone-Straight-Line-Inside-The-Panel]]. Whoever plans it: on a sub-page, draw ‹ in the ✕'s place and no ✕. Update the computer test that checks the bar (`__tests__/device-checks/screen.test.tsx`) and TST-0005's wording if it names the ✕ on a sub-page.
