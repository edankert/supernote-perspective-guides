---
type: "[[plan]]"
title: "Panels drawn on the page plan"
status: active
owner: user:edwin
created: 2026-12-11
updated: 2026-12-11
source: ["Edwin, 2026-12-11: how comic pages are made today (quoted under Goal)", "Edwin, 2026-12-11, asked whether the added lines are straight lines: \"I am not sure if I used straight lines but could do from now on if really required but ideally not, I used white pen to cover the lines.\"", "Edwin, 2026-12-11, correcting the earlier answer: \"Sorry, the panel lines are always using straight lines, I am not sure about the white pen covering the template lines though.\"", "Agreed with Edwin, 2026-12-11: fix it inside Perspective Guides first; the panel is found from the page as it looks"]
implements: ["[[FEAT-0006-Panels-Drawn-On-The-Page]]"]
related: ["[[TASK-0017-Guides-Stop-At-Template-Lines]]", "[[TASK-0016-Probe-Page-Pictures]]"]
---

# Panels drawn on the page plan

## Delivery sequence
1. Find the panel from the page as it looks ([[TASK-0040-Panel-Edges-From-The-Page]]). First measure on the device how a stroke's pen width maps to page pixels. Then build the wall grid from the template's ink, dark strokes and white strokes in `src/pixels.ts` (pure functions, unit-tested on hand-made grids), and use it in `prepareTemplateRegion` in `src/supernote.ts`. Redrawing removes old guides only inside the found panel. The report names where the panel came from, and the "Stop at" words in `src/plan.ts` are checked.
2. Build with `npm run build:plugin`, install, and run [[TST-0007-Drawn-Panels-On-Device]] with Edwin on his comic page ([[TASK-0041-Run-Drawn-Panels-On-Device]]).
3. Separately, and at lower priority: probe whether `generateNotePng` can write the page picture into `MyStyle` ([[TASK-0042-Probe-Saving-The-Page-As-A-Template]]). The probe deletes its test file afterwards. Its outcome decides whether a "Save page as template" follow-up is filed.

## Dependencies
- **Hard:** step 2 needs step 1.
- **Soft:** step 3 needs nothing from steps 1 and 2. Its probe button should not ship in a release build, so it is removed before any release build, as in [[TASK-0016-Probe-Page-Pictures]].
- **Soft:** which release carries this is Edwin's decision ([[FEAT-0006-Panels-Drawn-On-The-Page]], open question 3). [[TASK-0036-Publish-On-GitHub]] stays `doing` and waits for 1.0.1.

## Open questions
- A drawing inside the panel can trap the marks (feature open question 1). Built as "accept it" until Edwin answers.
- A gap in a divider (feature open question 2). Built as "widen dark strokes by one cell".
- 1.0.1 or 1.1.0 (feature open question 3).
