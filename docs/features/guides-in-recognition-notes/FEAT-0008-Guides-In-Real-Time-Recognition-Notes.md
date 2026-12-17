---
type: "[[feature]]"
id: FEAT-0008
title: "Guides in real-time recognition notes, drawn as in a PDF (later)"
status: backlog
phase: "[[PHASE-999-Parking-Lot]]"
owner: user:edwin
created: 2026-12-15
updated: 2026-12-17
source: ["Edwin, 2026-12-15: \"We should probably enable it for realtime notes as well, since PDF doesn't have layers either.\"", "Edwin, 2026-12-15: \"Not to do now, only to consider and maybe create a future feature.\"", "Edwin, 2026-12-17, during the release test of 1.2.0, TST-0005 step 32: \"I think if we allow to use guides on a pdf then we should also allow on a real-time note with the same layer limitations, suggest and create feature.\""]
goal: "The plugin draws guides in a real-time recognition note the way it does in a PDF, on the page's only layer, instead of refusing the note."
requirements: []
tasks: []
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[FEAT-0004-Guides-Screen-Redesign]]", "[[TASK-0038-Recognition-Notes-And-PDF-Rows]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]", "[[RISK-0002-Line-Insert-Speed]]", "[[RISK-0003-New-SDK-Calls]]", "[[RISK-0005-Drawing-On-A-Users-Layer]]"]
---

# Guides in real-time recognition notes, drawn as in a PDF (later)

Today the plugin refuses to draw in a real-time recognition note. This feature would let it draw there the same way it draws in a PDF. Edwin filed it for later on 2026-12-15; nothing is to be built until he picks it up.

> [!quote] As requested (Edwin, 2026-12-15)
> We should probably enable it for realtime notes as well, since PDF doesn't have layers either.
>
> Not to do now, only to consider and maybe create a future feature.

> [!quote] Asked again (Edwin, 2026-12-17, TST-0005 step 32 of the 1.2.0 release test)
> I think if we allow to use guides on a pdf then we should also allow on a real-time note with the same layer limitations, suggest and create feature.

On 2026-12-17 Edwin asked for it again, so it is now wanted, not only considered. "The same layer limitations" is read as the PDF behaviour in "The assumption" below: guides go on the page's only layer, with no "Old guides", "Panel edges" or "Layer" row. The feature stays in the backlog until the release test of 1.2.0 is finished; the suggestion is to build it in the next release, starting with the device run under "Two things only the device can answer".

## Findings

**What happens today.** In a real-time recognition note the device answers `getLayers` with error 804 ("Recognized notes cannot operate on layers."). The plugin turns that into "this note has no layers" (`RECOGNITION_NOTE_ERROR_CODE` in `src/plan.ts`; `readLayers`, `drawSegments` and `isRecognitionNote` in `src/supernote.ts`). The guides screen then hides every setting, shows the sentence "This is a real-time recognition note. These notes have no layers, so Perspective Guides can't draw in them. Use a standard note instead." (`NO_LAYERS_MESSAGE`), and disables Draw. The toolbar fan screen greys out "Draw fan" in the same note. This was built in [[TASK-0038-Recognition-Notes-And-PDF-Rows]] and seen on the device on 2026-12-10. Reading the lasso works in these notes: "Found 2 vanishing points." showed there.

**What a PDF does today.** A PDF has no layers either. The plugin draws its guides on the current layer with `insertPageElements`, in one call. The screen has no "Old guides", "Panel edges" or "Layer" row, nothing is removed before a draw, and it says "Guides go on the current layer of this document." (`PDF_LAYER_MESSAGE`). The README says so in its "Old guides" and "Layer" bullets.

**The assumption: treat a recognition note like a PDF.** This is the reading Edwin's words most directly support. When the feature is picked up, it would mean:
- The guides go on the page's only layer through the same insert path as a PDF.
- The guides screen shows the same rows as in a PDF: no "Old guides", "Panel edges" or "Layer" row. Nothing is removed before a draw, so drawing twice gives two sets of guides.
- Undo removes the guides, as in a PDF (to be confirmed on the device).
- The toolbar fan screen draws its fan there too, with no "Old guides" row.
- The screen shows a plain sentence in place of today's refusal, saying the guides go on the page because these notes have no layers.
- The README (its first paragraph, the "Old guides" and "Layer" bullets, and the fan screen paragraph) and the InkHub description change to match. The InkHub description is not kept in this repo; it is typed into InkHub's form on the device, so Edwin edits it there at the next upload.
- A note whose layer list holds only the background layer is still refused, with a sentence that no longer names recognition notes. No such note has been seen; the case is kept because `layersVerdict` handles it.

**Two things only the device can answer.** Neither is known, and either could stop the feature:
1. **Does the Supernote accept inserted lines in a recognition note at all?** `insertPageElements` has only been tried in a PDF. The device may refuse it in a recognition note, as it refuses `getLayers`.
2. **Does the Supernote try to read the guide lines as handwriting?** If the recognition engine treats the guides as pen strokes, it may turn them into text, or mix them into the text already recognised on the page. That would spoil the note the user is writing in.

The first step when this is picked up is a device run that answers both, before the screen and the README change. If the answer to either is bad, the refusal stays as it is.

## Impact

Checked: [[FEAT-0004-Guides-Screen-Redesign]] and its check [[TST-0005-Redesigned-Guides-Screen-On-Device]], [[TASK-0038-Recognition-Notes-And-PDF-Rows]], [[FEAT-0002-Two-And-Three-Point]], and the risks [[RISK-0002-Line-Insert-Speed]], [[RISK-0003-New-SDK-Calls]] and [[RISK-0005-Drawing-On-A-Users-Layer]]. The project has no `REQ-*` or `ADR-*` notes, and uses no phases apart from the parking lot. What would change:
- **FEAT-0004 promises the opposite.** Its goal says the guides screen "refuses notes without layers". Scope item 9 and one acceptance line say a note with no layers shows a sentence and Draw is disabled. TASK-0038 built exactly that for recognition notes. Edwin's request reverses this for recognition notes only. When this feature is built, FEAT-0004's goal, item 9 and acceptance line need a sentence saying recognition notes now draw. This is Edwin's own request, so it is not a conflict he needs to settle.
- **TST-0005 step 9 would no longer hold for recognition notes.** Its evidence of 2026-12-10 records the refusal in a recognition note. That step would be rewritten, or point to this feature's own check.
- **FEAT-0002 is not affected.** Which guides are drawn for a set of marks does not change.
- **RISK-0005 does not fit the device unknowns.** It is about drawing on a layer the user picks; a recognition note has no layer to pick and nothing is removed. The two unknowns above would become a new risk note when the feature is picked up.
- **RISK-0003 is close.** It covers layer and batch-insert calls that may not behave as the SDK describes. `insertPageElements` in a new kind of file is the same kind of unknown.
- **RISK-0002, undo.** In a PDF one undo removes all the guides. Whether that holds in a recognition note is part of the device run.

Risk scan: none of the triggers in `tools/instructions/LIFECYCLE.md` applies. There would be no new dependency, setting, file path, slower step or licence exposure. The hazard is the device's own behaviour, the two unknowns above.

## Open questions

These are for Edwin when he picks the feature up. None blocks anything now.
1. **Should it be built at all?** Answered: yes. Edwin, 2026-12-15: "only to consider and maybe create a future feature." Edwin, 2026-12-17: "we should also allow on a real-time note with the same layer limitations".
2. **The "Panel edges" row.** A PDF has no template, so that row is hidden there. A recognition note can have a template with panel boxes. Treating it like a PDF hides the row, so guides fill the whole page or a frame drawn in the lasso. Keeping "Template only" may work if reading the template does not need layers. Recommendation: hide the row, as in a PDF, and revisit it only if Edwin draws comic panels in recognition notes.
3. **What if the device run goes badly?** If the guides are refused, or are read as handwriting, the options are: (a) keep refusing recognition notes, as today; (b) draw anyway, with a sentence warning that recognition may read the lines. Recommendation: (a).
