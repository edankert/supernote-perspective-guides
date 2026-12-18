---
type: "[[test]]"
id: TST-0016
title: "Guides in a real-time recognition note on a Supernote"
status: draft
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18: \"Can we include the open issues (I think ISS 0003 and 0001 are fixed?) and FEAT-0008 and FEAT-0015 into this release? I think we should have enough information now for ISS-0005 and ISS-0006 has also been implemented now?\""]
scope: feature
level: acceptance
entrypoint: "Draw guides lasso button and the toolbar's Perspective button, in a real-time recognition note"
command: ""
last_verified: ""
covers: ["[[FEAT-0008-Guides-In-Real-Time-Recognition-Notes]]"]
issues: []
tasks: ["[[TASK-0104-A-Recognition-Note-Draws-Guides-As-A-PDF-Does]]", "[[TASK-0106-Run-Guides-In-A-Recognition-Note-On-Device]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
area: "Guides screen"
after: ["[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
---

# Guides in a real-time recognition note on a Supernote

## Purpose
Shows on the tablet that Perspective Guides draws its guides in a real-time recognition note the way it does in a PDF, that the note does not turn the guides into text, and what one tap on undo does afterwards.

## Setup
A real-time recognition note with a few lines of handwriting that the note has already turned into text, and room on the page for marks. The 1.3.0 build installed. A USB cable for the device log is optional; the steps can be read without it.

## Steps
1. On a page of the recognition note, draw two small crosses on a horizon, lasso them and tap "Draw guides".
2. Read the screen's rows and its sentence, then tap "Draw guides".
3. Wait for the screen to close and look at the page.
4. Open the note's recognised text (the note's text view) and read it.
5. Write one more word by hand below the guides and wait for it to be recognised.
6. Tap the Supernote's undo once.
7. Open the toolbar's "Perspective" button on the same page, set a point, and tap "Draw fan".

## Expect
- Step 2: no "Old guides", "Panel edges" or "Layer" row, and a sentence saying the guides go on the page because these notes have no layers. Under it, word for word: "Drawing here clears undo, so writing from before the guides can't be undone." The refusal sentence of 1.2.0 ("These notes have no layers, so Perspective Guides can't draw in them") is gone.
- Step 3: the guides are on the page, as in a PDF.
- Step 4: the recognised text is the same as before the draw. No guide line has become a letter, a word or a shape in it.
- Step 5: the new word is recognised as usual, also where it crosses a guide.
- Step 6: what undo takes away is written down: all the guides, one line, the handwritten word, or nothing because undo is greyed out. Undo greyed out passes, because step 2 said so: Edwin accepted a cleared undo for 1.3.0 on 2026-12-18 ([[FEAT-0008-Guides-In-Real-Time-Recognition-Notes]] open question 4). If undo still works, the undo sentence of step 2 is untrue; the step fails until that sentence is taken out.
- Step 7: the fan screen shows the same undo sentence before "Draw fan", and the fan is drawn on the page, with no "Old guides" row.

## Not this check
- Guides in a standard note or a PDF: [[TST-0005-Redesigned-Guides-Screen-On-Device]].
- Undo of a drawing in a standard note: [[TST-0017-Undo-A-Drawing-On-Device]].
