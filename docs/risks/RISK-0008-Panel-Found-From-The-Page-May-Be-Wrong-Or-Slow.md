---
type: "[[risk]]"
id: RISK-0008
title: "The panel found from the page may be wrong or slow"
status: open
owner: user:edwin
created: 2026-12-11
updated: 2026-12-18
source: ["Edwin, 2026-12-11: how comic pages are made today (quoted under Goal)", "Edwin, 2026-12-11, asked whether the added lines are straight lines: \"I am not sure if I used straight lines but could do from now on if really required but ideally not, I used white pen to cover the lines.\"", "Edwin, 2026-12-11, correcting the earlier answer: \"Sorry, the panel lines are always using straight lines, I am not sure about the white pen covering the template lines though.\"", "Agreed with Edwin, 2026-12-11: fix it inside Perspective Guides first; the panel is found from the page as it looks"]
likelihood: medium
impact: medium
mitigation: ["[[TASK-0040-Panel-Edges-From-The-Page]]", "[[TASK-0041-Run-Drawn-Panels-On-Device]]"]
related: ["[[FEAT-0006-Panels-Drawn-On-The-Page]]", "[[RISK-0002-Line-Insert-Speed]]", "[[TASK-0017-Guides-Stop-At-Template-Lines]]", "[[FEAT-0016-Panel-Found-In-About-A-Second]]"]
---

# The panel found from the page may be wrong or slow

## Description
[[FEAT-0006-Panels-Drawn-On-The-Page]] finds the panel from the template's ink plus the user's dark straight lines, minus white strokes. Four things can go wrong:
- **A white stroke does not fully clear the template line.** How a stroke's `penWidth` maps to page pixels is unknown. If the plugin draws a white stroke narrower than it looks, a strip of template ink stays and the merged panel is still split.
- **A divider leaks.** A drawn straight line that stops a few pixels short of the template line leaves a gap, and the panel runs into the neighbouring one.
- **A drawing traps the marks.** A closed shape of straight lines already drawn in the panel becomes a panel of its own if the marks' centre falls inside it. Freehand drawings cannot do this, since only straight lines make panel edges (2026-12-11).
- **Several layers, or no template ([[FEAT-0009-Panel-Edges-From-Several-Layers]]).** With several layers ticked, a white stroke on a higher layer also clears lines on lower layers, so a cover-up meant for one layer may open a panel edge on another. With the template unticked, a gap in a hand-drawn box has no template line behind it, and the guides cover the whole page. Unit tests in [[TASK-0075-Panel-Read-From-The-Ticked-Layers-In-Layer-Order]] and the device check [[TST-0009-Panel-Edges-From-Several-Layers-On-Device]] cover both.
- **Each draw is slower.** Every "Template lines" draw now reads all of the page's strokes with `getElements`, not only "All layers below" draws. A page with many strokes may add seconds.

## Mitigation
- Measure pen width on the device before building, and widen white strokes by one cell if it cannot be measured ([[TASK-0040-Panel-Edges-From-The-Page]]).
- Widen dark strokes by one cell to close small gaps; unit-test a one-cell gap.
- Name the panel's source and extent in the report, so a wrong panel is visible.
- Time a draw on a busy page on the device ([[TASK-0041-Run-Drawn-Panels-On-Device]]).

## Measured draw times
Edwin's test page, 11 strokes, 2026-12-11. A draw after the template was read took about 27 s on 1.0.6 and 18.8 s on 1.0.8 ([[TASK-0044-One-Page-Read-Per-Draw]]). What is left is device calls: insert 8 s, fetch 6 s, delete 3 s. The first draw after the plugin starts also reads the template, about 24 s.

## Follow-ups on speed
The slow first template read is fixed by [[FEAT-0016-Panel-Found-In-About-A-Second]]. On the Nomad on 2026-12-18 ([[TST-0015-Panel-Found-In-About-A-Second-On-Device]]) the native decode took 573 ms (253 ms of it in Kotlin), against 25.3 s for the JavaScript decode of the same template. The costs that remain in a panel draw are `getElements` at about 1.6 s and the flood fill at about 0.75 s. The three ideas below stay parked.

Parked. Edwin, 2026-12-11, after the 1.0.10 timings: "Let's park the template saving for now, this works satisfactory." The three ideas below wait until Edwin asks for them.
- Keep the template's ink map in a file, so a restart does not cost the 24 s template read.
- Try `batchUpdatePageElements` to delete and insert in one call.
- Try `getElementNumList` and `getElement` in place of `getElements`, which returns every layer's strokes.

## Triggers
- Guides stop at a line Edwin covered in white.
- Guides spill into the next panel through a drawn divider.
- The report names a panel much smaller than the one Edwin meant.
- A draw on a full comic page takes noticeably longer than on 1.0.0.
