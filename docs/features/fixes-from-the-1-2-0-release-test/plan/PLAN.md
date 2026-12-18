---
type: "[[plan]]"
title: "Fixes from the 1.2.0 release test: plan, with the build order for all of 1.3.0"
status: draft
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Plan the fixes for the 1.3.0 release\"", "Edwin, 2026-12-17, cockpit card 99d4db789a1d: \"Fixes + more ... And FEAT 0012 and possibly more.\""]
implements: []
related: ["[[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]", "[[FEAT-0012-Guide-Lines-Carry-A-Tag]]", "[[FEAT-0010-Line-Width]]", "[[FEAT-0009-Panel-Edges-From-Several-Layers]]"]
---

# Fixes from the 1.2.0 release test: plan, with the build order for all of 1.3.0

1.3.0 holds five features: the fixes of [[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]], the guide tag of [[FEAT-0012-Guide-Lines-Carry-A-Tag]], the line width of [[FEAT-0010-Line-Width]], the panel edges of [[FEAT-0009-Panel-Edges-From-Several-Layers]] and the native template decode of [[FEAT-0016-Panel-Found-In-About-A-Second]]. Edwin added FEAT-0016 on 2026-12-18 (cockpit card 8c18a0df0ab1). Its last build task, [[TASK-0099-Native-Decoding-In-Every-Panel-Plugin]], changes only `readTemplateInkMap` in `src/supernote.ts`, so it fits anywhere before the tablet session [[TASK-0096-Run-The-Fixes-On-The-Tablet]]; it is built first. Each feature keeps its own plan for its own tasks. This plan holds the one order across all of them, because several tasks of different features change the same code.

## Delivery sequence
1. [[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]] (FEAT-0013): guides run past a line or an X that closes nothing off. First, because it fixes the only fault that fails a release check ([[TST-0003-Guides-From-Marks-On-Device]] step 10). It also changes `prepareTemplateRegion` before TASK-0075 rewrites it.
2. [[TASK-0093-Sub-Pages-Show-Only-Back]] (FEAT-0013): the Layer and Panel edges pages show only ‹. Small, and every sub-page added later (the fan's Layer page, Line width, the ticked Panel edges page) then gets the right bar for free.
3. [[TASK-0094-Fan-Screen-Closes-After-A-Good-Draw]] (FEAT-0013): the fan screen closes after a good draw. Before step 4, because both change the fan screen's `draw` and its tests.
4. [[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]] (FEAT-0013): no new layer on a full page, the lowest free layer id, and the fan screen's Layer row on such a page. Before step 7, which adds another row and sub-page to the same fan screen.
5. [[TASK-0073-Guide-Lines-Carry-A-Tag]] (FEAT-0012): every guide line carries the `pg1` tag, and Replace removes by tag. Before steps 6 and 7, because a guide wider than the old pen can only be recognised by its tag.
6. [[TASK-0078-Marks-And-Panel-Edges-Skip-Tagged-Guides]] (FEAT-0010): the lasso and the panel search skip tagged guides at any width. Before step 7, so no build draws a wide guide that the lasso would take for a mark. Before step 8, because both change `pageStrokeKind`.
7. [[TASK-0079-Line-Width-Lists-Every-Pen-Size]] (FEAT-0010): the "Line width" row on both screens. It needs steps 4, 5 and 6.
8. [[TASK-0074-Panel-Edge-Choices-Become-A-Set]] (FEAT-0009): the "Panel edges" choice becomes a set of ticks, in the pure code. FEAT-0009 comes last: nothing else depends on it, so it can move to the next release without undoing anything if 1.3.0 has to be shortened.
9. [[TASK-0075-Panel-Read-From-The-Ticked-Layers-In-Layer-Order]] (FEAT-0009): the panel is read from the ticked layers. It needs step 8, and step 1 in the same function.
10. [[TASK-0076-Panel-Edges-Page-With-Ticks]] (FEAT-0009): the ticked "Panel edges" page. It needs step 8, and step 2 on the same page. Steps 9 and 10 touch different files and can be built in either order.
11. One build of everything with `npm run build:plugin`, and one tablet session with Edwin: [[TASK-0096-Run-The-Fixes-On-The-Tablet]] (the fixes and the tag), [[TASK-0080-Run-Line-Width-On-Device]] ([[TST-0010-Line-Width-On-Device]]) and [[TASK-0077-Run-Panel-Edges-From-Several-Layers-On-Device]] ([[TST-0009-Panel-Edges-From-Several-Layers-On-Device]]). One session, because Edwin sets up the tablet once and every check runs on the build that ships.

Steps 1 to 4 touch different code apart from the pair 3 and 4, so step 1 can also be built beside steps 2 to 4.

## Dependencies
- **Hard, written as `depends:` on the later task:** TASK-0095 after TASK-0094. TASK-0078 and TASK-0079 after TASK-0073. TASK-0079 after TASK-0078 and TASK-0095. TASK-0074 after TASK-0078. TASK-0075 after TASK-0074 and TASK-0092. TASK-0076 after TASK-0074 and TASK-0093. TASK-0096 after every build task of 1.3.0. TASK-0077 and TASK-0080 after their own features' build tasks.
- **Why the pairs across features:** TASK-0092 and TASK-0075 both change `prepareTemplateRegion`. TASK-0093 and TASK-0076 both change the "Panel edges" page. TASK-0078 and TASK-0074 both change `pageStrokeKind`. TASK-0095 and TASK-0079 both change the fan screen's rows and sub-pages.

## Open questions
- Questions 1 and 2 on [[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]] were answered by Edwin on 2026-12-17.
- Question 3 there, whether the fan screen's "Layer" row shows on every page, is open. [[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]] builds the recommended answer, only on a full page, until Edwin says otherwise.
