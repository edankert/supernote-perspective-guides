---
type: "[[task]]"
id: TASK-0046
title: "The guides screen shows what it is doing, and for how long, while it reads and draws"
status: done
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
- [x] While a draw runs, the line above the Draw button shows the current step's name at its left edge and one bar of twenty blocks at its right edge for the whole draw. When the draw ends, the bar shows full for a moment before the screen closes. All the blocks show, empty, from the moment the draw starts, and they fill through the whole draw, never going back. Each step takes a share of the bar by how long it usually takes; within a step whose progress the plugin cannot see, the blocks fill with time and stop short of the next step's share until the step ends. The steps are: reading the template, reading the strokes on the chosen layer, finding the panel, removing the old guides, and drawing the guides.
- [x] While the template is read, the bar (■ filled, □ empty) fills its share as the picture is decoded. The decoding pauses between blocks of rows so the screen can update; before, it held the plugin for about 22 s with no screen update.
- [x] The decoded template is identical to before (unit test), and `npm test`, `tsc` and eslint pass. `__tests__/progress.test.ts`: the row generator gives the same ink map as before, and unpacking in 64 KB parts gives the same bytes as one go. 270 tests pass.
- [x] Edwin sees the steps and the counting on the device. Edwin, on 1.0.20: "It looks good but the progress bar did not fully fill"; fixed in 1.0.21 (the bar fills, waits 0.7 s, then the screen closes). Edwin accepted the screen on build 1.0.23: "That is it, let's release this as 1.1.0". Evidence for the first box: the 20-block bar and the name-left, bar-right layout were seen on 1.0.20 to 1.0.23. Evidence for the second: the 1.0.15 log puts the template step at 25.9 s (unpack 11.8 s, unfilter 13.1 s) against 24.3 s before the progress work. `npm test` passes with 272 tests.

## Steps
- [x] `src/supernote.ts`: a progress listener (`setProgressListener`) that the device steps call with a label and, for the template, a fraction.
- [x] `src/pixels.ts`: the row unfilter as a generator (`inkMapRows`) that yields between blocks of rows; `inkMapFromRaw` runs it straight through, as before.
- [x] `App.tsx`: the footer shows the step, the percentage when there is one, and the seconds while busy.
- [x] Build, install, and look on the device (1.0.11 to 1.0.23).

## Notes
The draw timings are in [[TASK-0044-One-Page-Read-Per-Draw]]. The template decode is plugin code; every other long step is a device call, during which the screen can update. How the 24 s divides between unpacking the picture (pako) and the row unfilter is not yet measured, so the percentage weights the two parts 10 % and 90 % and logs both times (PGTIME) to correct the split.

Built as 1.0.11 and installed in MyStyle. The steps shown: "Reading the template" with the block bar; "Reading the strokes on <layer>"; "Finding the panel"; "Saving the note"; "Removing N old guides"; "Drawing N guides", each followed by dots. Handoff: Edwin installs it and draws on a page whose template is not yet read. Then read `adb logcat -d -v time | rg PGTIME` for the unpack/unfilter split, and set `UNPACK_SHARE` to match.

Edwin, 2026-12-11, on 1.0.11: "Can you remove ther first draw only information?" The label is now "Reading your template" (build 1.0.12). Handoff: Edwin installs 1.0.12 and draws; then read the PGTIME unpack/unfilter split and tune `UNPACK_SHARE`.

Edwin, 2026-12-11: "Can you also remove the 'your' text?" The label is now "Reading template", and the old one-line message is "Reading template…" (build 1.0.13). The 1.0.12 log had no draw yet. Handoff: same as above; Edwin installs 1.0.13 and draws, then read the PGTIME unpack/unfilter split.

Edwin, 2026-12-11: "Or reading the template whichever one is better". Chose "Reading the template", because it matches the other steps ("Finding the panel"). Build 1.0.14. Handoff: Edwin installs 1.0.14 and draws, then read the PGTIME unpack/unfilter split.

On 1.0.14 Edwin said: "That looks a little weird, using the boxes for one and the dots for others, also the dots don't really show well." So 1.0.15 uses the block bar for every step. The 1.0.14 log measured the template decode: unpack 11.8 s, unfilter 14.1 s. `UNPACK_SHARE` is now 0.45, and the unpacking runs in 8 KB parts, so the bar moves during it too. The screen now redraws only when another block fills, to save time and e-ink refreshes; the 1.0.14 decode took 26.8 s against 24.3 s before the progress work. The usual lengths of the device steps come from the 1.0.8 to 1.0.14 logs: reading the strokes 6.5 s, removing 0.065 s per guide, drawing 0.175 s per guide. 270 tests pass. Handoff: Edwin installs 1.0.15 and draws; check the template step's time in the log against 24 s.

Handoff (2026-12-11, 1.0.15 installed): the 1.0.15 log shows the template step at 25.9 s (unpack 11.8 s, unfilter 13.1 s), close to the 24.3 s before this task. Edwin has not yet said how the block bar looks; that answer ticks the boxes above. Meanwhile [[ISS-0002-Draw-Guides-Greyed-Out-On-Second-Use]] is reopened: Edwin is asked for a lasso-menu screenshot while the button is grey.

Edwin, 2026-12-11, on 1.0.15: "I still don't like the progress bar ... can we have all the blocks visible from the start at the right (fully left or right aligned) or left whatever is more customary and then have the status messages shown next to it on the left or right." Chose the bar at the left edge with the step name to its right: the bar then never moves when the name changes length, and a bar before its label is the usual order for a status line. The bar shows, all ten empty blocks, as soon as the draw starts.

Built as 1.0.18 and installed in MyStyle: the bar sits at the left edge of the line, ten empty blocks from the start of the draw, with the step's name to its right. `progressText` became `progressBar`, which returns only the blocks. 270 tests pass; tsc and eslint are clean. Handoff: Edwin installs 1.0.18, draws, and says how the bar looks; also the TASK-0047 check of a loose lasso.

Edwin, 2026-12-11, on the 1.0.18 change: "I meant can we have all the blocks visible when starting and increase throughout and have the text then achored to the right?" So one bar now runs over the whole draw instead of restarting at each step, and the step name sits at the right edge. The steps' usual lengths, in seconds: template 26 (only when not yet read), strokes 6.5, panel 1, save 0.5, removing the old guides 0.065 per guide, drawing 0.175 per guide.

Built as 1.0.19 and installed in MyStyle: one bar for the whole draw (`drawShare` in `src/plan.ts`, never going back), the step name right-aligned. 272 tests pass; tsc and eslint are clean. Handoff: Edwin installs 1.0.19, draws, and says how the bar looks; also the TASK-0047 check of a loose lasso.

Edwin, 2026-12-11, on 1.0.19: "I think we can have some more blocks now, ideally each block should take about the same amount of time but I think 10 is too little ???" The bar now has 20 blocks. Each step's share already follows its usual length, so a block is about 1 s of a draw without the template and about 2.3 s with it.

Built as 1.0.20 with 20 blocks and installed in MyStyle; 272 tests pass. Handoff: Edwin installs 1.0.20, draws, and says how the bar looks; also the TASK-0047 check of a loose lasso.

Edwin, 2026-12-11, on 1.0.20: "It looks good but the progress bar did not fully fill, the last block never filled, also not sure if turning the progress bar to the right and have the text on the left now makes more sense, can you do some review?" The last block was held back on purpose until the draw ended, and the screen then closed at once, so it never showed. Now a clean draw fills the bar and waits 0.7 s before closing. Layout: the name now sits at the left and the bar at the right. The name is read first, it starts where every other line on the screen starts, and both the name and the bar stay at fixed edges however long the name is.

Built as 1.0.21 and installed in MyStyle; 272 tests pass, tsc and eslint clean. Handoff: Edwin installs 1.0.21, draws, and checks that the bar fills before the screen closes and the layout reads well; also the TASK-0047 loose-lasso check.
