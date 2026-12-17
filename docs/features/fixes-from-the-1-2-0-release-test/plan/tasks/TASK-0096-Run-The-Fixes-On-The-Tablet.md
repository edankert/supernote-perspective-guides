---
type: "[[task]]"
id: TASK-0096
title: "Run the four fixes on the tablet: TST-0003 step 10 and TST-0005 steps 19, 28 and 31"
status: backlog
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Plan the fixes for the 1.3.0 release\""]
parent: "[[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]"
effort: "S"
due: ""
depends: ["[[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]]", "[[TASK-0093-Sub-Pages-Show-Only-Back]]", "[[TASK-0094-Fan-Screen-Closes-After-A-Good-Draw]]", "[[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]]"]
blocks: []
related: ["[[ISS-0007-Guides-Stop-At-A-Lone-Straight-Line-Inside-The-Panel]]", "[[ISS-0008-Sub-Pages-Show-Close-As-Well-As-Back]]", "[[ISS-0009-New-Layer-Offered-When-The-Page-Has-No-Room]]", "[[ISS-0010-Fan-Screen-Stays-Open-After-A-Draw]]", "[[REL-0003-v1.2.0]]"]
tests: ["[[TST-0003-Guides-From-Marks-On-Device]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]", "[[TST-0007-Drawn-Panels-On-Device]]"]
---

# Run the four fixes on the tablet: TST-0003 step 10 and TST-0005 steps 19, 28 and 31

Edwin checks on the Supernote that the four fixes work, in one session on one build. The results go to the ledger, `docs/releases/ledgers/WORKING-supernote.json`. A pass on TST-0003 replaces the fail recorded on 2026-12-17 for [[ISS-0007-Guides-Stop-At-A-Lone-Straight-Line-Inside-The-Panel]].

## Definition of Done
- [ ] One build with all four fixes, made with `npm run build:plugin` and copied with `npm run install:device`; its version and md5 are written in Notes.
- [ ] [[TST-0003-Guides-From-Marks-On-Device]] step 10 on page A of a Sketchbook note, with the X of step 1 on "Main Layer": the guides run past the X with no gap.
- [ ] [[TST-0005-Redesigned-Guides-Screen-On-Device]] step 19: the Layer page shows only ‹, no ✕. Also look at the Panel edges page.
- [ ] [[TST-0005-Redesigned-Guides-Screen-On-Device]] step 28, as rewritten by [[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]]: on a full page "+ New layer" is greyed out with the sentence.
- [ ] [[TST-0005-Redesigned-Guides-Screen-On-Device]] step 31: after "Draw fan" the screen closes by itself and the page shows the fan.
- [ ] A look at [[TST-0007-Drawn-Panels-On-Device]] step 1: a divider drawn from a box's top line to its bottom line still splits the box.
- [ ] One look at layer ids: delete the middle one of three added layers, then make a new layer from the plugin. The device log shows the id it got. Record it in `../supernote-plugins-common/docs/reference/REF-0002-Layers.md`.
- [ ] The device log's `panel: fill islands` time for the TST-0003 step 10 draw is written in Notes.
- [ ] One ledger entry per check, with Edwin's result for TST-0003 and TST-0005.
- [ ] Each issue's tablet step has passed before the issue is set to `fixed` (close-out of each fix task).

## Notes
- The tablet steps live in the cockpit's release test, section "Guides on the tablet" (`docs/tests/acceptance/release-test/guides-on-the-tablet.md`). If the rewritten steps change what that section owes, run `python3 tools/scripts/release-test.py --check` and update the section (`tools/skills/release-test-procedure/SKILL.md`).
