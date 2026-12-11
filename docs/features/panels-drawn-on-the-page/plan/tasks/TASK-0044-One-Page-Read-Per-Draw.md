---
type: "[[task]]"
id: TASK-0044
title: "A draw reads the page's strokes once, and logs where its time goes"
status: doing
phase:
owner: user:edwin
created: 2026-12-11
updated: 2026-12-11
source: ["Edwin, 2026-12-11, on 1.0.5: \"5. 60 secs with template, 35 secs after the template has been read: is it still taking into account the other layers?\""]
parent: "[[FEAT-0006-Panels-Drawn-On-The-Page]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TASK-0041-Run-Drawn-Panels-On-Device]]", "[[RISK-0008-Panel-Found-From-The-Page-May-Be-Wrong-Or-Slow]]", "[[RISK-0002-Line-Insert-Speed]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0007-Drawn-Panels-On-Device]]"]
---

# A draw reads the page's strokes once, and logs where its time goes

A draw of guides inside a panel took 35 s on Edwin's page with build 1.0.5, against about 3 s before panels came from the page. This task removes the slowest step that is pure waste, and makes the rest measurable.

## Definition of Done
- [x] A draw that finds the panel from a layer asks the device for the page's strokes once, not twice. The list it read to find the panel is the list it uses to remove the old guides in that panel.
- [x] The device log shows the time of every step of a draw, including working out the panel's shape and cutting the guides, under the prefix PGTIME.
- [x] `npm test`, `tsc` and eslint pass; build 1.0.7 is installed and Edwin's next draw is timed from the log. Done: 264 tests passed, and the 1.0.7 log is in the Notes (21.3 s after the template, no second getElements).
- [x] Build 1.0.8, where each stroke paints only near its path: Edwin's next draw shows "panel: apply strokes" well under the 2.4 s of 1.0.7. Done: 133 ms and 125 ms on Edwin's two draws (2026-12-11).

## Steps
- [x] `prepareTemplateRegion` hands back the stroke list it read; `drawSegments` takes it and skips its own `getElements` call when it has one.
- [x] Time the panel shape (strokes applied, flood fill) and the guide cutting in the log.
- [x] Build, install, read the log after Edwin draws (1.0.7, 2026-12-11).

## Notes
The log from 1.0.6 (Edwin's test page, second draw, template already read), in order:

| Step | Time |
|---|---|
| `getElements` to find the panel | 6.2 s |
| reading the chosen layer's stroke points | 0.4 s |
| untimed gap: panel shape and guide cutting | about 3.2 s |
| `getElements` again, to find the old guides | 6.1 s |
| `deleteElements`, 47 old guides | 2.8 s |
| `insertElements`, 47 new guides | 8.1 s |

The first draw on a page also reads the template picture: 24.2 s, once per template.

The device has no call that lists one layer's strokes, so `getElements` always returns every layer's strokes. Other layers are dropped before their points are read, so they do not shape the panel, but they still cost part of the 6 s. The two device calls `getElementNumList` and `getElement` might be cheaper; they have not been tried. `insertElements` took 4.2 s for 48 lines on an empty page in TASK-0007 and 8.1 s here, so it seems to slow down as the page fills; `batchUpdatePageElements` (delete and insert in one call) has not been tried either.

Built as 1.0.7 and installed in MyStyle (2026-12-11). `npm test` 264 passed; `tsc` and eslint clean. The stroke list now comes back from `prepareTemplateRegion` as `listed` and goes to `drawSegments` as `extra.listed`. With "Template only" or "None" no list is read for the panel, so `drawSegments` still reads it once itself. New log lines: "panel: apply strokes", "panel: flood fill", "panel: cut guides" (straight guides only).

Handoff (2026-12-11): 1.0.7 is in MyStyle (md5 b71691e0c0c364ff86427b03aa413648) and the logcat buffer is cleared. Next: Edwin installs it and draws twice; read `adb logcat -d -v time | rg PGTIME`. "draw: getElements (old guides)" should be gone from the log. Then decide on the rest with Edwin: `insertElements` (8 s), `deleteElements` (3 s) and `getElements` (6 s). The untried options are `batchUpdatePageElements` and `getElementNumList`/`getElement`. TASK-0041 waits on this for its draw-time box.

Log from 1.0.7 (Edwin, 2026-12-11, first draw after the install, so the template was read again): template 24.3 s, getElements 6.2 s, stroke points 0.4 s, apply strokes 2.4 s, flood fill 0.3 s, cut guides 0.1 s, deleteElements 3.1 s, insertElements 8.1 s. There is no second getElements. After the template, a draw took 21.3 s, down from about 27 s on 1.0.6.

1.0.8 (md5 in the commit): `applyPageStrokes` paints only the cells near each stroke's path. Before, it built and grew a whole-page grid for every stroke. A new test checks that the walls are identical to the old way, on Edwin's page and on edge cases. `npm test`: 266 passed. Speed on the Mac with Edwin's 11 strokes: 12.8 ms, against 23 ms before.

Handoff (2026-12-11, 1.0.8 in MyStyle, md5 426b1fe3cc2065ed1a98f49369f6a6fd, logcat cleared): Next, Edwin installs 1.0.8 and draws twice. Read the PGTIME lines and check that "panel: apply strokes" is well under 2.4 s. Left to decide with Edwin: `insertElements` 8 s, `getElements` 6 s and `deleteElements` 3 s are device calls. Two calls are untried: `batchUpdatePageElements`, and `getElementNumList` with `getElement`. The template read (24 s) happens again whenever the plugin restarts; keeping the ink map in a file would save it. Edwin also reported a greyed-out button on the second use: [[ISS-0002-Draw-Guides-Greyed-Out-On-Second-Use]].

Log from 1.0.8 (Edwin, 2026-12-11, two draws). Second draw, template already read: save 43 ms, getElements 6.3 s, stroke points 0.4 s, apply strokes 125 ms, flood fill 309 ms, cut guides 119 ms, deleteElements 2.9 s, insertElements 8.1 s. That is 18.8 s from start to end, against 27 s on 1.0.6. What is left is device calls: inserting, fetching and deleting.
