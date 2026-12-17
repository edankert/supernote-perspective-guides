---
type: "[[task]]"
id: TASK-0031
title: "Run the redesigned guides screen on a Supernote"
status: done
phase:
owner: user:edwin
created: 2026-12-10
updated: "2026-12-17"
source: ["Edwin, 2026-12-10: the 12-point list of changes to the guides screen, quoted under Goal", "Edwin, 2026-12-10, on the proposal: \"The default layer is a new layer or an existing layer called Guides (like now)\""]
parent: "[[FEAT-0004-Guides-Screen-Redesign]]"
effort: "S"
due: ""
depends: ["[[TASK-0029-Form-Layout-And-Controls]]", "[[TASK-0030-Choose-Or-Name-The-Layer]]", "[[TASK-0032-Supernote-Style-Screen-With-Descriptions]]"]
blocks: []
related: ["[[RISK-0005-Drawing-On-A-Users-Layer]]", "[[RUN-SHEET-2026-12-17-Tablet-Steps-On-1.2.0]]"]
tests: ["[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
---

# Run the redesigned guides screen on a Supernote

This task runs [[TST-0005-Redesigned-Guides-Screen-On-Device]] on Edwin's Supernote and records what it shows. It needs Edwin and the device.

## Definition of Done
- [x] Before the rest of the check: how a note without layers shows up is known. Record what `getLayers` answers for it (an empty list, only the background layer, or an error), and whether the device can make such a note at all. If the answer differs from what [[TASK-0030-Choose-Or-Name-The-Layer]] assumed, that task is fixed first. Answered on 2026-12-10 (0.0.33, a real-time recognition note, error code 804; see the Evidence of [[TST-0005-Redesigned-Guides-Screen-On-Device]]). On 1.2.0 this is a computer test: [[TST-0012-Screen-Tests-With-The-SDK-Mocked]] runs TST-0005 step 32 with `getLayers` failing with the code 804 measured on 2026-12-10.
- [x] Every step of [[TST-0005-Redesigned-Guides-Screen-On-Device]] is settled, with the version and the date under its Evidence. Settled by two things together. The computer tests that TST-0005 names under "Where each step is checked" settle its steps on the computer; they are in [[TST-0012-Screen-Tests-With-The-SDK-Mocked]], [[TST-0013-Draws-Against-An-In-Memory-Note]] and [[TST-0014-Template-Tests-On-A-Built-Template-Picture]] and run in CI. Edwin's run of lines 7, 10, 11, 13, 14, 16, 18, 23 and 24 of [[RUN-SHEET-2026-12-17-Tablet-Steps-On-1.2.0]] settles the eight steps with a tablet part (7, 9, 19, 21, 23, 28, 31 and 33).
- [x] Each "Expect" line either held, or has a follow-up task or issue. Settled after the 2026-12-17 run, from the Evidence of [[TST-0005-Redesigned-Guides-Screen-On-Device]].
- [x] The on-screen keyboard appears for the "New layer…" name field, and the layer gets the typed name. Settled by line 14 of [[RUN-SHEET-2026-12-17-Tablet-Steps-On-1.2.0]] (the keyboard, TST-0005 step 23) and by [[TST-0013-Draws-Against-An-In-Memory-Note]], test "TST-0005.25 (step 59)" (the typed name goes to `insertLayer`, TST-0005 step 25).
- [x] What happens when a page already has as many layers as the device allows and "New layer…" is chosen is recorded. Settled by line 16 of [[RUN-SHEET-2026-12-17-Tablet-Steps-On-1.2.0]] (TST-0005 step 28).
- [x] The technical pen widths the device offers a user are recorded, for open question 1 on [[FEAT-0004-Guides-Screen-Redesign]]. Replaced and met (Edwin, cockpit card 603779057bf7, 2026-12-17: "Mark them replaced".): open question 1 was answered on 2026-12-12, and every pen size from 0.1 to 2.0 was measured in pixels on 2026-12-16, recorded in [[ADR-0001-Line-Widths-Shared-By-The-Drawing-Plugins]] and in supernote-plugins-common REF-0001; pen widths are now the subject of [[FEAT-0010-Line-Width]].
- [x] Edwin has seen the screen and said whether it looks right. Settled by line 24 of [[RUN-SHEET-2026-12-17-Tablet-Steps-On-1.2.0]] (TST-0005 step 33).

## Notes
- **Since 2026-12-17 ([[TASK-0089-Tablet-Checks-As-A-Cockpit-Release-Test]]):** the tablet steps of TST-0005 are tested in the cockpit's release test, section "Guides on the tablet", instead of from the run sheet. The run sheet's line numbers above still name the same steps. Each result goes to `docs/releases/ledgers/WORKING-supernote.json`, not to the check's Evidence table.
- Build with `npm run build:plugin` (it raises the version) and install with `npm run install:device`. Tell Edwin the new version.

## Outcome
2026-12-17, 1.2.0, release test REL-0003, checked by the agent from tablet screenshots and the device log while Edwin did the steps. TST-0005 is passed in the ledger. Step 7: light grey guides 217 to 231, horizon darker at 157 and about 3 px against 2. Step 9: the template read took 26 s after a restart and the guides stayed inside the top box. Step 19: the layer list is in the same order as the Layers panel (the ✕ next to ‹ is ISS-0008). Step 21: the draw on "Sketch" at 15:30 made 53 lines, and its strokes and the guides on "Guides" were there after showing the layer again. Step 23: the keyboard appeared and the name field held "Guides 2". Step 28: with 5 layers the screen said "insertLayer failed: insertLayer.layer.layerId must be <= 3 (code 107)" and no layer got guides; that is recorded and filed as ISS-0009. Step 31: one fan of 33 lines and the earlier guides gone; Edwin wants the fan screen to close by itself, filed as ISS-0010. Step 32: the real-time recognition note was refused with the sentence; recognition-note support is on FEAT-0008. Step 33: Edwin, "the guides screen looks right".
