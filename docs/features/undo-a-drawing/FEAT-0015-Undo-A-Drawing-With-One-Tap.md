---
type: "[[feature]]"
id: FEAT-0015
title: "Undo a drawing with one tap"
status: planned
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-18
source: ["Edwin, 2026-12-17: \"Create a corresponding feature in the perspective guides project and tone-fill project. Let's implement this first on the composition guides project.\"", "Edwin, 2026-12-17: \"having each stroke to be undone is definitely not what we want but having a separate button goes to far\"", "Edwin, 2026-12-18: \"Can we include the open issues (I think ISS 0003 and 0001 are fixed?) and FEAT-0008 and FEAT-0015 into this release? I think we should have enough information now for ISS-0005 and ISS-0006 has also been implemented now?\"", "Edwin, 2026-12-18, cockpit card 54e942c19747: \"Build, check early ... I thought this did pass, can you check the common supernote plugin project?\" and \"One sitting only: Everything is tried at the end in TASK-0096\""]
goal: "After a draw, one tap on the Supernote's own undo takes all the guides away, and the user's earlier strokes can still be undone."
requirements: []
tasks: ["[[TASK-0107-Guides-Go-On-The-Page-As-One-Sticker]]", "[[TASK-0108-Replace-Takes-Old-Guides-Away-With-The-Lasso]]", "[[TASK-0109-Try-Undo-Of-A-Drawing-On-The-Tablet-Early]]", "[[TASK-0110-Run-Undo-Of-A-Drawing-On-Device]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[FEAT-0012-Guide-Lines-Carry-A-Tag]]", "[[FEAT-0010-Line-Width]]", "[[FEAT-0008-Guides-In-Real-Time-Recognition-Notes]]", "[[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]", "[[RISK-0003-New-SDK-Calls]]", "[[RISK-0005-Drawing-On-A-Users-Layer]]", "[[TST-0017-Undo-A-Drawing-On-Device]]"]
---

# Undo a drawing with one tap

After a draw, one tap on the Supernote's own undo should take all the guides away. Today a draw in a note greys out the undo button, also for the user's own strokes. Edwin asked on 2026-12-18 to bring this into 1.3.0, so it is planned there, with its tasks in the build order of [[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]'s plan.

> [!quote] Brought into 1.3.0 (Edwin, 2026-12-18)
> Can we include the open issues (I think ISS 0003 and 0001 are fixed?) and FEAT-0008 and FEAT-0015 into this release?

> [!quote] Build it; the check did pass (Edwin, 2026-12-18, cockpit card 54e942c19747)
> Build, check early ... I thought this did pass, can you check the common supernote plugin project?

The sticker route has passed on the tablet, in supernote-event-probe rather than in a drawing plugin. Its runs TST-0007 and TST-0008 are written up in `../supernote-plugins-common/docs/reference/REF-0004-Notes-Lasso-And-SDK-Behaviour.md`, "Undo":
- Lines put on the page as one sticker are one undo step, and redo brings them back.
- The user's own step from before the sticker can still be undone.
- Old lines taken away with the lasso, then a new sticker, keep undo as two steps: the first undo takes the new lines away, the second brings the old ones back.
- A sticker lands on the layer that is open.

So this feature no longer waits for supernote-composition-guides. That plugin's own undo check (its TST-0004) is still a draft, and it is not a gate for this feature. What the probe did not show is the route inside Perspective Guides, with its curves, its widths and its layers. That is first seen in the one 1.3.0 tablet session ([[TASK-0110-Run-Undo-Of-A-Drawing-On-Device]]); Edwin chose one sitting only on 2026-12-18.

## Findings
The facts below are in `../supernote-plugins-common/docs/reference/REF-0004-Notes-Lasso-And-SDK-Behaviour.md`, "Undo", measured on an A5 X2 with supernote-event-probe (its TST-0006, TST-0007, TST-0008 and TST-0009).
- **Why undo is greyed out today.** In a note, `drawSegments` in `src/supernote.ts` writes with `insertElements` and then calls `reloadFile`. That leaves the undo button greyed out (TST-0006). Removing old guides with `deleteElements` goes the same way. The fan screen empties its whole layer with `clearLayerElements`; what that does to undo has not been measured.
- **The calls that cannot be used.** `insertPageElements` in a note empties the undo list, also for the user's stroke from just before (TST-0006). `batchUpdatePageElements` switches undo off as well (TST-0007), and so does a `modifyPageElements` that answers `true` (supernote-event-probe TST-0012). `deletePageElements` empties the list (TST-0008). So none of the calls the plugin could use to draw or remove lines in place keeps undo.
- **The route that keeps undo: one sticker.** The lines go to a sticker file in the plugin's own folder with `convertElement2Sticker`. `insertSticker` puts it on the page, `resizeLassoRect` moves it to its place, and `setLassoBoxState(2)` closes the selection. That is one undo step, and the user's earlier step stays undoable (TST-0007). The lines stay separate lines of type 700 and keep their `userData`, so they keep the tag of [[FEAT-0012-Guide-Lines-Carry-A-Tag]]. The sticker file can be deleted at once (TST-0008).
- **A sticker lands on the open layer,** whatever layer its lines name (TST-0008). The plugin opens the guides' layer with `modifyLayers` first and goes back afterwards. What that does to the undo list has not been measured.
- **Old guides come back with undo only when they go with the lasso:** `lassoElements`, then `deleteLassoElements`, before the new lines come in (TST-0008). A lasso takes everything in its rectangle, so the plugin reads what it holds first and deletes only when it is exactly its own old guides. Whether the lasso takes only the open layer is not known. If it takes every layer, the rectangle around a set of guides will nearly always hold the user's marks too, and Replace will nearly always fall back to the old way.
- **Old guides need the tag.** Guides up to 1.2.0 carry no tag. They go the old way, and undo does not work for that one draw.
- **Time.** 48 lines took about 4 seconds to make with `createElement`, plus about 0.5 seconds to place them (TST-0007). Today `insertElements` takes about 100 ms a line on the tablet, so a draw takes about as long as before.
- **PDFs and recognition notes** draw with `insertPageElements`. Undo of a sticker on a PDF page has never been tried, and neither has undo after `insertPageElements` in a PDF. Both keep their path in 1.3.0; see [[FEAT-0008-Guides-In-Real-Time-Recognition-Notes]], "Undo", and its open question 4.
- **Composition Guides has the same route in code,** in its FEAT-0003 (`src/supernote.ts`, with `__tests__/draw.test.ts`). That plugin has not run it on a Supernote yet. [[TASK-0107-Guides-Go-On-The-Page-As-One-Sticker]] copies and adapts that code; the evidence that the route works is the probe runs above, not that plugin.

## Scope
1. [[TASK-0107-Guides-Go-On-The-Page-As-One-Sticker]]: both draw buttons put their guides on the page as one sticker in a standard note, with a fallback to the old way when a call fails.
2. [[TASK-0108-Replace-Takes-Old-Guides-Away-With-The-Lasso]]: "Old guides: Replace" takes the old guides away with the lasso when the lasso holds only them, so the second undo brings them back.
3. [[TASK-0110-Run-Undo-Of-A-Drawing-On-Device]]: [[TST-0017-Undo-A-Drawing-On-Device]] on the 1.3.0 build, in the one tablet session of 1.3.0. It also answers the device questions below.

[[TASK-0109-Try-Undo-Of-A-Drawing-On-The-Tablet-Early]], a try in an early second sitting, is cancelled: Edwin chose one sitting only on 2026-12-18. Its checks moved into TASK-0110.

Not in scope: a sticker in a PDF or a recognition note; an undo button of the plugin's own (Edwin, 2026-12-17: "having a separate button goes to far").

## Acceptance
- In a standard note, one undo after "Draw guides" or "Draw fan" takes all the new guides away, and redo brings them back on the same layer.
- With "Old guides: Replace", the second undo brings back the guides the draw replaced, when the lasso held only them.
- The user's own stroke from before the draw can still be undone afterwards.
- No draw removes a line without the plugin's tag.
- Where undo cannot work for a draw (old untagged guides, a lasso that holds other strokes, a failed sticker call), the screen says so, and the draw still works.
- `npm test` passes, and CI is green.

## Impact analysis (2026-12-18)
Checked: [[FEAT-0012-Guide-Lines-Carry-A-Tag]], [[FEAT-0010-Line-Width]], [[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]] (TASK-0095, the fan on a user's layer), [[FEAT-0008-Guides-In-Real-Time-Recognition-Notes]], [[FEAT-0004-Guides-Screen-Redesign]] (the "Old guides" row), [[FEAT-0003-Curved-Guides]] (many-point curves), [[ADR-0001-Line-Widths-Shared-By-The-Drawing-Plugins]], and the risks [[RISK-0002-Line-Insert-Speed]], [[RISK-0003-New-SDK-Calls]] and [[RISK-0005-Drawing-On-A-Users-Layer]]. The project has no `REQ-*` notes.
- **No contradiction with a decision.** Nothing promises that a draw greys out undo. The "Old guides" row keeps its meaning.
- **The draw function is shared with three other 1.3.0 tasks.** [[TASK-0073-Guide-Lines-Carry-A-Tag]] adds the tag, [[TASK-0079-Line-Width-Lists-Every-Pen-Size]] the width, and [[TASK-0104-A-Recognition-Note-Draws-Guides-As-A-PDF-Does]] the recognition-note branch, all in `drawSegments`. TASK-0107 depends on all three.
- **The fan on a user's layer (RISK-0005).** [[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]] lets the fan draw on a layer that holds the user's lines. TASK-0108's lasso route must never delete a stroke without the tag there; its tests say so. TASK-0107 depends on TASK-0095.
- **Curves and widths in a sticker** are not measured (FEAT-0003, ADR-0001). TASK-0110 checks both in the one tablet session.
- **The project's own rule that FEAT-0015 waits for Composition Guides** is dropped. Edwin's answer of 2026-12-18 points to the probe runs, which already show the route on the tablet. The risk that remains: the route is proven in supernote-event-probe, not yet in this plugin. It is first seen here in the last session before the release, so a failure there means the sticker route is switched off (the draw goes the old way) or this feature moves to 1.3.1.
- **Risk scan.** Three triggers apply. New SDK calls whose behaviour the plugin depends on (`convertElement2Sticker`, `insertSticker`, `resizeLassoRect`, `setLassoBoxState`, `lassoElements`, `getLassoElements`, `deleteLassoElements`, and `modifyLayers` around a draw): added to [[RISK-0003-New-SDK-Calls]]. A new file path, the sticker file in the plugin's own folder: written and deleted by every draw, also in RISK-0003. The runtime stays about the same (see Findings). No new dependency, environment variable or credential.

## Open questions
1. **Does FEAT-0015 still wait for Composition Guides' undo check?** Answered by Edwin on 2026-12-18 (cockpit card 54e942c19747): build it. It does not wait: the route passed on the tablet in supernote-event-probe TST-0007 and TST-0008 (REF-0004, "Undo"). Composition Guides' own check is no longer a gate.
2. **What does one undo take away on a PDF page, after a draw with `insertPageElements`?** Nobody has tried it. TASK-0110 records it; a PDF keeps its path in 1.3.0 either way.
3. **Does a curved guide of many points keep its shape in a sticker?** The probe used straight lines only. TASK-0110 tries it.
4. **Should old guides without a tag be removed the old way, so that undo does not work for that one drawing?** Recommendation: yes, and say so on the screen. TASK-0108 builds this.
