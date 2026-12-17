---
type: "[[plan]]"
title: "Panel edges from several layers plan"
status: draft
owner: user:edwin
created: 2026-12-16
updated: 2026-12-17
source: ["Edwin, 2026-12-16: \"Create the following features: We need to be able to select the layers (including the template layer) used for the panels. This also means that we need to be able to ignore the template layer as well. We need to be able to specify the thickness of the lines (this needs to be standardised across the plugins).\""]
implements: ["[[FEAT-0009-Panel-Edges-From-Several-Layers]]"]
related: ["[[TASK-0043-Stop-At-Chooses-A-Layer]]"]
---

# Panel edges from several layers plan

## Delivery sequence
1. The choice becomes a set: the template tick and a list of ticked layers, with the starting choice, the remembered choice, the row summary and the report sentence, all pure and unit-tested in `src/plan.ts` ([[TASK-0074-Panel-Edge-Choices-Become-A-Set]]).
2. The draw reads the panel from that set: no template read when the template is unticked, and the ticked layers applied bottom to top in `prepareTemplateRegion` and `applyPageStrokes` ([[TASK-0075-Panel-Read-From-The-Ticked-Layers-In-Layer-Order]]).
3. The "Panel edges" page becomes a ticked list that stays open, and README and TST-0007 follow ([[TASK-0076-Panel-Edges-Page-With-Ticks]]). Build with `npm run build:plugin`.
4. Edwin runs [[TST-0009-Panel-Edges-From-Several-Layers-On-Device]] on the Supernote ([[TASK-0077-Run-Panel-Edges-From-Several-Layers-On-Device]]).

## Dependencies
- **Hard:** step 2 and step 3 need step 1's types. Step 4 needs a build with steps 1 to 3.
- **Hard, across features in 1.3.0:** step 1 after [[TASK-0078-Marks-And-Panel-Edges-Skip-Tagged-Guides]] (FEAT-0010), because both change `pageStrokeKind`. Step 2 after [[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]] (FEAT-0013), because both change `prepareTemplateRegion`. Step 3 after [[TASK-0093-Sub-Pages-Show-Only-Back]] (FEAT-0013), because both change the "Panel edges" page.
- Step 4 runs in the one 1.3.0 tablet session, beside [[TASK-0096-Run-The-Fixes-On-The-Tablet]]. The whole 1.3.0 order is in the plan of [[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]].

## Open questions
- Answered by Edwin on 2026-12-16: white clears lines on lower layers; the template's line is labelled "Background Layer"; there is no "None" line ([[FEAT-0009-Panel-Edges-From-Several-Layers]], "Decision record").
- How many characters the row's value column holds on the device. TASK-0076 measures it on the screenshot and sets the cut-off.
