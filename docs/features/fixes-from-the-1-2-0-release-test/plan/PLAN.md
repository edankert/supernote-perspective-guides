---
type: "[[plan]]"
title: "Fixes from the 1.2.0 release test: plan, with the build order for all of 1.3.0"
status: draft
owner: user:edwin
created: 2026-12-17
updated: 2026-12-18
source: ["Edwin, 2026-12-17: \"Plan the fixes for the 1.3.0 release\"", "Edwin, 2026-12-17, cockpit card 99d4db789a1d: \"Fixes + more ... And FEAT 0012 and possibly more.\"", "Edwin, 2026-12-18: \"Can we include the open issues (I think ISS 0003 and 0001 are fixed?) and FEAT-0008 and FEAT-0015 into this release? I think we should have enough information now for ISS-0005 and ISS-0006 has also been implemented now?\""]
implements: []
related: ["[[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]", "[[FEAT-0012-Guide-Lines-Carry-A-Tag]]", "[[FEAT-0010-Line-Width]]", "[[FEAT-0009-Panel-Edges-From-Several-Layers]]", "[[FEAT-0008-Guides-In-Real-Time-Recognition-Notes]]", "[[FEAT-0015-Undo-A-Drawing-With-One-Tap]]", "[[FEAT-0016-Panel-Found-In-About-A-Second]]"]
---

# Fixes from the 1.2.0 release test: plan, with the build order for all of 1.3.0

1.3.0 holds seven features. [[FEAT-0016-Panel-Found-In-About-A-Second]], the native template decode, is done. Six are still to build: the fixes of [[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]], the guide tag of [[FEAT-0012-Guide-Lines-Carry-A-Tag]], the line width of [[FEAT-0010-Line-Width]], the panel edges of [[FEAT-0009-Panel-Edges-From-Several-Layers]], guides in recognition notes ([[FEAT-0008-Guides-In-Real-Time-Recognition-Notes]]) and undo of a drawing ([[FEAT-0015-Undo-A-Drawing-With-One-Tap]]). Edwin added the last two, and the open issues ISS-0004 and ISS-0011, on 2026-12-18. Each feature keeps its own plan for its own tasks. This plan holds the one order across all of them, because several tasks of different features change the same code.

## Size
21 tasks are open: 14 build tasks and 7 tablet tasks, in two tablet sittings. Before 2026-12-18 the release had 13 open tasks and one sitting. The new work is FEAT-0008 (1 build task, 2 tablet tasks), FEAT-0015 (2 build tasks, one of them large, and 2 tablet tasks) and ISS-0004 (1 build task). ISS-0011 adds no task; it is part of TASK-0093.

## Delivery sequence
1. [[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]] (FEAT-0013): guides run past a line or an X that closes nothing off. First, because it fixes the only fault that fails a release check ([[TST-0003-Guides-From-Marks-On-Device]] step 10). It also changes `prepareTemplateRegion` before TASK-0075 rewrites it.
2. [[TASK-0093-Sub-Pages-Show-Only-Back]] (FEAT-0013): the Layer and Panel edges pages show only ‹, and the ‹ is as big as the ✕ ([[ISS-0011-Back-Button-Smaller-Than-Close-And-System-Back]]). Small, and every sub-page added later (the fan's Layer page, Line width, the ticked Panel edges page) then gets the right bar for free.
3. [[TASK-0094-Fan-Screen-Closes-After-A-Good-Draw]] (FEAT-0013): the fan screen closes after a good draw. Before step 4, because both change the fan screen's `draw` and its tests.
4. [[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]] (FEAT-0013): no new layer on a full page, the lowest free layer id, and the fan screen's Layer row on such a page. Before steps 6, 9 and 10, which change the same screens and the same draw.
5. [[TASK-0111-A-Long-Leaning-Horizon-Line-Sets-The-Tilt]] (FEAT-0013, [[ISS-0004-A-Long-Leaning-Horizon-Line-Gives-No-Tilt]]): a long leaning horizon with one line across it sets the tilt. It changes only `src/marks.ts`, so it can move anywhere before the final build. It waits for Edwin to agree the rule, and is the first task to drop.
6. [[TASK-0104-A-Recognition-Note-Draws-Guides-As-A-PDF-Does]] (FEAT-0008): a recognition note draws like a PDF. After step 4, because both change which rows the screens show and when Draw is enabled.
7. [[TASK-0073-Guide-Lines-Carry-A-Tag]] (FEAT-0012): every guide line carries the `pg1` tag, and Replace removes by tag. Before steps 8, 9, 10 and 11, because a guide wider than the old pen can only be recognised by its tag, and the lasso check of step 11 reads it.
8. [[TASK-0078-Marks-And-Panel-Edges-Skip-Tagged-Guides]] (FEAT-0010): the lasso and the panel search skip tagged guides at any width. Before step 9, so no build draws a wide guide that the lasso would take for a mark. Before step 13, because both change `pageStrokeKind`.
9. [[TASK-0079-Line-Width-Lists-Every-Pen-Size]] (FEAT-0010): the "Line width" row on both screens. It needs steps 4, 7 and 8.
10. [[TASK-0107-Guides-Go-On-The-Page-As-One-Sticker]] (FEAT-0015): a draw in a note puts its guides on the page as one sticker, so one undo takes them away. It needs steps 4, 6, 7 and 9, which all change `drawSegments` or the fan's draw.
11. [[TASK-0108-Replace-Takes-Old-Guides-Away-With-The-Lasso]] (FEAT-0015): Replace takes tagged old guides away with the lasso.
12. **The early tablet sitting.** One build with `npm run build:plugin`, and Edwin runs [[TASK-0105-Try-Guides-In-A-Recognition-Note-On-The-Tablet-Early]] (FEAT-0008) and [[TASK-0109-Try-Undo-Of-A-Drawing-On-The-Tablet-Early]] (FEAT-0015). Both features rest on device behaviour nobody has seen, so they are tried before anything else is built on top. If either fails, its tasks come back out and that feature moves to a later release, without touching FEAT-0009.
13. [[TASK-0074-Panel-Edge-Choices-Become-A-Set]] (FEAT-0009): the "Panel edges" choice becomes a set of ticks, in the pure code. FEAT-0009 comes last of the build work: nothing else depends on it, so it can move to the next release without undoing anything if 1.3.0 has to be shortened.
14. [[TASK-0075-Panel-Read-From-The-Ticked-Layers-In-Layer-Order]] (FEAT-0009): the panel is read from the ticked layers. It needs step 13, and step 1 in the same function.
15. [[TASK-0076-Panel-Edges-Page-With-Ticks]] (FEAT-0009): the ticked "Panel edges" page. It needs step 13, and step 2 on the same page. Steps 14 and 15 touch different files and can be built in either order.
16. **The final tablet session.** One build of everything with `npm run build:plugin`, and one session with Edwin: [[TASK-0096-Run-The-Fixes-On-The-Tablet]] (the fixes and the tag), [[TASK-0080-Run-Line-Width-On-Device]] ([[TST-0010-Line-Width-On-Device]]), [[TASK-0077-Run-Panel-Edges-From-Several-Layers-On-Device]] ([[TST-0009-Panel-Edges-From-Several-Layers-On-Device]]), [[TASK-0106-Run-Guides-In-A-Recognition-Note-On-Device]] ([[TST-0016-Guides-In-A-Recognition-Note-On-Device]]) and [[TASK-0110-Run-Undo-Of-A-Drawing-On-Device]] ([[TST-0017-Undo-A-Drawing-On-Device]]). One session, because Edwin sets up the tablet once and every check runs on the build that ships.

Steps 1, 2, 3 and 5 touch different code, so they can also be built side by side.

## A shorter 1.3.0
If Edwin wants a shorter release, these can move to 1.3.1 without undoing anything else, in this order:
- **FEAT-0015 (steps 10, 11, the undo half of step 12, and TASK-0110): 4 tasks.** The largest new piece and the least certain: it rests on a route that has not yet run in any plugin on the tablet, and on Composition Guides' check that has not run either. Moving it also drops step 10's dependency on steps 6 and 9.
- **FEAT-0009 (steps 13 to 15 and TASK-0077): 4 tasks.** Already planned as the part to cut.
- **FEAT-0008 (step 6, the recognition-note half of step 12, and TASK-0106): 3 tasks.** Without FEAT-0015 it is the only reason for the early sitting; moved alone, its device questions could be tried in the final session instead.
- **TASK-0111 (step 5): 1 task**, if Edwin keeps his 2026-12-15 decision to leave the cross rule alone.

With all four moved, 1.3.0 is back to 9 open tasks and one sitting: FEAT-0013 without TASK-0111, FEAT-0012 and FEAT-0010.

## Dependencies
- **Hard, written as `depends:` on the later task:** TASK-0095 after TASK-0094. TASK-0078 and TASK-0079 after TASK-0073. TASK-0079 after TASK-0078 and TASK-0095. TASK-0104 after TASK-0095. TASK-0107 after TASK-0073, TASK-0079, TASK-0095 and TASK-0104. TASK-0108 after TASK-0107. TASK-0105 after TASK-0104; TASK-0109 after TASK-0108. TASK-0074 after TASK-0078. TASK-0075 after TASK-0074 and TASK-0092. TASK-0076 after TASK-0074 and TASK-0093. TASK-0096 after every build task of 1.3.0. TASK-0077, TASK-0080, TASK-0106 and TASK-0110 after their own features' tasks.
- **Why the pairs across features:** TASK-0092 and TASK-0075 both change `prepareTemplateRegion`. TASK-0093 and TASK-0076 both change the "Panel edges" page. TASK-0078 and TASK-0074 both change `pageStrokeKind`. TASK-0095, TASK-0104 and TASK-0079 all change the two screens' rows and sub-pages. TASK-0079, TASK-0104 and TASK-0107 all change `drawSegments`. TASK-0107 and TASK-0108 read the tag that TASK-0073 writes.
- **Outside this repo:** TASK-0109 first runs supernote-composition-guides' undo check (its TST-0004), which has not run on the tablet yet.

## Open questions
- Questions 1 to 3 on [[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]] are answered. Question 4 there, whether ISS-0004 goes into 1.3.0 after Edwin's "mark for future" of 2026-12-15, is open; TASK-0111 waits for it.
- [[FEAT-0015-Undo-A-Drawing-With-One-Tap]] open question 1: whether it still waits for Composition Guides' check. The plan above runs that check at the start of the early sitting.
- [[FEAT-0008-Guides-In-Real-Time-Recognition-Notes]] open question 4: what undo should do in a recognition note. It waits on the early sitting.
