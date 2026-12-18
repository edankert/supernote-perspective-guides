---
type: "[[feature]]"
id: FEAT-0013
title: "Fixes from the 1.2.0 release test: guides past a lone line, one back button, no new layer on a full page, a fan screen that closes"
status: planned
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-18
source: ["Edwin, 2026-12-17: \"Plan the fixes for the 1.3.0 release\"", "Edwin, 2026-12-17, cockpit card 64e0638992a0 on ISS-0008: fix it after the 1.2.0 release test, \"in the next release with ISS-0007\"", "Edwin, 2026-12-17, cockpit card 99d4db789a1d: answers to open questions 1 and 2, and what else goes into 1.3.0", "Edwin, 2026-12-18, cockpit card f1395b9366f6: open question 3, the fan's Layer row only on a full page"]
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
related: ["[[FEAT-0006-Panels-Drawn-On-The-Page]]", "[[FEAT-0004-Guides-Screen-Redesign]]", "[[FEAT-0002-Two-And-Three-Point]]", "[[REL-0003-v1.2.0]]", "[[TST-0003-Guides-From-Marks-On-Device]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]", "[[RISK-0008-Panel-Found-From-The-Page-May-Be-Wrong-Or-Slow]]", "[[RISK-0005-Drawing-On-A-Users-Layer]]", "[[FEAT-0012-Guide-Lines-Carry-A-Tag]]", "[[FEAT-0010-Line-Width]]", "[[FEAT-0009-Panel-Edges-From-Several-Layers]]"]
---

# Fixes from the 1.2.0 release test: guides past a lone line, one back button, no new layer on a full page, a fan screen that closes

## Goal
Edwin found four faults while he ran the 1.2.0 release test on the tablet on 2026-12-17, and decided each one is fixed in the next release, 1.3.0. This feature holds one task per fault, plus the one tablet session for all of 1.3.0. The faults live in features that are finished and released ([[FEAT-0006-Panels-Drawn-On-The-Page]] and [[FEAT-0004-Guides-Screen-Redesign]]), so the fixes get a feature of their own, as [[FEAT-0012-Guide-Lines-Carry-A-Tag]] did for TASK-0073.

## What 1.3.0 holds
Edwin decided on 2026-12-17 (cockpit card 99d4db789a1d, question 3) that 1.3.0 holds more than the fixes. Four features are planned into it:
- This feature: the four fixes.
- [[FEAT-0012-Guide-Lines-Carry-A-Tag]]: every new guide line carries a hidden tag (`pg1|…` in the line's `userData`) naming its draw and its kind.
- [[FEAT-0010-Line-Width]]: a "Line width" row with every Supernote pen size and two thinner ones. It needs the tag of FEAT-0012.
- [[FEAT-0009-Panel-Edges-From-Several-Layers]]: the "Panel edges" page ticks any number of layers and the template.

Edwin's answer named FEAT-0010 "and/or" FEAT-0009, "and FEAT 0012 and possibly more". Both FEAT-0010 and FEAT-0009 are planned in. FEAT-0009 is built last, so it can move to the next release without undoing anything if 1.3.0 has to be shortened. The build order across all four features is in the plan (`plan/PLAN.md`).

How a release target is recorded here: each feature says "Planned for 1.3.0" in its note, and the `release:` field stays empty. The release note, REL-0004, is written at release preparation (`tools/skills/release-prep/SKILL.md`, step 3), and the `release:` fields point to it from then on, as FEAT-0006 does for 1.1.0. The project has no active phase, so `phase:` stays empty too.

## Scope
In scope, one task each:
1. **Guides stop at a lone line inside the panel** ([[ISS-0007-Guides-Stop-At-A-Lone-Straight-Line-Inside-The-Panel]]). A straight line, or an X, that closes nothing off no longer stops the guides, on any layer. A closed shape stops them only when it is on a panel-edge source: the template, or a layer chosen under "Panel edges" (Edwin, 2026-12-17, open question 1). A closed shape on any other layer does not stop them. Task: [[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]].
2. **The Layer and Panel edges pages show ✕ next to ‹** ([[ISS-0008-Sub-Pages-Show-Close-As-Well-As-Back]]). On those two pages the bar shows only ‹. Task: [[TASK-0093-Sub-Pages-Show-Only-Back]].
3. **The fan screen stays open after a good draw** ([[ISS-0010-Fan-Screen-Stays-Open-After-A-Draw]]). The "One-point perspective" screen closes by itself, as the guides screen does. Task: [[TASK-0094-Fan-Screen-Closes-After-A-Good-Draw]].
4. **"+ New layer" on a page that has no room** ([[ISS-0009-New-Layer-Offered-When-The-Page-Has-No-Room]]). A new layer takes the lowest free layer id of 1, 2 and 3. When none is free, the plugin offers no new layer and says why in a plain sentence. On such a page with no "Guides" layer, the fan screen shows a "Layer" row that starts on the layer the user is drawing on, and a tap opens the Layer page (Edwin, 2026-12-17, open question 2). Task: [[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]].
5. **The tablet session** for the whole 1.3.0 build: the steps these fixes change, and the tag's look on the tablet, in the same session as the checks of FEAT-0010 and FEAT-0009. Task: [[TASK-0096-Run-The-Fixes-On-The-Tablet]].

Not in scope:
- Tone Fill has the same layer fault as item 4. It is filed in that repo as `supernote-tone-fill` ISS-0003 and is fixed there, not here.
- Other open work that Edwin's "possibly more" may mean. None of it is planned into 1.3.0; each line gives its size and a recommendation:
  - [[FEAT-0008-Guides-In-Real-Time-Recognition-Notes]] (guides in real-time recognition notes, size M). It starts with a device probe that could stop it: does the tablet accept inserted lines in such a note, and does it read them as handwriting? Recommendation: not in 1.3.0. The two probe questions could be tried during the 1.3.0 tablet session, and the feature planned for the release after if both answers are good.
  - [[FEAT-0014-Multiple-Fish-Eyes-In-One-Drawing]] (several fish-eyes in one draw, size L). It needs a new rule to tell a row of crosses from a box, and a way to cut one ball's curves at another. Recommendation: not in 1.3.0. First try the workaround in its note on the tablet, as its open question 1 suggests.
  - [[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]] (curved guides, no code left). [[FEAT-0003-Curved-Guides]] built them and is done. Recommendation: set the issue to `fixed` in a documentation-only close-out, outside the 1.3.0 build.
  - [[ISS-0003-A-Draw-Stops-While-The-Tablet-Sleeps]] (a draw stops while the tablet sleeps, size S to M for what is left). The keep-awake request shipped in 1.2.0, and four draws on 2026-12-15 showed no sleep. The sleep clock and the on-screen notice are not built. Recommendation: not in 1.3.0; Edwin decides at triage whether the rest is still wanted or the issue is declined.
  - [[ISS-0004-A-Long-Leaning-Horizon-Line-Gives-No-Tilt]] (a long leaning horizon line gives no tilt, size S). Edwin said on 2026-12-15 "Do not change the cross rule, mark for future". Recommendation: leave it for a later release.
  - TASK-0042, saving the page as a template, is parked by Edwin since 1.1.0 ("this works satisfactory"). Recommendation: leave it parked.

## Acceptance
- On a Sketchbook page with an X drawn on "Main Layer" in the middle, guides drawn from three marks lower down run past the X up to the Sketchbook frame ([[TST-0003-Guides-From-Marks-On-Device]] step 10).
- A closed square of straight lines inside the panel keeps the guides out when its layer is a panel-edge source, and has guides running through it when its layer is not.
- A straight line that touches the panel's edge still splits the panel, and a closed shape of straight lines around the marks still becomes the panel (the decision of 2026-12-11 in [[FEAT-0006-Panels-Drawn-On-The-Page]], open question 1).
- The "Layer" and "Panel edges" pages show ‹ at the left of the bar and no ✕. The main guides screen and the fan screen still show ✕.
- After a good "Draw fan", the progress bar fills and the "One-point perspective" screen closes by itself. A failed draw, or a draw with "Old guides: Keep", keeps the screen open with its sentence.
- On a page whose layer ids 1, 2 and 3 are all in use, the Layer page shows "+ New layer" greyed out with a sentence saying the page has no room for another layer. No draw on such a page shows the SDK's text "insertLayer failed: … (code 107)".
- On such a page with no "Guides" layer, the fan screen shows a "Layer" row on the current layer. "Draw fan" draws the fan there, and "Old guides: Replace" removes only the plugin's guides on that layer, never the user's lines.
- On a page that has layer ids 1 and 3 but not 2, a new layer gets id 2.
- `npm test` passes, and CI is green.

## Verification
Not run yet. Each task names the computer tests it adds or changes. [[TASK-0096-Run-The-Fixes-On-The-Tablet]] names the tablet steps to rerun, and their results go to `docs/releases/ledgers/WORKING-supernote.json`.

## Links
- Plan, with the build order for all of 1.3.0: [[PLAN|plan/PLAN.md]]
- Issues fixed: [[ISS-0007-Guides-Stop-At-A-Lone-Straight-Line-Inside-The-Panel]], [[ISS-0008-Sub-Pages-Show-Close-As-Well-As-Back]], [[ISS-0009-New-Layer-Offered-When-The-Page-Has-No-Room]], [[ISS-0010-Fan-Screen-Stays-Open-After-A-Draw]]
- Tasks: [[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]], [[TASK-0093-Sub-Pages-Show-Only-Back]], [[TASK-0094-Fan-Screen-Closes-After-A-Good-Draw]], [[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]], [[TASK-0096-Run-The-Fixes-On-The-Tablet]]
- Shared layer facts: `../supernote-plugins-common/docs/reference/REF-0002-Layers.md`
- Code: `src/pixels.ts`, `src/supernote.ts` (`prepareTemplateRegion`, `readPageStrokes`, `drawSegments`), `src/plan.ts` (`resolveLayerChoice`, `chooseGuidesLayer`, `defaultLayerChoice`, `fanRows`, `closesAfterDraw`, `afterDrawMessage`), `App.tsx` (`TitleBar`, the fan screen's `draw`, `finishDraw`, the Layer page)

## Impact analysis (2026-12-17)
Checked: [[FEAT-0006-Panels-Drawn-On-The-Page]] (scope and open questions 1 and 2), [[FEAT-0004-Guides-Screen-Redesign]] (scope items 8 and 12, acceptance), [[FEAT-0002-Two-And-Three-Point]] and its waiver on [[TST-0003-Guides-From-Marks-On-Device]], [[FEAT-0012-Guide-Lines-Carry-A-Tag]], [[FEAT-0009-Panel-Edges-From-Several-Layers]], [[FEAT-0010-Line-Width]], [[ADR-0001-Line-Widths-Shared-By-The-Drawing-Plugins]], and the risks [[RISK-0003-New-SDK-Calls]], [[RISK-0005-Drawing-On-A-Users-Layer]] and [[RISK-0008-Panel-Found-From-The-Page-May-Be-Wrong-Or-Slow]]. The project has no `REQ-*` notes and no phases apart from the parking lot. Rechecked after Edwin's answers of 2026-12-17.
- **No contradiction with a decision.** FEAT-0006 open question 1 keeps a closed shape around the marks as the panel; item 1 keeps that. FEAT-0004 scope item 12 already says the screen closes after a good draw; item 3 extends it to the fan screen, which FEAT-0004's acceptance names as [[ISS-0010-Fan-Screen-Stays-Open-After-A-Draw]].
- **Edwin's rule for closed shapes needs no new setting.** The walls the guides stop at come only from the template and the layer chosen under "Panel edges" (`readPageStrokes`). A closed shape on another layer is never read, so it already lets guides through. FEAT-0009 makes the choice a set of ticks; the same rule holds on the ticked layers. TASK-0092 therefore does not wait for FEAT-0009 ("Order with FEAT-0009" in that task).
- **The fan screen can now draw on a user's layer (RISK-0005).** Today the fan only draws on its own "Guides" layer, and "Replace" empties that whole layer. On a full page item 4 lets the fan draw on a layer the user picks. There, "Replace" must remove only the plugin's guides, as the guides screen does, or it would delete the user's drawing. TASK-0095 states this and tests it.
- **The four features in 1.3.0 change the same code.** `prepareTemplateRegion`: TASK-0092 and TASK-0075. The "Panel edges" page: TASK-0093 and TASK-0076. `pageStrokeKind`: TASK-0078 and TASK-0074. The fan screen's rows and sub-pages: TASK-0095 and TASK-0079. Each pair is ordered by a `depends:` on the later task, so no task is built against code that is about to change under it.
- **The guides screen gets one more row.** FEAT-0010 adds "Line width", and on a full page the fan screen gets "Layer" from item 4. FEAT-0010's note covers the compact screen ("One more row on the compact screen").
- **Released notes stay as they are.** FEAT-0004 and FEAT-0006 are `done` and released, so no task is added to them (ADR-0048).
- **Risk scan.** Two triggers apply. Item 1 adds a pass over the page grid to every draw that finds a panel, a runtime increase; [[RISK-0008-Panel-Found-From-The-Page-May-Be-Wrong-Or-Slow]] covers the panel's draw time, and [[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]] logs the new step's time. Item 4 lets the fan draw on a user's layer; [[RISK-0005-Drawing-On-A-Users-Layer]] covers it, and TASK-0095 never empties such a layer. No other trigger applies: no new dependency, environment variable, path, or credential.

## Open questions
1. **Should guides run through a closed shape drawn inside the panel?** Answered by Edwin on 2026-12-17: no, a closed shape still stops them, but "only for a closed shape which is in a layer which is marked as a layer which contains the panels to stop drawing at". Built as Scope item 1 and [[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]], "Which ink can stop the guides".
2. **What does the fan screen do on a full page that has no "Guides" layer?** Answered by Edwin on 2026-12-17: "It needs to open the page and allow to select a layer, default to current layer." Built as Scope item 4 and [[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]], item 6. The guides screen starts on the current layer on such a page as well, so both screens behave alike.
3. **Should the fan screen show its "Layer" row on every page, or only on a full page with no "Guides" layer?** Answered by Edwin on 2026-12-18 (cockpit card f1395b9366f6): only on a full page with no room for a "Guides" layer, option (a). Built as [[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]], item 6. The options were: (a) only on such a full page. Everywhere else the fan goes on its own "Guides" layer, as in 1.2.0, and the screen keeps its short list of rows. (b) On every page in a note, as on the guides screen. The row would then start on "Guides" where the page has room for it and on the current layer where it does not; starting on the current layer everywhere would change where every fan goes. Recommendation: (a), because it changes only the case Edwin asked about. TASK-0095 builds (a) unless Edwin says otherwise.

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-17 (user:edwin)
> 3 questions
> → Accept:
> 1. ISS-0007 fix (TASK-0092): should guides run through a closed shape drawn inside the panel, such as a window or an inset panel? The plan lets guides pass only ink that closes nothing off (a lone line, an X); a closed shape still stops them. → Stop at it: Recommended, as planned. A lone line or an X no longer stops the guides; a closed shape inside the panel still does, so a drawn window keeps its inside free. — Only for a closed shape which is in a layer which is marked as a layer which contains the panels to stop drawing at.
> 2. ISS-0009 fix (TASK-0095): on a page with all five layers and no "Guides" layer, what should the fan screen ("Draw fan") do? → It needs to open the page and allow to select a layer, default to current layer.
> 3. What goes into 1.3.0 besides the four fixes (FEAT-0013)? → Fixes + more: Also plan FEAT-0010 (line width) and/or FEAT-0009 (panel edges from several layers) into 1.3.0; say which in a note. — And FEAT 0012 and possibly more.

> [!note] Answered in the bar, asked by agent:claude — 2026-12-18 (user:edwin)
> Fan screen (TASK-0095): should its new "Layer" row show on every page, or only on a full page that has no room for a "Guides" layer?
> → Accept — option 1: Full page only: Recommended, as planned. Only the case you asked about changes; on every other page the fan still draws on its own "Guides" layer.
