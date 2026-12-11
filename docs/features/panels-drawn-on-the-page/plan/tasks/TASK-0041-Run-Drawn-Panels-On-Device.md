---
type: "[[task]]"
id: TASK-0041
title: "Run drawn panels on Edwin's comic page on the device"
status: done
phase:
owner: user:edwin
created: 2026-12-11
updated: 2026-12-11
source: ["Edwin, 2026-12-11: how comic pages are made today (quoted under Goal)", "Edwin, 2026-12-11, asked whether the added lines are straight lines: \"I am not sure if I used straight lines but could do from now on if really required but ideally not, I used white pen to cover the lines.\"", "Edwin, 2026-12-11, correcting the earlier answer: \"Sorry, the panel lines are always using straight lines, I am not sure about the white pen covering the template lines though.\"", "Agreed with Edwin, 2026-12-11: fix it inside Perspective Guides first; the panel is found from the page as it looks"]
parent: "[[FEAT-0006-Panels-Drawn-On-The-Page]]"
effort: "S"
due: ""
depends: ["[[TASK-0040-Panel-Edges-From-The-Page]]"]
blocks: []
related: ["[[RISK-0008-Panel-Found-From-The-Page-May-Be-Wrong-Or-Slow]]"]
tests: ["[[TST-0007-Drawn-Panels-On-Device]]"]
---

# Run drawn panels on Edwin's comic page on the device

## Definition of Done
- [x] A build with [[TASK-0040-Panel-Edges-From-The-Page]] is made with `npm run build:plugin` and installed with `npm run install:device`. Edwin is told the new version. Done: 1.0.5, md5 807a159f998b238db81338cef43c56f1.
- [x] [[TST-0007-Drawn-Panels-On-Device]] is run with Edwin on his comic page, on the 4-horizontal-panels template: a split panel, a merged panel, and drawing again in one half of a split panel. Each step's outcome is in the check's Evidence, with screenshots taken over USB where useful. Partly done on 1.0.5 (split box, joined box, Sketch layer ignored are in the Evidence); still to run: drawing again in one half of a split panel, and steps 2, 3, 6, 7 and 8. Done: every step was seen on the device by 2026-12-11, and TST-0007 is `mark: done`.
- [x] What the device shows for feature open questions 1 and 2 (a closed shape of straight lines that traps the marks, a gap in a divider) is written on [[FEAT-0006-Panels-Drawn-On-The-Page]] for Edwin to decide on. Done: Edwin decided both on 2026-12-11 ("Both makes most sense"), recorded on the feature.
- [x] The draw time with "Template lines" on a busy page is recorded, for [[RISK-0008-Panel-Found-From-The-Page-May-Be-Wrong-Or-Slow]]. Done 2026-12-11 on Edwin's real comic page ("Page 8 – Villages", full of sketching): about 19 s per draw on 1.0.8 to 1.0.10, plus about 24 s for the template on the first draw after the plugin starts. The breakdown is in [[TASK-0044-One-Page-Read-Per-Draw]] and [[RISK-0008-Panel-Found-From-The-Page-May-Be-Wrong-Or-Slow]].

## Steps
- [x] Build, install, and tell Edwin the version.
- [x] Run the rest of TST-0007 with Edwin: first "draw again in one half; only that half's guides change" (step 3), then steps 2, 6, 7 and 8. Steps 1, 4 and 5 are covered in part on 1.0.5.
- [x] Record results; file a task for anything that fails.

## Notes
Edwin draws dividers as straight lines, with a pen of about the template lines' thickness, and covers lines with the white pen (straight or freehand; Edwin is not sure which). Edwin, 2026-12-11: "the panel lines are always using straight lines".

First device runs (2026-12-11), on Edwin's test page (Probe.note page 4):
- With 1.0.1, guides in the joined bottom panel stopped part-way down, at the template lines under the white paint. Run on the saved page strokes, 1.0.1's one-cell rule left 131 wall cells in the white band and 1.0.2's width rule left none. With 1.0.2 (screenshot over USB) the guides cross the painted-out line.
- With 1.0.1 and 1.0.2, the horizon was drawn on one side of a vanishing point only: from the panel edge to the "+" mark's bar. The bars of Edwin's "+" marks became panel edges, because the exact match (`lineKey`) between the lassoed marks and the page's elements missed them. 1.0.3 matches a mark within 4 px either way (`isMarkLine`).
- Edwin, 2026-12-11: "I accidentally did not change the Stop at option and left it at template layer for the first one, the sub-section on the left but this did stop at the lines drawn on the Main Layer, I didn't expect this." The choices are renamed in 1.0.3: "Template lines" is now "Panel lines" and "All layers below" is now "All lines", with the description and the README saying that panel lines include the straight lines drawn on the page.
- 1.0.5 run (Edwin, 2026-12-11, screenshot over USB): left half of the split middle box and the joined bottom panel fill as expected, and the Sketch layer is ignored. The step-by-step account is in TST-0007 Evidence.
- 1.0.3 (md5 64f696c9f9cb0fb762a0ac96d173555d) is in MyStyle. Next: Edwin installs it and draws again.
- Edwin, 2026-12-11: "I don't understand the Stop at option now anymore ... I think we really want to set the layer here." TASK-0043 replaces the choices with a layer choice (build 1.0.4); TST-0007 is rewritten for it. Run TST-0007 on 1.0.4, not 1.0.3.

Handoff (2026-12-11, after the close-out at 628994f): 1.0.5 is installed and confirmed in part. Edwin, verbatim: "the order is correct, sketch lines are ignored". Next, with Edwin on the device: TST-0007 step 3 (draw again in the left half; only that half's guides change), step 2 (the right half gets its own guides), a closed freehand loop around the marks (the panel stays whole), "Template only" (Main Layer lines are ignored), and a rough draw time on a busy page for RISK-0008. Then record each in TST-0007's Evidence and close this task. TASK-0042 (saving a page as a template) is not started.

Device results on 1.0.5 (Edwin, 2026-12-11): "1. works 2. works, 3. works, 4. works, 5. 60 secs with template, 35 secs after the template has been read". So the right half fills on its own, drawing again changes only that half, a freehand loop around the marks does not shrink the panel, and "Template only" ignores the Main Layer lines. A draw takes 60 s the first time (template read) and 35 s after; 24 guides took about 3 s before FEAT-0006, so this is too slow. 1.0.6 skips reading the points of dark freehand strokes (they never make edges) and writes each step's time to logcat (prefix PGTIME) to find the slow step.

Handoff (2026-12-11, build 1.0.6 in MyStyle, md5 474c87fc6487cb6763d2b765644b4476): TST-0007 steps 2, 3, 6 and 8 passed on 1.0.5 and are in its Evidence. The draw time fails: 60 s for the first draw, 35 s after. Edwin asked, verbatim: "is it still taking into account the other layers?" The answer is no for the panel shape, but getElements returns every layer's strokes, so a busy page may still cost time. Next: Edwin installs 1.0.6 and draws twice over USB. Then read `adb logcat -d -v brief | rg PGTIME` (the logcat buffer was cleared after the install) to find the slow step, and fix it under this task or a new one. Still open: step 7, the report wording, the text under the row, and feature open questions 1 and 2 (a closed shape of straight lines, a gap in a divider).

Handoff (2026-12-11, 1.0.10 installed): the draw time is recorded, the greyed-out button is fixed ([[TASK-0045-Draw-Guides-Button-Stays-Enabled]]), and TASK-0044 is done. Still open here: TST-0007 step 7, the report wording in steps 1 and 8, the text under the "Panel edges" row, and feature open questions 1 and 2 (a closed shape of straight lines around the marks; a gap in a divider). Edwin has not yet said whether the speed work should go further. The ideas, listed in RISK-0008: keep the template in a file so the 24 s read happens once, and try the device's batch and one-at-a-time calls.

Handoff (2026-12-11, later): Edwin parked the speed follow-ups: "Let's park the template saving for now, this works satisfactory." TST-0007 now lacks only step 7; the row text is seen, and the report-wording Expect lines are out of date because the screen closes after a clean draw. Waiting on Edwin for step 7, and for a yes or no on keeping option (a) for both feature open questions. Question 1: a closed shape of straight lines on the chosen layer becomes the panel. Question 2: straight lines count one cell wider, so gaps up to about 8 px close. Once Edwin answers, tick this task's boxes, settle TST-0007, and hand FEAT-0006 to close-out with an independent review.
