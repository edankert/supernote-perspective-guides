---
type: "[[plan]]"
title: "Line width plan"
status: draft
owner: user:edwin
created: 2026-12-16
updated: 2026-12-18
source: ["Edwin, 2026-12-16: \"Create the following features: We need to be able to select the layers (including the template layer) used for the panels. This also means that we need to be able to ignore the template layer as well. We need to be able to specify the thickness of the lines (this needs to be standardised across the plugins).\""]
implements: ["[[FEAT-0010-Line-Width]]"]
related: ["[[ADR-0001-Line-Widths-Shared-By-The-Drawing-Plugins]]", "[[TASK-0073-Guide-Lines-Carry-A-Tag]]"]
---

# Line width plan

## Delivery sequence
1. Every guide line carries the `pg1` tag, and Replace removes by tag ([[TASK-0073-Guide-Lines-Carry-A-Tag]], under [[FEAT-0012-Guide-Lines-Carry-A-Tag]]). Not part of this feature, but it must land first.
2. The lasso and the panel search skip tagged lines, at any width ([[TASK-0078-Marks-And-Panel-Edges-Skip-Tagged-Guides]]).
3. The "Line width" row and its sub-page listing every pen size (0.05 to 2.0) on both screens, the chosen size on every line at the Supernote pen's measured width, the horizon one size wider, and the README ([[TASK-0079-Line-Width-Lists-Every-Pen-Size]]). Build with `npm run build:plugin`.
4. Edwin runs [[TST-0010-Line-Width-On-Device]] on the Supernote ([[TASK-0080-Run-Line-Width-On-Device]]).

## Dependencies
- **Hard:** TASK-0073 before steps 2 and 3. Step 2 before step 3, so no build ever draws a wide guide the lasso would take for a mark.
- **Hard, across features in 1.3.0:** step 3 after [[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]] (FEAT-0013), which adds a "Layer" row and sub-page to the same fan screen. [[TASK-0074-Panel-Edge-Choices-Become-A-Set]] (FEAT-0009) after step 2, because both change `pageStrokeKind`. [[TASK-0107-Guides-Go-On-The-Page-As-One-Sticker]] (FEAT-0015) after step 3, because both change `drawSegments` and the sticker must carry the chosen width.
- Step 4 runs in the one 1.3.0 tablet session, beside [[TASK-0096-Run-The-Fixes-On-The-Tablet]]. The whole 1.3.0 order is in the plan of [[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]].

## Open questions
- All answered by Edwin on 2026-12-16 ([[FEAT-0010-Line-Width]], "Decision record"). The latest, in chat, replaces Thin, Medium and Thick with every pen size plus 0.05 and 0.075; the horizon's "one step wider" is one size step in that list.
- Not yet known: whether 0.075 (144 units) draws visibly between 0.05 and 0.1, and whether plugin lines match pen lines of the same size. TASK-0080 checks both.
