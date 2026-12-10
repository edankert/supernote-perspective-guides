---
type: "[[task]]"
id: TASK-0033
title: "Remove the probe screen, the Inspect shapes button and the developer read-out"
status: doing
phase:
owner: user:edwin
created: 2026-12-10
updated: 2026-12-10
source: ["Edwin, 2026-12-10: \"what else do we need to do now for us to publish this?\"", "Edwin, 2026-12-10, on the five-step publishing plan: \"GitHub, MIT, keep my name, go ahead\""]
parent: "[[FEAT-0005-First-Public-Release]]"
effort: "S"
due: ""
depends: []
blocks: ["[[TASK-0036-Publish-On-GitHub]]"]
related: ["[[TASK-0021-Probe-Curves-From-Straight-Pieces]]","[[TASK-0016-Probe-Page-Pictures]]","[[TASK-0001-Scaffold-And-Fan]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]","[[TST-0006-Install-Published-Release-On-Device]]"]
---

# Remove the probe screen, the Inspect shapes button and the developer read-out

A Supernote owner who installs 1.0.0 sees a "Probe curves" button in the toolbar and an "Inspect shapes" button on the lasso menu today. Both were built to answer questions on Edwin's device and do nothing useful for anyone else. This task removes them, and removes the developer read-out (lines drawn, failures, total time, layer id, template timings) that shows after a draw.

## Definition of Done
- [x] The toolbar has no "Probe curves" button: its registration in `index.js` (button `BUTTON_PROBE`, 600, in `src/buttons.ts`), the `probe` screen mode in `App.tsx` and `src/probe.ts` are gone.
- [x] The lasso menu has no "Inspect shapes" button: its registration in `index.js`, the `inspect` screen mode in `App.tsx` and the function that returns the lasso's shapes as JSON in `src/supernote.ts` are gone, with anything only they used.
- [x] After a successful draw the screen closes, as now. After a failed draw, or a draw with a note to read, the screen stays open and shows a plain sentence: what went wrong, or the note. It shows no millisecond counts, no layer id and no template timings.
- [x] Code comments and the file header of `App.tsx` no longer mention the probe or the inspector.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` pass. Unit tests that only covered removed code are removed with it.
- [x] The build is made with `npm run build:plugin` and its version is reported to Edwin (0.0.30). It is installed on the device only after Edwin has cleaned up the probe lines (see Notes); it has not been installed.

## Steps
- [x] Remove the probe: `src/probe.ts`, `BUTTON_PROBE`, the "Probe curves" registration, the `probe` mode and its state (`probeText`, `probeBusy`).
- [x] Remove the inspector: the "Inspect shapes" registration, the `inspect` mode, the JSON read-out function in `src/supernote.ts`.
- [x] Replace `reportView` in `App.tsx` with a short message. Keep `closesAfterDraw` in `src/plan.ts` deciding when the screen closes. The `DrawReport` type may keep its fields if other code uses them; only what the screen shows changes.
- [x] Search for leftovers: `rg -n -i "probe|inspect" App.tsx index.js src __tests__`. Comments in `src/guides.ts` and `src/supernote.ts` that cite what an earlier probe measured are history, not code, and may stay.

## Acceptance checks reopened
- [[TST-0005-Redesigned-Guides-Screen-On-Device]]: the message after a failed draw changes; the guides screen is otherwise the same.
- [[TST-0004-Curved-Guides-On-Device]] step 8: the draw time can no longer be read on the screen; it is judged by eye or stopwatch.

## Notes
- Before a build without the probe reaches the device, Edwin taps "4 Clean up" on the probe screen of the current build (0.0.29), or erases the probe's lines on the Probe note by hand. That finishes the open device step of [[TASK-0021-Probe-Curves-From-Straight-Pieces]]. This task ticks TASK-0021's last box, "The probe code is removed again".
- Assumption: "the draw-report text" is the developer read-out only. The sentence a user needs after a failure stays ([[FEAT-0005-First-Public-Release]], Assumptions).
- [[TASK-0016-Probe-Page-Pictures]] removed an earlier probe the same way.

## Outcome

Handoff 2026-12-10 (later): 0.0.30 is now copied to the device for Edwin to install. This task cannot be set done until TST-0006 (installing the published release) has run. Edwin picked icon B5 ("B5, go ahead"); 0.0.31 with it is copied to the device. Edwin installed 0.0.31 ("I have installed it, screen is open"); the guides-screen picture is in the README. The lassoed-marks picture is taken (docs/images/lasso-draw-guides.png); the lasso menu's list on 0.0.31 shows "Draw guides"; whether the Probe and Inspect toolbar buttons are gone is not yet seen on the device. The work is committed (bbacf08) and TASK-0035 is done: .cockpit/ is gone from the history, the notes point at the new ids (b26a0ea). Next: Edwin's go to publish (TASK-0036: build 1.0.0, merge into main, create the public GitHub repo, push, release), and the remaining device checks. Edwin chose to run device checks first: a note without layers and a PDF (a test PDF, Document/Perspective-Guides-test.pdf, is pushed to the device). Edwin also said "you cannot draw a circle on the supernote, only with a plugin", so the large-circle mark is gone from the README and TST-0004 step 3 is dropped; the code that reads circles stays. PDF check done on 0.0.31: the screen and the draw work (TST-0005 Evidence). Edwin: "hide the Stop at row in PDFs"; recognition notes threw a raw getLayers error (code 804). Both fixed in TASK-0038; 0.0.32 still showed four rows in the recognition note, fixed in 0.0.33 (copied to the device); 0.0.33 is installed and the recognition-note screen is confirmed on the device; the fan screen in the recognition note is confirmed too; the PDF screen without "Stop at" is confirmed on 0.0.33. Edwin: "yes grey it out" for the fan screen; built as 0.0.34 and copied; 0.0.34 confirmed on the device; TASK-0038 is done with CHG-20261210-Recognition-Notes-And-PDF-Rows. Edwin, 2026-12-10: "publish now, we can do the rest in 1.0.1". 1.0.0 is published (https://github.com/edankert/supernote-perspective-guides/releases/tag/v1.0.0; CI green after TASK-0039). After release, at Edwin's request, the README's first picture became two-point-box.png and the release page lost its Known issues section (pushed, CI green on bc726c2). Then Edwin: "we do not need to spell out how to install this (that is a supernote thing) and the intention is for it to be available using the supernote plugin directory in inkhub"; the README and release page now point to InkHub (pushed, CI green on 96eb989). 1.0.0 is installed and its guides screen was seen on a box (TST-0006 Evidence). Draw and the toolbar Plugins menu (no Probe) seen on 1.0.0. The lasso "⋯" list (no Inspect) seen too. Next: Edwin opens the plugin list entry (1.0.0, author, desc, icon); then TST-0006 can pass and this task can close. Edwin submits to InkHub with their account; the InkHub submission and any posts each wait for Edwin's go and open the screen in the recognition note and the PDF. Earlier open question: keep the plugin in PDFs (it can be limited to notes by registering for 'NOTE' only), and how to make a note without layers (likely a real-time recognition note). This task closes only after TST-0006 runs. Earlier: the probe, inspect and read-out code is removed (236 tests pass); 0.0.30 is built but not installed. Next: 0.0.30 is installed (Edwin need not tap "4 Clean up": it cleared the whole Guides layer of the current Probe page, so leftover probe lines can be erased by hand or the Probe note deleted), then and checked (no Probe or Inspect buttons; a failed draw shows one plain sentence). Edwin's decisions: "GitHub, MIT, keep my name, go ahead"; "project should be public and yes, that sounds like a perfect repo name".

- Removed `src/probe.ts`, `BUTTON_PROBE` and `BUTTON_INSPECT`, the "Probe curves" and "Inspect shapes" registrations in `index.js`, the `probe` and `inspect` screen modes and their state in `App.tsx`, and `readLassoGeometries` in `src/supernote.ts`.
- The developer read-out (`reportView`) is gone. A clean draw still closes the screen. A draw that put in fewer lines than asked now shows one sentence from the new `drawFailure` in `src/plan.ts`, for example "3 of 12 lines were not drawn." followed by the first error text; a note to read is shown as before. The `DrawReport` type keeps its fields.
- New unit tests for `drawFailure` in `__tests__/plan.test.ts`. `npm test`: 7 suites, 236 tests pass (shared with TASK-0034); `npx tsc --noEmit` and `npx eslint src App.tsx __tests__` report nothing.
- `rg -n -i "probe|inspect" App.tsx index.js src __tests__` still finds four comments that cite what an earlier probe measured (`src/plan.ts`, `src/guides.ts`, `src/supernote.ts`). They are history and stay, as the Steps allow.
- Built with `npm run build:plugin`: version 0.0.30 (code 30). Not installed on the device. Edwin still taps "4 Clean up" in the Probe note on 0.0.29 first.
- TASK-0021's last box ("The probe code is removed again") is now true; ticking it is left to the closer.
