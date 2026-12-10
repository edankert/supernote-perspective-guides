---
type: "[[task]]"
id: TASK-0038
title: "Refuse real-time recognition notes with a clear sentence, and hide Stop at in PDFs"
status: done
phase:
owner: user:edwin
created: 2026-12-10
updated: 2026-12-10
source: ["Edwin, 2026-12-10: \"hide the Stop at row in PDFs and I just opened a real time recognition note, which throws an error when opening the guide dialog\""]
parent: "[[FEAT-0004-Guides-Screen-Redesign]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TASK-0030-Choose-Or-Name-The-Layer]]","[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Refuse real-time recognition notes with a clear sentence, and hide Stop at in PDFs

In a real-time recognition note, the guides screen shows a raw error at the bottom: "getLayers failed: Recognized notes cannot operate on layers. (code 804)". All the settings still show above it, and Draw is greyed out. These notes are the "notes without layers" that [[TASK-0030-Choose-Or-Name-The-Layer]] guessed at. In a PDF, the "Stop at" row shows although a PDF has no template lines to stop at.

## Definition of Done

- [x] When the device answers code 804 to `getLayers`, the plugin treats the note as having no layers. The guides screen shows one plain sentence under the "Found …" line saying that real-time recognition notes have no layers, so the plugin can't draw in them, and to use a standard note. No settings rows show, and Draw is disabled.
- [x] The toolbar fan screen in such a note shows the same sentence as soon as it opens, hides its settings and greys out Draw fan. Edwin, 2026-12-10, on the first version, which only said it after Draw fan was tapped: "yes grey it out".
- [x] In a PDF the "Stop at" row is hidden. The PDF sentence "Guides go on the current layer of this document." stays.
- [x] `npm test`, `npx tsc --noEmit` and eslint on the project sources pass; the row rules have unit tests.
- [x] Built with `npm run build:plugin`, copied to the device, and both screens seen on the device. Seen 2026-12-10: the guides screen in a recognition note (0.0.33), the guides screen in a PDF (0.0.33), and the fan screen in a recognition note (0.0.34), which shows only the page size, the sentence and a greyed-out Draw fan.

## Notes

- Seen on 0.0.31, 2026-12-10: in a real-time recognition note, `getLayers` fails with "Recognized notes cannot operate on layers." and code 804. Earlier in the same note the lasso and the "Found 2 vanishing points." line worked.
- The plugin cannot hide its buttons in these notes: `registerButton` takes only the app types NOTE and DOC, and the plugin gets no event when a note opens.

## Outcome

Built as 0.0.32 and copied to the device (md5 71ddbd8a… matched). `npm test` 236 passed, 0 failed (new assertions in the guidesRows test: no "Stop at" in a PDF, no rows when `noLayers`); `npx tsc --noEmit` and eslint on the project sources are clean. `readLayers` in `src/supernote.ts` turns code 804 into an empty layer list, so `layersVerdict` gives the no-layers sentence; `drawSegments` throws that sentence for the fan screen. Seen on the device in 0.0.32 (2026-12-10): the recognition note shows the new sentence and Draw is disabled, but the four always-shown rows (Number of lines, Line colour, Horizon, Lines) still showed, because App.tsx drew them outside the row list. Fixed in 0.0.33: those rows also hide when the note has no layers (md5 3212c0d7… matched; 236 tests pass, tsc and eslint clean). Seen on the device in 0.0.33 (2026-12-10): the recognition note's guides screen shows only "Found 2 vanishing points.", the recognition-note sentence and a disabled Draw. The toolbar fan screen in the same note, after Draw fan, shows the same sentence above the button instead of a raw error (0.0.33, 2026-12-10). The fan screen still shows its settings and an enabled Draw fan until it is tapped; that matches this task's wording. Seen on 0.0.33 (2026-12-10): in the test PDF the guides screen shows Number of lines, Line colour, Horizon, Lines and Vertical lines, then "Guides go on the current layer of this document." and an enabled Draw; there is no "Stop at" row. Then, at Edwin's "yes grey it out", 0.0.34 reads the layers when the fan screen opens and greys out Draw fan in a note without layers (md5 5497887a… matched; 236 tests pass, tsc and eslint clean). Seen on 0.0.34 (2026-12-10): the fan screen in the recognition note opens with only "Page 1: 1920 × 2560 px", the sentence, and a greyed-out Draw fan. Edwin installs 0.0.33 and opens the guides screen in the recognition note and in the test PDF.
