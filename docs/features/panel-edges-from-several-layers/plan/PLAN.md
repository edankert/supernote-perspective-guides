---
type: "[[plan]]"
title: "Panel edges from several layers plan"
status: draft
owner: user:edwin
created: 2026-12-16
updated: 2026-12-18
source: ["Edwin, 2026-12-16: \"Create the following features: We need to be able to select the layers (including the template layer) used for the panels. This also means that we need to be able to ignore the template layer as well. We need to be able to specify the thickness of the lines (this needs to be standardised across the plugins).\""]
implements: ["[[FEAT-0009-Panel-Edges-From-Several-Layers]]"]
related: ["[[TASK-0043-Stop-At-Chooses-A-Layer]]"]
---

# Panel edges from several layers plan

## Delivery sequence
1. Copy the shared `src/panels.ts` and `src/pixels.ts` unchanged, with a test that fails when a copy differs from the shared file. The choice becomes the shared set of ticks, and `pageStrokeKind` calls the shared `wallKind` ([[TASK-0074-Panel-Edge-Choices-Become-A-Set]]).
2. The draw reads the panel from that set: no template read when the template is unticked, the ticked layers applied bottom to top, and the panel found with the shared `findPanel`, in this plugin's own `prepareTemplateRegion` ([[TASK-0075-Panel-Read-From-The-Ticked-Layers-In-Layer-Order]]).
3. The "Panel edges" page becomes a ticked list that stays open, built from the shared choice functions, and README and TST-0007 follow ([[TASK-0076-Panel-Edges-Page-With-Ticks]]). Build with `npm run build:plugin`.
4. Edwin runs [[TST-0009-Panel-Edges-From-Several-Layers-On-Device]] on the Supernote ([[TASK-0077-Run-Panel-Edges-From-Several-Layers-On-Device]]).

## Dependencies
- **Hard:** step 2 and step 3 need step 1's types. Step 4 needs a build with steps 1 to 3.
- **Hard, across features in 1.3.0:** step 1 after [[TASK-0078-Marks-And-Panel-Edges-Skip-Tagged-Guides]] (FEAT-0010), because both change `pageStrokeKind`. Step 2 after [[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]] (FEAT-0013), because both change `prepareTemplateRegion`. Step 3 after [[TASK-0093-Sub-Pages-Show-Only-Back]] (FEAT-0013), because both change the "Panel edges" page.
- Step 4 runs in the one 1.3.0 tablet session, beside [[TASK-0096-Run-The-Fixes-On-The-Tablet]]. The whole 1.3.0 order is in the plan of [[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]].

## Open questions
- Answered by Edwin on 2026-12-16: white clears lines on lower layers; the template's line is labelled "Background Layer"; there is no "None" line ([[FEAT-0009-Panel-Edges-From-Several-Layers]], "Decision record").
- Whether the shared summary cut-off of 40 characters fits the row. TASK-0076 checks it on the computer and TASK-0077 on the device; a change goes back to the shared file as a follow-up.

## Shared code
The two copied files are never edited here (RISK-0010). The rules they follow are in `../supernote-plugins-common/docs/reference/REF-0012-Picking-A-Panel.md`; where they differ from what FEAT-0009 first said, the note's "Shared picking code" lists it.
