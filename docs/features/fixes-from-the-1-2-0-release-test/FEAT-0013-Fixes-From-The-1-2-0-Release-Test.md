---
type: "[[feature]]"
id: FEAT-0013
title: "Fixes from the 1.2.0 release test: guides past a lone line, one back button, no new layer on a full page, a fan screen that closes"
status: planned
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Plan the fixes for the 1.3.0 release\"", "Edwin, 2026-12-17, cockpit card 64e0638992a0 on ISS-0008: fix it after the 1.2.0 release test, \"in the next release with ISS-0007\""]
goal: "The four faults Edwin found in the 1.2.0 release test are fixed for 1.3.0: guides run past a lone line inside the panel, the Layer and Panel edges pages show only ‹, the plugin never offers a new layer on a page with no room for one, and the fan screen closes by itself after a good draw."
requirements: []
tasks: ["[[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]]", "[[TASK-0093-Sub-Pages-Show-Only-Back]]", "[[TASK-0094-Fan-Screen-Closes-After-A-Good-Draw]]", "[[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]]", "[[TASK-0096-Run-The-Fixes-On-The-Tablet]]"]
fixes: ["[[ISS-0007-Guides-Stop-At-A-Lone-Straight-Line-Inside-The-Panel]]", "[[ISS-0008-Sub-Pages-Show-Close-As-Well-As-Back]]", "[[ISS-0009-New-Layer-Offered-When-The-Page-Has-No-Room]]", "[[ISS-0010-Fan-Screen-Stays-Open-After-A-Draw]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[FEAT-0006-Panels-Drawn-On-The-Page]]", "[[FEAT-0004-Guides-Screen-Redesign]]", "[[FEAT-0002-Two-And-Three-Point]]", "[[REL-0003-v1.2.0]]", "[[TST-0003-Guides-From-Marks-On-Device]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]", "[[RISK-0008-Panel-Found-From-The-Page-May-Be-Wrong-Or-Slow]]"]
---

# Fixes from the 1.2.0 release test: guides past a lone line, one back button, no new layer on a full page, a fan screen that closes

## Goal
Edwin found four faults while he ran the 1.2.0 release test on the tablet on 2026-12-17, and decided each one is fixed in the next release, 1.3.0. This feature holds one task per fault, plus one tablet run that checks all four. The faults live in features that are finished and released ([[FEAT-0006-Panels-Drawn-On-The-Page]] and [[FEAT-0004-Guides-Screen-Redesign]]), so the fixes get a feature of their own, as [[FEAT-0012-Guide-Lines-Carry-A-Tag]] did for TASK-0073.

## Scope
In scope, one task each:
1. **Guides stop at a lone line inside the panel** ([[ISS-0007-Guides-Stop-At-A-Lone-Straight-Line-Inside-The-Panel]]). A straight line, or an X, that closes nothing off no longer stops the guides. A closed shape still does. Task: [[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]].
2. **The Layer and Panel edges pages show ✕ next to ‹** ([[ISS-0008-Sub-Pages-Show-Close-As-Well-As-Back]]). On those two pages the bar shows only ‹. Task: [[TASK-0093-Sub-Pages-Show-Only-Back]].
3. **The fan screen stays open after a good draw** ([[ISS-0010-Fan-Screen-Stays-Open-After-A-Draw]]). The "One-point perspective" screen closes by itself, as the guides screen does. Task: [[TASK-0094-Fan-Screen-Closes-After-A-Good-Draw]].
4. **"+ New layer" on a page that has no room** ([[ISS-0009-New-Layer-Offered-When-The-Page-Has-No-Room]]). A new layer takes the lowest free layer id of 1, 2 and 3. When none is free, the plugin offers no new layer and says why in a plain sentence. Task: [[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]].
5. **The tablet run** of the steps these fixes change. Task: [[TASK-0096-Run-The-Fixes-On-The-Tablet]].

Not in scope:
- The features that are candidates for 1.3.0 but not decided: [[FEAT-0012-Guide-Lines-Carry-A-Tag]], [[FEAT-0010-Line-Width]], [[FEAT-0009-Panel-Edges-From-Several-Layers]] and [[FEAT-0008-Guides-In-Real-Time-Recognition-Notes]]. Edwin decides which of them join 1.3.0.
- Tone Fill has the same layer fault as item 4. It is filed in that repo as `supernote-tone-fill` ISS-0003 and is fixed there, not here.
- The rest of [[ISS-0003-A-Draw-Stops-While-The-Tablet-Sleeps]] and [[ISS-0004-A-Long-Leaning-Horizon-Line-Gives-No-Tilt]]. Neither was decided for 1.3.0.

## Acceptance
- On a Sketchbook page with an X drawn on "Main Layer" in the middle, guides drawn from three marks lower down run past the X up to the Sketchbook frame ([[TST-0003-Guides-From-Marks-On-Device]] step 10).
- A straight line that touches the panel's edge still splits the panel, and a closed shape of straight lines around the marks still becomes the panel (the decision of 2026-12-11 in [[FEAT-0006-Panels-Drawn-On-The-Page]], open question 1).
- The "Layer" and "Panel edges" pages show ‹ at the left of the bar and no ✕. The main guides screen and the fan screen still show ✕.
- After a good "Draw fan", the progress bar fills and the "One-point perspective" screen closes by itself. A failed draw, or a draw with "Old guides: Keep", keeps the screen open with its sentence.
- On a page whose layer ids 1, 2 and 3 are all in use, the Layer page shows "+ New layer" greyed out with a sentence saying the page has no room for another layer. No draw on such a page shows the SDK's text "insertLayer failed: … (code 107)".
- On a page that has layer ids 1 and 3 but not 2, a new layer gets id 2.
- `npm test` passes, and CI is green.

## Verification
Not run yet. Each task names the computer tests it adds or changes. [[TASK-0096-Run-The-Fixes-On-The-Tablet]] names the tablet steps to rerun, and their results go to `docs/releases/ledgers/WORKING-supernote.json`.

## Links
- Plan: [[PLAN|plan/PLAN.md]]
- Issues fixed: [[ISS-0007-Guides-Stop-At-A-Lone-Straight-Line-Inside-The-Panel]], [[ISS-0008-Sub-Pages-Show-Close-As-Well-As-Back]], [[ISS-0009-New-Layer-Offered-When-The-Page-Has-No-Room]], [[ISS-0010-Fan-Screen-Stays-Open-After-A-Draw]]
- Tasks: [[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]], [[TASK-0093-Sub-Pages-Show-Only-Back]], [[TASK-0094-Fan-Screen-Closes-After-A-Good-Draw]], [[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]], [[TASK-0096-Run-The-Fixes-On-The-Tablet]]
- Shared layer facts: `../supernote-plugins-common/docs/reference/REF-0002-Layers.md`
- Code: `src/pixels.ts`, `src/supernote.ts` (`prepareTemplateRegion`, `drawSegments`), `src/plan.ts` (`resolveLayerChoice`, `chooseGuidesLayer`, `defaultLayerChoice`, `closesAfterDraw`, `afterDrawMessage`), `App.tsx` (`TitleBar`, the fan screen's `draw`, `finishDraw`, the Layer page)

## Impact analysis (2026-12-17)
Checked: [[FEAT-0006-Panels-Drawn-On-The-Page]] (scope and open questions 1 and 2), [[FEAT-0004-Guides-Screen-Redesign]] (scope items 8 and 12, acceptance), [[FEAT-0002-Two-And-Three-Point]] and its waiver on [[TST-0003-Guides-From-Marks-On-Device]], [[FEAT-0009-Panel-Edges-From-Several-Layers]], [[FEAT-0010-Line-Width]], [[ADR-0001-Line-Widths-Shared-By-The-Drawing-Plugins]], and the risks [[RISK-0003-New-SDK-Calls]], [[RISK-0005-Drawing-On-A-Users-Layer]] and [[RISK-0008-Panel-Found-From-The-Page-May-Be-Wrong-Or-Slow]]. The project has no `REQ-*` notes and no phases apart from the parking lot.
- **No contradiction with a decision.** FEAT-0006 open question 1 keeps a closed shape around the marks as the panel; item 1 keeps that, because it lets through only ink that closes nothing off. FEAT-0004 scope item 12 already says the screen closes after a good draw; item 3 extends it to the fan screen, which FEAT-0004's acceptance names as [[ISS-0010-Fan-Screen-Stays-Open-After-A-Draw]].
- **One behaviour changes that Edwin did not name.** Today a closed shape drawn inside the panel, away from the marks, keeps guides out of its inside. Item 1 keeps that. The issue's suggested fix ("fill the holes") would have let guides run through such a shape. See Open questions.
- **Overlap with FEAT-0009.** [[TASK-0075-Panel-Read-From-The-Ticked-Layers-In-Layer-Order]] changes `prepareTemplateRegion`, which item 1 also changes, and [[TASK-0076-Panel-Edges-Page-With-Ticks]] changes the Panel edges page, which item 2 also touches. Neither conflicts, but if FEAT-0009 joins 1.3.0 its tasks should start after items 1 and 2 are done.
- **Released notes stay as they are.** FEAT-0004 and FEAT-0006 are `done` and released, so no task is added to them (ADR-0048).
- **Risk scan.** One trigger applies: item 1 adds a pass over the page grid to every draw that finds a panel, a runtime increase. [[RISK-0008-Panel-Found-From-The-Page-May-Be-Wrong-Or-Slow]] already covers the panel's draw time; [[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]] logs the new step's time so the tablet run can measure it. No other trigger applies: no new dependency, environment variable, path, or credential.

## Open questions
1. **Should guides run through a closed shape drawn inside the panel?** Example: a window drawn with straight lines in the middle of the panel, away from the marks. Assumed: no. The fix lets guides pass only ink that closes nothing off, a lone line or an X, which is what the issue's title says. The alternative is the issue's suggested fix, which lets guides run through every shape inside the panel, an inset panel included. Recommendation: no, as assumed.
2. **What does the fan screen do on a full page that has no "Guides" layer?** The fan screen has no Layer row; it draws on "Guides" and makes that layer when the page has none. Assumed: "Draw fan" is greyed out and a sentence says the page has no room for the "Guides" layer. The alternative is to draw the fan on the top layer. Recommendation: grey out, as assumed, because it never draws on a layer the user did not choose.
