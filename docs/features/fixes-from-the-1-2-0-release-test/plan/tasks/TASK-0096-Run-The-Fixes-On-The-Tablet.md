---
type: "[[task]]"
id: TASK-0096
title: "Run the 1.3.0 build on the tablet: the four fixes, the fan's Layer row and the guide tag, in the same session as the line-width and panel-edges checks"
status: backlog
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Plan the fixes for the 1.3.0 release\"", "Edwin, 2026-12-17, cockpit card 99d4db789a1d: \"Fixes + more ... And FEAT 0012 and possibly more.\""]
parent: "[[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]"
effort: "M"
due: ""
depends: ["[[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]]", "[[TASK-0093-Sub-Pages-Show-Only-Back]]", "[[TASK-0094-Fan-Screen-Closes-After-A-Good-Draw]]", "[[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]]", "[[TASK-0073-Guide-Lines-Carry-A-Tag]]", "[[TASK-0079-Line-Width-Lists-Every-Pen-Size]]", "[[TASK-0075-Panel-Read-From-The-Ticked-Layers-In-Layer-Order]]", "[[TASK-0076-Panel-Edges-Page-With-Ticks]]"]
blocks: []
related: ["[[ISS-0007-Guides-Stop-At-A-Lone-Straight-Line-Inside-The-Panel]]", "[[ISS-0008-Sub-Pages-Show-Close-As-Well-As-Back]]", "[[ISS-0009-New-Layer-Offered-When-The-Page-Has-No-Room]]", "[[ISS-0010-Fan-Screen-Stays-Open-After-A-Draw]]", "[[REL-0003-v1.2.0]]", "[[FEAT-0012-Guide-Lines-Carry-A-Tag]]", "[[TASK-0077-Run-Panel-Edges-From-Several-Layers-On-Device]]", "[[TASK-0080-Run-Line-Width-On-Device]]"]
tests: ["[[TST-0003-Guides-From-Marks-On-Device]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]", "[[TST-0007-Drawn-Panels-On-Device]]"]
---

# Run the 1.3.0 build on the tablet: the four fixes, the fan's Layer row and the guide tag, in the same session as the line-width and panel-edges checks

Edwin checks on the Supernote, in one session on one build that holds all of 1.3.0, that the four fixes work and that guides carry their tag. The results go to the ledger, `docs/releases/ledgers/WORKING-supernote.json`. A pass on TST-0003 replaces the fail recorded on 2026-12-17 for [[ISS-0007-Guides-Stop-At-A-Lone-Straight-Line-Inside-The-Panel]].

The same session also runs [[TASK-0080-Run-Line-Width-On-Device]] ([[TST-0010-Line-Width-On-Device]]) and [[TASK-0077-Run-Panel-Edges-From-Several-Layers-On-Device]] ([[TST-0009-Panel-Edges-From-Several-Layers-On-Device]]) on the same build. Those two stay separate tasks because each closes its own feature, but Edwin sets the tablet up once.

## Definition of Done
- [ ] One build with everything in 1.3.0, made with `npm run build:plugin` and copied with `npm run install:device`; its version and md5 are written in Notes. The build tasks this one depends on are all done.
- [ ] [[TST-0003-Guides-From-Marks-On-Device]] step 10 on page A of a Sketchbook note, with the X of step 1 on "Main Layer": the guides run past the X with no gap.
- [ ] A closed square of straight lines drawn on "Main Layer" inside the same panel, with Main Layer ticked under "Panel edges": the guides stay out of the square. With Main Layer unticked: they run through it (Edwin's rule of 2026-12-17, [[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]]).
- [ ] [[TST-0005-Redesigned-Guides-Screen-On-Device]] step 19: the Layer page shows only ‹, no ✕. Also look at the Panel edges page and the Line width page.
- [ ] [[TST-0005-Redesigned-Guides-Screen-On-Device]] step 28 and the new fan step after it, as rewritten by [[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]]: on a full page "+ New layer" is greyed out with the sentence. The fan screen shows a "Layer" row on the current layer, and "Draw fan" draws there without removing Edwin's own lines on that layer.
- [ ] [[TST-0005-Redesigned-Guides-Screen-On-Device]] step 31: after "Draw fan" the screen closes by itself and the page shows the fan.
- [ ] A look at [[TST-0007-Drawn-Panels-On-Device]] step 1: a divider drawn from a box's top line to its bottom line still splits the box.
- [ ] The guide tag ([[TASK-0073-Guide-Lines-Carry-A-Tag]]): draw guides twice with "Old guides: Replace" on a layer that also holds a figure guide from Figure Guides. The second draw removes the first guides by their tag, and the figure guide stays. The device log's count of removed lines with a tag is written in Notes.
- [ ] One look at layer ids: delete the middle one of three added layers, then make a new layer from the plugin. The device log shows the id it got. Record it in `../supernote-plugins-common/docs/reference/REF-0002-Layers.md`.
- [ ] The device log's `panel: fill islands` time for the TST-0003 step 10 draw is written in Notes.
- [ ] One ledger entry per check, with Edwin's result for TST-0003 and TST-0005.
- [ ] Each issue's tablet step has passed before the issue is set to `fixed` (close-out of each fix task).

## Notes
- The tablet steps live in the cockpit's release test, section "Guides on the tablet" (`docs/tests/acceptance/release-test/guides-on-the-tablet.md`), whose order is in `docs/tests/acceptance/RELEASE-TEST.md`. That section lists TST-0003, TST-0004 and TST-0005 today. For this session it also needs TST-0007, TST-0009 and TST-0010, and its `state:` line must name the 1.3.0 build. Run `python3 tools/scripts/release-test.py --check` and update the section (`tools/skills/release-test-procedure/SKILL.md`) before the session.
- The guide tag's tablet look is here rather than in TASK-0073, so TASK-0073 can be done on the computer and does not hold up FEAT-0010, which depends on it.
