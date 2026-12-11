---
type: "[[feature]]"
id: FEAT-0006
title: "Panels drawn on the page: guides fill the panel Edwin drew, not the template box under it"
status: review
phase:
owner: user:edwin
created: 2026-12-11
updated: 2026-12-11
source: ["Edwin, 2026-12-11: how comic pages are made today (quoted under Goal)", "Edwin, 2026-12-11, asked whether the added lines are straight lines: \"I am not sure if I used straight lines but could do from now on if really required but ideally not, I used white pen to cover the lines.\"", "Edwin, 2026-12-11, correcting the earlier answer: \"Sorry, the panel lines are always using straight lines, I am not sure about the white pen covering the template lines though.\"", "Agreed with Edwin, 2026-12-11: fix it inside Perspective Guides first; the panel is found from the page as it looks"]
goal: "When a comic page splits a template box with a drawn line, or merges two boxes by covering the line between them in white, the guides fill the panel as the page shows it, and drawing again replaces guides only in that panel."
requirements: []
tasks: ["[[TASK-0043-Stop-At-Chooses-A-Layer]]", "[[TASK-0040-Panel-Edges-From-The-Page]]", "[[TASK-0041-Run-Drawn-Panels-On-Device]]", "[[TASK-0044-One-Page-Read-Per-Draw]]", "[[TASK-0045-Draw-Guides-Button-Stays-Enabled]]", "[[TASK-0046-Show-Progress-While-Drawing]]", "[[TASK-0047-Draw-Guides-With-Stray-Strokes-In-The-Lasso]]", "[[TASK-0050-Fixes-From-The-Panels-Review]]"]
deferred: ["[[TASK-0042-Probe-Saving-The-Page-As-A-Template]]"]
release: "[[REL-0002-v1.1.0]]"
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: "independent-reviewer ×2 in round 1, ×1 in round 2 (claude-opus-5-5, fresh contexts)"
review_date: 2026-12-11
review_verdict: approved
review_round: 2
related: ["[[FEAT-0002-Two-And-Three-Point]]", "[[FEAT-0003-Curved-Guides]]", "[[FEAT-0004-Guides-Screen-Redesign]]", "[[TASK-0016-Probe-Page-Pictures]]", "[[TASK-0017-Guides-Stop-At-Template-Lines]]", "[[RISK-0003-New-SDK-Calls]]", "[[RISK-0008-Panel-Found-From-The-Page-May-Be-Wrong-Or-Slow]]"]
---

# Panels drawn on the page: guides fill the panel Edwin drew, not the template box under it

## Goal
Comic pages often change the template's panels by hand: a drawn line splits a box into two smaller panels, and white pen over a template line merges two boxes into one bigger panel. Today the plugin ignores both and uses the template box, so guides spill across a split and stop at a line that has been painted out. After this feature, the guides fill the panel as the page shows it, and drawing again replaces guides only in that panel.

> [!quote] As reported (Edwin, 2026-12-11)
> I select a template (usually the 4 horizontal panels on a page template). On the Main Layer (the one above the template) to make smaller panels I start by adding lines (same/similar thickness as the template panel lines) and I cover over any sections of lines inbetween the panels with the background colour. To make bigger panels I cover over the lines of the template with background colour and I connect the lines of the merged panels. This works but is not ideal and does not work nicely with the perspective guides plugin.

> [!quote] Asked whether the added lines are straight lines (Edwin, 2026-12-11)
> I am not sure if I used straight lines but could do from now on if really required but ideally not, I used white pen to cover the lines.

> [!quote] A correction the same day (Edwin, 2026-12-11)
> Sorry, the panel lines are always using straight lines, I am not sure about the white pen covering the template lines though.

## What happens today
- **The panel comes from the template alone.** `prepareTemplateRegion` in `src/supernote.ts` reads the template picture into a grid of 4 × 4 pixel cells (`readTemplateInkMap`) and fills outward from the marks' centre until it meets template ink (`floodFill` in `src/pixels.ts`). Lines on the Main Layer never bound the panel.
- **"Stop at: All layers below" ignores colour and width.** It turns every stroke from `getElements` into blocked cells that cut guides (`readObstaclePolylines`). A white cover-up stroke counts as a line that stops guides, and it never clears the template line under it.
- **What Edwin sees.** In a box split by a drawn line, "Template lines" draws guides across the whole template box, and drawing again removes guides in both halves. In two boxes merged by white pen, the guides stop at the covered line.

## Scope
In scope:
1. **The panel is found from the page as it looks.** Its walls are the template's ink, plus every dark straight line on the layer chosen in "Panel edges" (item 3), minus the cells that white strokes (pen colour 254) on that layer cover. Only straight lines make walls, because Edwin's panel lines are always straight lines (his correction, quoted above); a freehand drawing inside a panel therefore never cuts it short. White strokes clear lines whether they are freehand or straight. Edwin is not sure whether his white covers are straight or freehand, so both count.
2. **What is never a wall:** the lassoed marks and the plugin's own guides (`isPluginGuide` in `src/marks.ts`), as today. White strokes never stop guides.
3. **"Panel edges" chooses where panel lines come from (changed 2026-12-11, TASK-0043; Edwin: "I think we really want to set the layer here"; renamed from "Stop at" the same day because Edwin asked what it meant and from which direction).** The row shows the current choice and opens a sub-page like the "Layer" one. The sub-page lists, top layer first as in the Layers panel, one choice per layer of the page (the template plus that layer's dark straight lines, minus that layer's white strokes), then "Template only" (the template box alone, the background layer), then "None" (the guides cover the whole page). "All lines" and the cutting of guides at strokes inside the panel are dropped. The row has a description: "Guides stop at the edges of the panel around your marks: the template's boxes plus the straight lines on this layer. White paint on this layer removes an edge. None: guides cover the whole page."
4. **Drawing again replaces guides only in the found panel.** In a split box, the other half keeps its guides.
5. **The report says where the panel came from, when the screen stays open (changed 2026-12-11, TASK-0050).** For example "Panel: the box around your marks, from the template and your lines, x 168 to 1824, y 700 to 980." It shows when no guide line fits the panel. After a good draw the screen closes by itself (Edwin accepted this on the device), so the sentence is not seen then.
6. **A device probe of stroke width.** How a stroke's pen width maps to page pixels is not known. The first step of [[TASK-0040-Panel-Edges-From-The-Page]] measures it, so a white stroke clears the whole template line under it and a dark line is a closed wall at the 4 × 4 pixel cell size. If it cannot be measured, white strokes are widened by one cell.
7. **A separate, cheap probe** ([[TASK-0042-Probe-Saving-The-Page-As-A-Template]]): can `PluginFileAPI.generateNotePng` write the page picture into the Supernote's custom template folder (`MyStyle`)? Its outcome decides whether a "Save page as template" follow-up exists. No follow-up is planned here.

Out of scope:
- A separate "panel creation" plugin that draws or edits panel layouts. It is a later idea. No notes are made for it.
- "Save page as template" itself. Only the probe is in scope.
- Changing which guides are drawn for a given set of marks ([[FEAT-0002-Two-And-Three-Point]], [[FEAT-0003-Curved-Guides]]).
- A hand-drawn four-line frame in the lasso. It still sets the panel and skips the template, as today.

## Assumptions
These are the readings the agreed approach most directly supports. The implementer builds them unless Edwin says otherwise.
- **Which strokes are dark.** Every pen colour except white (254) is dark: black (0), dark grey (157) and light grey (201). A light grey sketch line is therefore a wall.
- **Which layers count (changed 2026-12-11, TASK-0043).** Only the layer chosen in "Panel edges" gives panel lines and white covers. The Main Layer is the default when the page has it. Edwin adds panel lines and white covers on the Main Layer and draws his marks on other layers, so strokes on other layers must not cut the panel. The layer the guides go on, the layer named "Guides", and the plugin's own guides (by their pen) are never read.
- **Order of white and dark (changed 2026-12-11, Edwin's workflow).** Strokes are applied in page order. Each element from `getElements` carries `numInPage`; the plugin sorts by it. The template's ink comes first. Then, in order, a dark stroke adds wall cells and a white stroke clears whatever is under it, template ink or an earlier dark stroke. Reason: Edwin trims a divider that overshoots a template line by drawing white over the overshoot, so white must clear dark as well as template. The first plan said the plugin could not know the order and let white clear template ink only; that is replaced. This rests on `numInPage` following drawing order, which is not yet verified on a device (see [[TASK-0040-Panel-Edges-From-The-Page]], Notes). If it does not, fall back to the first rule: white clears template ink only, and a dark stroke stays a wall even where white crosses it.
- **Removing old guides.** Old guides are removed only where they lie in the found panel's cells, not its bounding rectangle, so an L-shaped merged panel does not delete guides in a neighbouring panel.
- **"None"** (was "Don't stop"). The page is not read and the guides fill the page, as built in [[FEAT-0004-Guides-Screen-Redesign]].

## Open questions
These need Edwin. The work that does not depend on them can start.
1. **A drawing inside the panel can trap the marks. Decided 2026-12-11: (a), keep it.** Edwin: "2 OK, 3. OK - Both makes most sense" (answering whether a closed box of straight lines on the chosen layer should become the panel). Earlier, also settled 2026-12-11: only straight lines make walls (Edwin: "the panel lines are always using straight lines"), so a freehand drawing cannot trap the marks. A closed shape built from straight lines still can. The original question follows. Every dark stroke was a wall. If the marks' centre sits inside a closed shape already drawn in the panel (a building outline, a window), the panel becomes the inside of that shape. Options: (a) accept it, and rely on the report sentence giving the panel's size; (b) count a dark stroke as a wall only when it touches a template line, the page edge or another such stroke; (c) use the template-and-lines panel only when it is larger than some share of the template box. Recommendation: (a) for the first build, and look at it on the device in [[TST-0007-Drawn-Panels-On-Device]] step 6. Until Edwin answers, [[TASK-0040-Panel-Edges-From-The-Page]] builds (a).
2. **A gap in a divider. Decided 2026-12-11: (a), keep it.** Edwin: "Both makes most sense". Straight lines count one cell wider, so gaps up to about 8 px close. A drawn straight line that stops just short of the template line leaves a gap, and the panel leaks into its neighbour. Options: (a) widen dark strokes by one cell (4 pixels), which closes gaps up to about 8 pixels; (b) also tell the user in the report when the panel looks like two boxes; (c) leave it to the user to close the gap. Recommendation: (a), checked on the device. The plan builds (a).
3. **Which release carries this. Decided 2026-12-11: 1.1.0.** Edwin, after accepting build 1.0.23 on the device: "That is it, let's release this as 1.1.0". The release note is [[REL-0002-v1.1.0]].

## Acceptance
- On a page whose template box is split by a straight line drawn on the Main Layer, guides drawn from marks in one half fill that half and stop at the drawn line, with "Panel edges: Main Layer".
- Drawing again in that half removes only the guides in that half; the guides in the other half stay.
- On a page where the template line between two boxes is covered with white pen, guides drawn from marks in the merged panel cross the covered line and fill the merged panel.
- White strokes never stop guides. Lines drawn on another layer than the chosen one do not stop the guides.
- The lassoed marks and the plugin's own guides never act as panel walls.
- When no guide line fits the panel, the screen names where the panel came from and its extent. After a good draw the screen closes by itself (changed 2026-12-11 after the review, TASK-0050).
- On a template page with no drawn lines and no white strokes, the panel and the guides are the same as in 1.0.0.

## Verification
Built and installed as 1.0.23. [[TST-0007-Drawn-Panels-On-Device]] is the acceptance check; every step was seen on the device and its `mark` is `done`. `npm test` ran on 2026-12-11 with 279 tests passing (after [[TASK-0050-Fixes-From-The-Panels-Review]]). [[TST-0001-Geometry-Unit-Tests]] (`npm test`) covers the panel search on hand-made grids and Edwin's page (`__tests__/pixels.test.ts`, `__tests__/comic-page.test.ts`), and which page elements count (`pageStrokeKind` in `__tests__/plan.test.ts`).

## Review
Round 1, 2026-12-11, two independent reviewers on the packet for 5c9ce4e. Verdict: changes-requested.

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 1 | Split box: guides fill one half and stop at the drawn line | holds | `applyPageStrokes` walls; comic-page test "the doubled divider splits the middle box"; breaking the freehand guard failed 3 tests |
| 2 | Drawing again removes only that half's guides | holds | `guideElementsToRemove` with the panel's cells; dropping the in-panel check failed 1 test |
| 3 | White over a template line merges two boxes | holds | `s.white ? 0 : 1`; making white a wall failed 11 tests |
| 4 | White never stops guides; other layers do not | holds | `cutGuides(..., region, null)`; the layer filter had no unit test (fixed below) |
| 5 | Lassoed marks and the plugin's guides are never walls | holds | `isMarkLine`, `isPluginGuide` in `readPageStrokes`; the place they are used had no unit test (fixed below) |
| 6 | The report names where the panel came from | refuted | `found.notes` is shown only when no guide fits; after a good draw the screen closes |
| 7 | A plain template page behaves as in 1.0.0 | holds (by reading) | same steps as `v1.0.0:src/supernote.ts` |
| T1 | TST-0001 guards the panel search | refuted as documented | `npm test` catches the broken guards, but the TST-0001 note named only `perspective.test.ts` and FEAT-0001 |

Fixed in [[TASK-0050-Fixes-From-The-Panels-Review]]: criterion 6 and Scope item 5 now say the sentence shows when no guide fits, as Edwin accepted the screen closing after a good draw; `pageStrokeKind` (`src/plan.ts`) decides which elements count, with a unit test per case; TST-0001 names the panel tests and FEAT-0006; Scope item 1 says "the chosen layer"; "Stop at" and "Don't stop" are renamed; the Links name existing functions and all tasks; the unused `stopNotes` field and a doubled comment are gone. Noted, not changed: a lassoed *white* freehand stroke would still clear walls (the lasso hands over only shapes, so the plugin cannot tell it was lassoed); any geometry with two or more points counts as a straight wall (open question 1 accepts closed shapes); the draw is slower than before (RISK-0008).

Round 2, 2026-12-11, one independent reviewer on the packet since 5c9ce4e. Verdict: approved. Claim 6: fixed (the criterion and Scope item 5 now match the code). T1: fixed in the body; the reviewer noted that TST-0001's `entrypoint` and `source` still named only `perspective.test.ts`, now corrected. The reviewer ran out of calls before breaking a `pageStrokeKind` guard, so the author did: removing the layer filter, the guides-layer filter, the plugin-guide filter, the mark filter or the dark-freehand filter each made one `pageStrokeKind` test fail. Two small observations were also fixed: a comment left over from `stopNotes`, and the white pen value now defined once (`WHITE_PEN`).

## Spec-ambiguity check (2026-12-11)
- Terms: "dark" and "the layers below the guides layer" each had two readings; both are settled under Assumptions.
- Observable: the acceptance lines name what the page shows after a draw.
- Bounded: the panel-creation plugin and "Save page as template" are out of scope.
- Verifiable: [[TST-0007-Drawn-Panels-On-Device]] is written.
- Conflicts: no `REQ-*` or `ADR-*` exists in this project. Tensions with existing work are under Impact.
- No requirement note is made, as in the other features of this project: the acceptance lines above are the criteria.
- Sibling search: no earlier issue about drawn panels or white cover-ups (searched `docs/issues/` for "white", "panel", "cover").

## Impact
Checked: [[FEAT-0002-Two-And-Three-Point]] (`doing`, its [[TASK-0017-Guides-Stop-At-Template-Lines]]), [[FEAT-0003-Curved-Guides]] (`doing`), [[FEAT-0004-Guides-Screen-Redesign]] (`doing`), [[FEAT-0005-First-Public-Release]] and its [[TASK-0036-Publish-On-GitHub]], and the acceptance checks [[TST-0003-Guides-From-Marks-On-Device]], [[TST-0004-Curved-Guides-On-Device]] and [[TST-0005-Redesigned-Guides-Screen-On-Device]]. No `REQ-*` or `ADR-*` exists. Tensions:
- **What the old "Template lines" choice (now a layer in "Panel edges") means changes.** [[TASK-0017-Guides-Stop-At-Template-Lines]] defines the panel as "the template box that holds the marks". After this feature it is the panel the page shows. On a page with no drawn lines and no white, nothing changes, so TASK-0017's ticked boxes stay true.
- **Black lines drawn with the thinnest technical pen are not walls.** `isPluginGuide` treats such a line as one of the plugin's guides ([[FEAT-0004-Guides-Screen-Redesign]], open question 1). A divider Edwin draws in black with that pen would be skipped. Edwin's dividers match the template's thicker lines, so this is unlikely; the device check uses his usual pen.
- **The 1.0.1 device checks look at the same behaviour.** TST-0004 step 6 (curves in a template box) and TST-0005 steps 5 and 6 use a template page. They stay valid on a page without drawn lines. If this feature ships in 1.0.1, those steps are run on the new build (open question 3).
- **Every "Template lines" draw now reads the page's strokes.** Until now `getElements` ran only for "All layers below". A busy page may make each draw slower ([[RISK-0008-Panel-Found-From-The-Page-May-Be-Wrong-Or-Slow]]).
- **Phases.** The project uses no phases; nothing here depends on future work.

## Risks
- [[RISK-0008-Panel-Found-From-The-Page-May-Be-Wrong-Or-Slow]] (new): white strokes may not fully clear a template line, gaps in freehand dividers may leak, a drawing may trap the marks, and reading every stroke may slow each draw.
- [[RISK-0003-New-SDK-Calls]]: the template-folder probe writes with `generateNotePng` into `MyStyle`, a folder the plugin has never written to.
- Risk scan: a runtime increase (strokes read on every draw) and a new file location (the probe) apply, and are covered above. No new dependency, setting, environment variable or licence exposure.

## Links
- Plan: `docs/features/panels-drawn-on-the-page/plan/PLAN.md`
- Tasks: [[TASK-0043-Stop-At-Chooses-A-Layer]], [[TASK-0040-Panel-Edges-From-The-Page]], [[TASK-0041-Run-Drawn-Panels-On-Device]], [[TASK-0042-Probe-Saving-The-Page-As-A-Template]], [[TASK-0044-One-Page-Read-Per-Draw]], [[TASK-0045-Draw-Guides-Button-Stays-Enabled]], [[TASK-0046-Show-Progress-While-Drawing]], [[TASK-0047-Draw-Guides-With-Stray-Strokes-In-The-Lasso]], [[TASK-0050-Fixes-From-The-Panels-Review]]
- Tests: [[TST-0007-Drawn-Panels-On-Device]], [[TST-0001-Geometry-Unit-Tests]]
- Code: `src/supernote.ts` (`prepareTemplateRegion`, `readPageStrokes`), `src/pixels.ts` (`applyPageStrokes`, `floodFill`), `src/plan.ts` (`pageStrokeKind`, `stopAtChoices`, `guideElementsToRemove`), `src/marks.ts`, `__tests__/pixels.test.ts`, `__tests__/comic-page.test.ts`, `__tests__/plan.test.ts`
