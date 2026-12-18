---
type: "[[feature]]"
id: FEAT-0008
title: "Guides in real-time recognition notes, drawn as in a PDF"
status: doing
phase:
owner: user:edwin
created: 2026-12-15
updated: 2026-12-18
source: ["Edwin, 2026-12-15: \"We should probably enable it for realtime notes as well, since PDF doesn't have layers either.\"", "Edwin, 2026-12-15: \"Not to do now, only to consider and maybe create a future feature.\"", "Edwin, 2026-12-17, during the release test of 1.2.0, TST-0005 step 32: \"I think if we allow to use guides on a pdf then we should also allow on a real-time note with the same layer limitations, suggest and create feature.\"", "Edwin, 2026-12-18: \"Can we include the open issues (I think ISS 0003 and 0001 are fixed?) and FEAT-0008 and FEAT-0015 into this release? I think we should have enough information now for ISS-0005 and ISS-0006 has also been implemented now?\"", "Edwin, 2026-12-18, cockpit card 54e942c19747: \"One sitting only: Everything is tried at the end in TASK-0096\" and \"Accept, say so: ... Ship it, tell the user on screen that undo is cleared, and move to the sticker route later.\""]
goal: "The plugin draws guides in a real-time recognition note the way it does in a PDF, on the page's only layer, instead of refusing the note."
requirements: []
tasks: ["[[TASK-0104-A-Recognition-Note-Draws-Guides-As-A-PDF-Does]]", "[[TASK-0105-Try-Guides-In-A-Recognition-Note-On-The-Tablet-Early]]", "[[TASK-0106-Run-Guides-In-A-Recognition-Note-On-Device]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[FEAT-0004-Guides-Screen-Redesign]]", "[[TASK-0038-Recognition-Notes-And-PDF-Rows]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]", "[[RISK-0002-Line-Insert-Speed]]", "[[RISK-0003-New-SDK-Calls]]", "[[RISK-0005-Drawing-On-A-Users-Layer]]", "[[FEAT-0015-Undo-A-Drawing-With-One-Tap]]", "[[TST-0016-Guides-In-A-Recognition-Note-On-Device]]", "[[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]"]
---

# Guides in real-time recognition notes, drawn as in a PDF

Today the plugin refuses to draw in a real-time recognition note. This feature lets it draw there the same way it draws in a PDF. Edwin asked on 2026-12-18 to bring it into 1.3.0, so it is planned there, with its tasks in the build order of [[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]'s plan.

> [!quote] Brought into 1.3.0 (Edwin, 2026-12-18)
> Can we include the open issues (I think ISS 0003 and 0001 are fixed?) and FEAT-0008 and FEAT-0015 into this release?

> [!quote] As requested (Edwin, 2026-12-15)
> We should probably enable it for realtime notes as well, since PDF doesn't have layers either.
>
> Not to do now, only to consider and maybe create a future feature.

> [!quote] Asked again (Edwin, 2026-12-17, TST-0005 step 32 of the 1.2.0 release test)
> I think if we allow to use guides on a pdf then we should also allow on a real-time note with the same layer limitations, suggest and create feature.

"The same layer limitations" is read as the PDF behaviour in "The assumption" below: guides go on the page's only layer, with no "Old guides", "Panel edges" or "Layer" row.

## Findings

**What happens today.** In a real-time recognition note the device answers `getLayers` with error 804 ("Recognized notes cannot operate on layers."). The plugin turns that into "this note has no layers" (`RECOGNITION_NOTE_ERROR_CODE` in `src/plan.ts`; `readLayers`, `drawSegments` and `isRecognitionNote` in `src/supernote.ts`). The guides screen then hides every setting, shows the sentence "This is a real-time recognition note. These notes have no layers, so Perspective Guides can't draw in them. Use a standard note instead." (`NO_LAYERS_MESSAGE`), and disables Draw. The toolbar fan screen greys out "Draw fan" in the same note. This was built in [[TASK-0038-Recognition-Notes-And-PDF-Rows]] and seen on the device on 2026-12-10. Reading the lasso works in these notes: "Found 2 vanishing points." showed there.

**What a PDF does today.** A PDF has no layers either. The plugin draws its guides on the current layer with `insertPageElements`, in one call. The screen has no "Old guides", "Panel edges" or "Layer" row, nothing is removed before a draw, and it says "Guides go on the current layer of this document." (`PDF_LAYER_MESSAGE`). The README says so in its "Old guides" and "Layer" bullets.

**The assumption: treat a recognition note like a PDF.** This is the reading Edwin's words most directly support. When the feature is picked up, it would mean:
- The guides go on the page's only layer through the same insert path as a PDF.
- The guides screen shows the same rows as in a PDF: no "Old guides", "Panel edges" or "Layer" row. Nothing is removed before a draw, so drawing twice gives two sets of guides.
- What undo does is not known; see "Undo" below.
- The toolbar fan screen draws its fan there too, with no "Old guides" row.
- The screen shows a plain sentence in place of today's refusal, saying the guides go on the page because these notes have no layers.
- The README (its first paragraph, the "Old guides" and "Layer" bullets, and the fan screen paragraph) and the InkHub description change to match. The InkHub description is not kept in this repo; it is typed into InkHub's form on the device, so Edwin edits it there at the next upload.
- A note whose layer list holds only the background layer is still refused, with a sentence that no longer names recognition notes. No such note has been seen; the case is kept because `layersVerdict` handles it.

**Two things only the device can answer.** Neither is known, and either could stop the feature:
1. **Does the Supernote accept inserted lines in a recognition note at all?** `insertPageElements` has only been tried in a PDF. The device may refuse it in a recognition note, as it refuses `getLayers`.
2. **Does the Supernote try to read the guide lines as handwriting?** If the recognition engine treats the guides as pen strokes, it may turn them into text, or mix them into the text already recognised on the page. That would spoil the note the user is writing in.

Both are tried in the one 1.3.0 tablet session ([[TASK-0106-Run-Guides-In-A-Recognition-Note-On-Device]]), on the build that ships. Edwin chose one sitting only on 2026-12-18, so the early try, [[TASK-0105-Try-Guides-In-A-Recognition-Note-On-The-Tablet-Early]], is cancelled. If the answer to either is bad, [[TASK-0104-A-Recognition-Note-Draws-Guides-As-A-PDF-Does]] is taken back out and the refusal stays as it is.

**Undo.** The PDF path draws with `insertPageElements`. In a standard note that call empties the undo list and greys out the undo button, so the user's own stroke from just before the draw cannot be undone either (supernote-event-probe TST-0006, in `../supernote-plugins-common/docs/reference/REF-0004-Notes-Lasso-And-SDK-Behaviour.md`, "Undo"). A recognition note is a note, so the same may happen there, and the user would lose the undo of their own writing. What undo does after `insertPageElements` in a PDF has never been tried on the tablet either; REF-0004 records the claim that one undo removes the lines as unchecked. The sticker route of [[FEAT-0015-Undo-A-Drawing-With-One-Tap]] keeps undo in a standard note, and a sticker lands on the open layer, which in a recognition note is the only layer. So the sticker route could serve recognition notes too, if it works there. Edwin decided on 2026-12-18 (open question 4): if a draw empties the undo history, ship it in 1.3.0 and say so on the screen; the sticker route comes later. TASK-0104 shows the sentence, and TASK-0106 records what undo does on the tablet.

## Plan for 1.3.0
The build order across all of 1.3.0 is in FEAT-0013's plan; this feature's own order is in `plan/PLAN.md`.
1. [[TASK-0104-A-Recognition-Note-Draws-Guides-As-A-PDF-Does]]: the screen, the fan screen and the draw treat a recognition note like a PDF, with computer tests and the README.
2. [[TASK-0106-Run-Guides-In-A-Recognition-Note-On-Device]]: [[TST-0016-Guides-In-A-Recognition-Note-On-Device]] on the 1.3.0 build, in the one tablet session. It answers the two device questions and records what undo does.

[[TASK-0105-Try-Guides-In-A-Recognition-Note-On-The-Tablet-Early]], an early try in a second sitting, is cancelled: Edwin chose one sitting only on 2026-12-18. Its checks moved into TASK-0106.

## Acceptance
- In a real-time recognition note, "Draw guides" and "Draw fan" draw the guides on the page, with the same rows as in a PDF and a sentence that says why.
- The note's recognised text does not change because of the guides.
- A draw in a recognition note puts its guides on the page as one sticker (the route of [[FEAT-0015-Undo-A-Drawing-With-One-Tap]], without layer switching), so one undo takes them away. If the device refuses a sticker step, one `insertPageElements` call follows and the screen then says, in the exact sentence of [[TASK-0104-A-Recognition-Note-Draws-Guides-As-A-PDF-Does]], that drawing clears undo. Computer tests check both routes, and that a standard note and a PDF do not show the sentence. The tablet shows which route the device accepts ([[TST-0016-Guides-In-A-Recognition-Note-On-Device]]).
- If a draw by way of `insertPageElements` in a recognition note empties the undo history, that is accepted for 1.3.0 (Edwin, 2026-12-18, open question 4). If it does not, the undo sentence is taken out before the release.
- In a standard note and in a PDF nothing changes.
- `npm test` passes, and CI is green.

## Impact

Rechecked on 2026-12-18, when the feature moved into 1.3.0, against `../supernote-plugins-common/docs/reference/REF-0004-Notes-Lasso-And-SDK-Behaviour.md` and [[FEAT-0015-Undo-A-Drawing-With-One-Tap]]; the two new lines are the last two below. Checked: [[FEAT-0004-Guides-Screen-Redesign]] and its check [[TST-0005-Redesigned-Guides-Screen-On-Device]], [[TASK-0038-Recognition-Notes-And-PDF-Rows]], [[FEAT-0002-Two-And-Three-Point]], and the risks [[RISK-0002-Line-Insert-Speed]], [[RISK-0003-New-SDK-Calls]] and [[RISK-0005-Drawing-On-A-Users-Layer]]. The project has no `REQ-*` or `ADR-*` notes, and uses no phases apart from the parking lot. What would change:
- **FEAT-0004 promises the opposite.** Its goal says the guides screen "refuses notes without layers". Scope item 9 and one acceptance line say a note with no layers shows a sentence and Draw is disabled. TASK-0038 built exactly that for recognition notes. Edwin's request reverses this for recognition notes only. When this feature is built, FEAT-0004's goal, item 9 and acceptance line need a sentence saying recognition notes now draw. This is Edwin's own request, so it is not a conflict he needs to settle.
- **TST-0005 step 9 would no longer hold for recognition notes.** Its evidence of 2026-12-10 records the refusal in a recognition note. That step would be rewritten, or point to this feature's own check.
- **FEAT-0002 is not affected.** Which guides are drawn for a set of marks does not change.
- **RISK-0005 does not fit the device unknowns.** It is about drawing on a layer the user picks; a recognition note has no layer to pick and nothing is removed. The two unknowns above would become a new risk note when the feature is picked up.
- **RISK-0003 is close.** It covers layer and batch-insert calls that may not behave as the SDK describes. `insertPageElements` in a new kind of file is the same kind of unknown.
- **RISK-0002, undo.** Whether one undo removes the guides is not known in a PDF or in a recognition note; see "Undo" above.
- **FEAT-0015 changes the draw in a standard note** to a sticker. Recognition notes keep the PDF path in 1.3.0; [[TASK-0107-Guides-Go-On-The-Page-As-One-Sticker]] says so. Both features change the same draw function, so TASK-0107 comes after TASK-0104.
- **The release grows.** This feature adds one build task and one tablet task to 1.3.0, in the one tablet session; FEAT-0013's plan has the size.

Risk scan: none of the triggers in `tools/instructions/LIFECYCLE.md` applies. There would be no new dependency, setting, file path, slower step or licence exposure. The hazard is the device's own behaviour, the two unknowns above.

## Open questions

Questions 2 and 3 have a recommendation that TASK-0104 and TASK-0106 build unless Edwin says otherwise. Question 4 is answered.
1. **Should it be built at all?** Answered: yes. Edwin, 2026-12-15: "only to consider and maybe create a future feature." Edwin, 2026-12-17: "we should also allow on a real-time note with the same layer limitations".
2. **The "Panel edges" row.** A PDF has no template, so that row is hidden there. A recognition note can have a template with panel boxes. Treating it like a PDF hides the row, so guides fill the whole page or a frame drawn in the lasso. Keeping "Template only" may work if reading the template does not need layers. Recommendation: hide the row, as in a PDF, and revisit it only if Edwin draws comic panels in recognition notes.
3. **What if the device run goes badly?** If the guides are refused, or are read as handwriting, the options are: (a) keep refusing recognition notes, as today; (b) draw anyway, with a sentence warning that recognition may read the lines. Recommendation: (a).
4. **What should undo do after a draw in a recognition note?** Answered by Edwin on 2026-12-18 (cockpit card 54e942c19747): "Accept, say so", option (a). Ship it, tell the user on screen that undo is cleared, and move to the sticker route later. Built in [[TASK-0104-A-Recognition-Note-Draws-Guides-As-A-PDF-Does]]. The question was: if the tablet shows that the PDF path greys out undo there, the user can no longer undo their own writing from before the draw. The options: (a) accept it, and say so in the screen's sentence; (b) draw with the sticker route of [[FEAT-0015-Undo-A-Drawing-With-One-Tap]] in recognition notes too, if a sticker works there, which adds work to 1.3.0 or to 1.3.1. Recommendation: (a) for 1.3.0, and (b) in the release after, once FEAT-0015 has run in standard notes.
