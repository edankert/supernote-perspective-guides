---
type: "[[task]]"
id: TASK-0031
title: "Run the redesigned guides screen on a Supernote"
status: backlog
phase:
owner: user:edwin
created: 2026-12-10
updated: 2026-12-10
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
- [ ] Before the rest of the check: how a note without layers shows up is known. Record what `getLayers` answers for it (an empty list, only the background layer, or an error), and whether the device can make such a note at all. If the answer differs from what [[TASK-0030-Choose-Or-Name-The-Layer]] assumed, that task is fixed first.
- [ ] Every step of [[TST-0005-Redesigned-Guides-Screen-On-Device]] has been run, with the version and the date under its Evidence.
- [ ] Each "Expect" line either held, or has a follow-up task or issue.
- [ ] The on-screen keyboard appears for the "New layer…" name field, and the layer gets the typed name.
- [ ] What happens when a page already has as many layers as the device allows and "New layer…" is chosen is recorded.
- [ ] The technical pen widths the device offers a user are recorded, for open question 1 on [[FEAT-0004-Guides-Screen-Redesign]].
- [ ] Edwin has seen the screen and said whether it looks right.

## Notes
- Build with `npm run build:plugin` (it raises the version) and install with `npm run install:device`. Tell Edwin the new version.
