---
type: "[[test]]"
id: TST-0017
title: "Undo a drawing on a Supernote"
status: draft
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18: \"Can we include the open issues (I think ISS 0003 and 0001 are fixed?) and FEAT-0008 and FEAT-0015 into this release? I think we should have enough information now for ISS-0005 and ISS-0006 has also been implemented now?\""]
scope: feature
level: acceptance
entrypoint: "Draw guides lasso button and the toolbar's Perspective button, then the Supernote's undo"
command: ""
last_verified: ""
covers: ["[[FEAT-0015-Undo-A-Drawing-With-One-Tap]]"]
issues: []
tasks: ["[[TASK-0107-Guides-Go-On-The-Page-As-One-Sticker]]", "[[TASK-0108-Replace-Takes-Old-Guides-Away-With-The-Lasso]]", "[[TASK-0110-Run-Undo-Of-A-Drawing-On-Device]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0003-Guides-From-Marks-On-Device]]", "[[TST-0004-Curved-Guides-On-Device]]"]
area: "Guides on the tablet"
after: ["[[TST-0003-Guides-From-Marks-On-Device]]"]
---

# Undo a drawing on a Supernote

## Purpose
Shows on the tablet that one tap on the Supernote's own undo takes a whole drawing of guides away, that a second tap brings back the guides a Replace took away, and that the user's own strokes from before the draw can still be undone.

## Setup
A standard note page with the comic template, on the 1.3.0 build. The page has a "Guides" layer with guides from an earlier draw of this build, and Edwin draws one stroke of his own on "Main Layer" just before step 1. A USB cable for the device log helps: the note app logs its undo list as `RedoUndoStack … undoList <n>` (`../supernote-plugins-common/docs/reference/REF-0004-Notes-Lasso-And-SDK-Behaviour.md`, "Undo").

## Steps
1. Lasso marks for two-point guides and tap "Draw guides" with "Old guides: Keep". Wait for the screen to close.
2. Tap undo once. Look at the page and at the undo button.
3. Tap redo once.
4. Tap "Draw guides" again on the same marks with "Old guides: Replace". Wait for the screen to close.
5. Tap undo once, then once more.
6. Tap undo once more.
7. Repeat step 1 with "Lines: Curved" and one point (fish-eye).
8. Repeat step 1 with "Line width" at 2.0.
9. On the toolbar's "Perspective" screen, tap "Draw fan", then tap undo once.
10. On a layer that holds the user's own lines (a full page, where the guides go on the current layer), draw guides with "Old guides: Replace", then tap undo twice.

## Expect
- Step 2: every guide of step 1 is gone in one tap, and the undo button is still active.
- Step 3: the guides come back, all of them, and they stay on the "Guides" layer.
- Step 5: the first undo takes the new guides away; the second brings back the guides that Replace took away.
- Step 6: Edwin's own stroke from before step 1 goes away. The user's history before a draw survives the draw.
- Step 7: the curved guides keep their curves after the draw, after undo and after redo.
- Step 8: the wide guides keep their width after the draw and after redo.
- Step 9: the fan goes away in one tap.
- Step 10: the user's own lines on that layer are never removed. If the plugin could not tell its guides apart from the user's lines there, the screen said before the draw that undo will not take this drawing away, and the draw worked the old way.

## Not this check
- Undo in a PDF or in a real-time recognition note: [[TST-0016-Guides-In-A-Recognition-Note-On-Device]] step 6 records it; a PDF page is recorded in [[TASK-0110-Run-Undo-Of-A-Drawing-On-Device]].
- Guides that carry the tag: [[TST-0003-Guides-From-Marks-On-Device]] through [[TASK-0096-Run-The-Fixes-On-The-Tablet]].
