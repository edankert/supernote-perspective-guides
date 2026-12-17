---
type: "[[task]]"
id: TASK-0031
title: "Run the redesigned guides screen on a Supernote"
status: backlog
phase:
owner: user:edwin
created: 2026-12-10
updated: 2026-12-17
source: ["Edwin, 2026-12-10: the 12-point list of changes to the guides screen, quoted under Goal", "Edwin, 2026-12-10, on the proposal: \"The default layer is a new layer or an existing layer called Guides (like now)\""]
parent: "[[FEAT-0004-Guides-Screen-Redesign]]"
effort: "S"
due: ""
depends: ["[[TASK-0029-Form-Layout-And-Controls]]", "[[TASK-0030-Choose-Or-Name-The-Layer]]", "[[TASK-0032-Supernote-Style-Screen-With-Descriptions]]"]
blocks: []
related: ["[[RISK-0005-Drawing-On-A-Users-Layer]]"]
tests: ["[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
---

# Run the redesigned guides screen on a Supernote

This task runs [[TST-0005-Redesigned-Guides-Screen-On-Device]] on Edwin's Supernote and records what it shows. It needs Edwin and the device.

## Definition of Done
- [ ] Before the rest of the check: how a note without layers shows up is known. Record what `getLayers` answers for it (an empty list, only the background layer, or an error), and whether the device can make such a note at all. If the answer differs from what [[TASK-0030-Choose-Or-Name-The-Layer]] assumed, that task is fixed first. Answered on 2026-12-10 (0.0.33, a real-time recognition note, error code 804; see the Evidence of [[TST-0005-Redesigned-Guides-Screen-On-Device]]). Checked again on 1.2.0 by [[TST-0005-Redesigned-Guides-Screen-On-Device]] step 32.
- [ ] Every step of [[TST-0005-Redesigned-Guides-Screen-On-Device]] has been run, with the version and the date under its Evidence. Settled by every step of [[TST-0005-Redesigned-Guides-Screen-On-Device]] in the run of 2026-12-17.
- [ ] Each "Expect" line either held, or has a follow-up task or issue. Settled after the 2026-12-17 run, from the Evidence of [[TST-0005-Redesigned-Guides-Screen-On-Device]].
- [ ] The on-screen keyboard appears for the "New layer…" name field, and the layer gets the typed name. Settled by [[TST-0005-Redesigned-Guides-Screen-On-Device]] steps 23 and 25.
- [ ] What happens when a page already has as many layers as the device allows and "New layer…" is chosen is recorded. Settled by [[TST-0005-Redesigned-Guides-Screen-On-Device]] step 28.
- [x] The technical pen widths the device offers a user are recorded, for open question 1 on [[FEAT-0004-Guides-Screen-Redesign]]. Replaced and met (Edwin, cockpit card 603779057bf7, 2026-12-17: "Mark them replaced".): open question 1 was answered on 2026-12-12, and every pen size from 0.1 to 2.0 was measured in pixels on 2026-12-16, recorded in [[ADR-0001-Line-Widths-Shared-By-The-Drawing-Plugins]] and in supernote-plugins-common REF-0001; pen widths are now the subject of [[FEAT-0010-Line-Width]].
- [ ] Edwin has seen the screen and said whether it looks right. Settled by [[TST-0005-Redesigned-Guides-Screen-On-Device]] step 33.

## Notes
- Build with `npm run build:plugin` (it raises the version) and install with `npm run install:device`. Tell Edwin the new version.
