---
type: "[[change]]"
id: CHG-20261210-Recognition-Notes-And-PDF-Rows
title: "Recognition notes get a plain sentence, and PDFs lose the Stop at row"
status: merged
owner: user:edwin
created: 2026-12-10
updated: 2026-12-10
source: ["Edwin, 2026-12-10: \"hide the Stop at row in PDFs and I just opened a real time recognition note, which throws an error when opening the guide dialog\"", "Edwin, 2026-12-10: \"yes grey it out\""]
commit: ""
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0004-Guides-Screen-Redesign]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0038-Recognition-Notes-And-PDF-Rows]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
---

# Recognition notes get a plain sentence, and PDFs lose the Stop at row

## Summary
In a real-time recognition note, the guides screen and the toolbar fan screen now say in one sentence that these notes have no layers, so the plugin can't draw in them. Before, the guides screen showed a raw error ("getLayers failed: Recognized notes cannot operate on layers. (code 804)") under all its settings. In a PDF, the guides screen no longer shows the "Stop at" row, because a PDF has no template lines to stop at. Installed on the device as version 0.0.34.

## Impact
- Guides screen in a real-time recognition note: only the "Found …" line, the sentence "This is a real-time recognition note. These notes have no layers, so Perspective Guides can't draw in them. Use a standard note instead.", and a greyed-out Draw.
- Toolbar fan screen in such a note: only the page size, the same sentence and a greyed-out Draw fan. The fan screen now reads the note's layers when it opens, which also saves the note first, as the guides screen already did.
- Guides screen in a PDF: no "Stop at" row. The PDF sentence "Guides go on the current layer of this document." stays.
- Code: `readLayers` in `src/supernote.ts` turns the device's error code 804 into an empty layer list; `guidesRows` in `src/plan.ts` takes `noLayers` and leaves out "Stop at" when `isNote` is false.

## Verification
`npm test` 236 passed, 0 failed; `npx tsc --noEmit` and eslint on the project sources are clean. All three screens were seen on Edwin's Supernote on 2026-12-10 (recorded in [[TASK-0038-Recognition-Notes-And-PDF-Rows]] and [[TST-0005-Redesigned-Guides-Screen-On-Device]]).
