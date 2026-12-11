---
type: "[[task]]"
id: TASK-0046
title: "The guides screen shows what it is doing, and for how long, while it reads and draws"
status: doing
phase:
owner: user:edwin
created: 2026-12-11
updated: 2026-12-11
source: ["Edwin, 2026-12-11: \"One more thing can we get some more status indication when reading the template and when drawing the lines, so people don't think it is stuck?\""]
parent: "[[FEAT-0006-Panels-Drawn-On-The-Page]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TASK-0044-One-Page-Read-Per-Draw]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# The guides screen shows what it is doing, and for how long, while it reads and draws

A draw takes about 19 s, and the first one after the plugin starts takes about 24 s more to read the template. Until now the screen showed one line, "Reading your template…" or "Drawing…", that did not change, so it can look stuck.

## Definition of Done
- [ ] While a draw runs, the line above the Draw button names the current step and adds one dot each second, at Edwin's suggestion: "you can just use blocks or dots to indicate progress". The steps are: reading the template, reading the strokes on the chosen layer, finding the panel, removing the old guides, and drawing the guides.
- [ ] Reading the template shows a bar of ten blocks (■ filled, □ empty) that fills up as the picture is decoded. The decoding pauses between blocks of rows so the screen can update; before, it held the plugin for about 22 s with no screen update.
- [x] The decoded template is identical to before (unit test), and `npm test`, `tsc` and eslint pass. `__tests__/progress.test.ts`: the row generator gives the same ink map as before, and unpacking in 64 KB parts gives the same bytes as one go. 270 tests pass.
- [ ] Edwin sees the steps and the counting on the device.

## Steps
- [x] `src/supernote.ts`: a progress listener (`setProgressListener`) that the device steps call with a label and, for the template, a fraction.
- [x] `src/pixels.ts`: the row unfilter as a generator (`inkMapRows`) that yields between blocks of rows; `inkMapFromRaw` runs it straight through, as before.
- [x] `App.tsx`: the footer shows the step, the percentage when there is one, and the seconds while busy.
- [ ] Build, install, and look on the device.

## Notes
The draw timings are in [[TASK-0044-One-Page-Read-Per-Draw]]. The template decode is plugin code; every other long step is a device call, during which the screen can update. How the 24 s divides between unpacking the picture (pako) and the row unfilter is not yet measured, so the percentage weights the two parts 10 % and 90 % and logs both times (PGTIME) to correct the split.

Built as 1.0.11 and installed in MyStyle. The steps shown: "Reading the template" with the block bar; "Reading the strokes on <layer>"; "Finding the panel"; "Saving the note"; "Removing N old guides"; "Drawing N guides", each followed by dots. Handoff: Edwin installs it and draws on a page whose template is not yet read. Then read `adb logcat -d -v time | rg PGTIME` for the unpack/unfilter split, and set `UNPACK_SHARE` to match.

Edwin, 2026-12-11, on 1.0.11: "Can you remove ther first draw only information?" The label is now "Reading your template" (build 1.0.12). Handoff: Edwin installs 1.0.12 and draws; then read the PGTIME unpack/unfilter split and tune `UNPACK_SHARE`.

Edwin, 2026-12-11: "Can you also remove the 'your' text?" The label is now "Reading template", and the old one-line message is "Reading template…" (build 1.0.13). The 1.0.12 log had no draw yet. Handoff: same as above; Edwin installs 1.0.13 and draws, then read the PGTIME unpack/unfilter split.

Edwin, 2026-12-11: "Or reading the template whichever one is better". Chose "Reading the template", because it matches the other steps ("Finding the panel"). Build 1.0.14. Handoff: Edwin installs 1.0.14 and draws, then read the PGTIME unpack/unfilter split.
