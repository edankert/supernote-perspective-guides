---
type: "[[task]]"
id: TASK-0014
title: "Read points and panels from straight lines only"
status: done
phase:
owner: user:edwin
created: 2026-12-09
updated: 2026-12-09
source: ["Edwin, 2026-12-09: \"I don't think those shapes exist on the supernote, you can only make lines as far as I know?\""]
parent: "[[FEAT-0002-Two-And-Three-Point]]"
effort: "S"
due: ""
depends: ["[[TASK-0006-Vanishing-Points-From-Marks]]"]
blocks: ["[[TASK-0010-Draw-Guides-Lasso-Button]]"]
related: ["[[TASK-0007-Device-Probe-Shapes-And-Layers]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Read points and panels from straight lines only

## Definition of Done
- [x] An **X mark** gives a point: two straight lines that cross within both of their lengths, each shorter than a set limit, give a vanishing point where they cross. Several X marks give several points. Lines used in an X are not used again as horizon or receding lines.
- [x] A **frame** gives a panel: four straight lines, two near-horizontal and two near-vertical, whose ends meet at four corners within a small gap, give a panel rectangle (their bounding box). Several frames give several panels. Lines used in a frame are not used again as marks.
- [x] The lines left over after X marks and frames go through the existing rules in `readMarks` (two lines cross; horizon plus receding lines; two steep lines for the third point; ask when there is more than one reading).
- [x] Circles and polygons are still read as before, in case a firmware or another app stores them, but nothing depends on them.
- [x] Unit tests cover one X, two X marks, an X plus a far crossing pair, one frame, two frames, a frame plus horizon lines, and an X that sits inside a frame. `npm test` and `npx tsc --noEmit` pass.

## Notes
Edwin pointed out that the Supernote's shape tool only draws straight lines. The `Geometry` type in Supernote's SDK docs lists circles, ellipses and polygons, but only as data a plugin can insert or read; nothing says a user can draw them. So every mark is a straight line. [[TASK-0007-Device-Probe-Shapes-And-Layers]] checks the shape tool's menu on the device.

The limits (how short an X line is, how big a corner gap is) are first guesses, set as named constants so they can be tuned after a device run.

## Outcome
`readMarks` in `src/marks.ts` now takes frames first (`takeFrames`), then X marks (`takeXMarks`), then runs the old rules on the remaining lines. First-guess constants, exported: `X_MAX_LINE_LENGTH` 250 px, `FRAME_CORNER_GAP` 40 px, `FRAME_TILT_DEG` 10 degrees. Circle and polygon reading is unchanged. Tests: 11 new cases in `__tests__/marks.test.ts` (one X, two X, X plus far pair, one frame, frame with corner slip, two frames, frame plus horizon lines, X inside a frame, open four lines, short lines that miss, long crossing lines). No existing test changed. Two user-facing error sentences now say "X" instead of "circle". `npm test` and `npx tsc --noEmit` pass.
