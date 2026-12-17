---
type: "[[task]]"
id: TASK-0021
title: "Device probe: drawing curves from short straight pieces"
status: done
phase:
owner: user:edwin
created: 2026-12-10
updated: 2026-12-17
source: ["Edwin, 2026-12-10: \"can we mimic the 5 point perspective with straigh guides somehow?\"", "Edwin, 2026-12-10, on running a device probe for it: \"yes to both\", then \"yes, go ahead\""]
parent: "[[FEAT-0002-Two-And-Three-Point]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]]", "[[TASK-0016-Probe-Page-Pictures]]", "[[TASK-0007-Device-Probe-Shapes-And-Layers]]"]
tests: []
---

# Device probe: drawing curves from short straight pieces

Fish-eye (five-point) and four-point perspective need curved guides. This probe finds out whether the Supernote can draw a curve as one element made of many points, and how long hundreds of short straight lines take, so [[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]] can be decided on facts.

## What the probe does
It runs only in a note whose name starts with "Probe" (the same guard as the earlier probes), on the Guides layer, and shows every result as text on the plugin screen so the agent can read it over USB. A toolbar button "Probe curves" opens it; each test is one button on the screen.
1. **Many-point straight line:** one `straightLine` element (made with `createElement(700).result`, as `makeElements` does) whose geometry has 17 points along a quarter circle. Report `success` and any error. The agent then takes a screenshot to see whether it shows as a curve, one straight line, or nothing.
2. **Open polygon:** the same 17 points as a `GEO_polygon` geometry. Report as above.
3. **Timing:** `insertElements` with 100, then 200, then 400 short straight lines (pieces of circles), each batch timed separately, with `saveCurrentNote` before and `reloadFile` after as `drawSegments` does. Report the milliseconds for each part.
4. **Clean up:** `clearLayerElements` on the Guides layer.

## Definition of Done
- [x] The probe is built (toolbar button, screen, guard), tests and lint pass, and it is installed. Evidence: `src/probe.ts`, button 600 "Probe curves" in `index.js`, screen mode `probe` in `App.tsx`; 142 tests, tsc and eslint clean; version 0.0.19 installed.
- [x] (Overtaken, 2026-12-10: step 4 was dropped, see Next Actions.) Each of the four steps has run on the device, with its result written under Results below. Steps 1, 2, 3a, 3b and 3c ran (Results); step 4 (clean up) waits for the screen to be reopened, because the toolbar cannot be tapped over USB.
- [x] ISS-0001 is updated with what the results mean for curved guides. Evidence: ISS-0001 "Straight pieces" section and Next Actions, 2026-12-10.
- [x] The probe code is removed again, as after [[TASK-0016-Probe-Page-Pictures]]. Evidence: removed under [[TASK-0033-Remove-Developer-Only-Parts]] (done); [[TST-0006-Install-Published-Release-On-Device]] step 5 confirms the toolbar no longer shows "Probe curves".

## Outcome
Built and installed in 0.0.19. The screen has six buttons: `1 Many-point line`, `2 Open polygon`, `3a Time 100 lines`, `3b Time 200 lines`, `3c Time 400 lines`, `4 Clean up`. Each prints a block starting `== <button label>`. Each timing step first clears the Guides layer (untimed), so the batches do not add up on the page; it times `saveCurrentNote`, `createElement` for all lines, `insertElements` and `reloadFile` separately. Steps 1 and 2 also read the elements back and print the point count of the last one.

## Results
Run on 2026-12-10 at 12:35 in Edwin's note "Probe" (comic template), version 0.0.19, by the agent pressing the probe buttons over USB.

| Step | Result |
|---|---|
| 3a, 100 short lines | `insertElements` 6,543 ms; save 577 ms, createElement 256 ms, reload 556 ms; total 7,932 ms |
| 3b, 200 short lines | `insertElements` 12,939 ms; total 14,468 ms |
| 3c, 400 short lines | `insertElements` 25,184 ms; total 27,030 ms |
| 1, one `straightLine` with 17 points | `success: true`; drawn as a smooth curve (screenshot) |
| 2, one `GEO_polygon` with 17 points | `success: true`; drawn as a smooth open curve, not closed back to its start (screenshot); read back as `straightLine` with 17 points |

- `insertElements` costs about 63 ms per element and grows in a straight line with the count; save and reload add about 1.1 s per draw whatever the count.
- One element can hold many points and the device draws it as one curve. So a curved guide costs the same as a straight one: 24 curves take about 2.6 s plus 1.1 s, against 27 s for 400 separate pieces.
- The read-back after step 1 still counted 400 elements; after step 2 it counted 401 and the last held 17 points. The screenshot shows both curves, so the read-back after step 1 was too early.
- The timing steps cleared Edwin's earlier guides in the Probe note, as warned; the 400 pieces and two curves are still on its Guides layer until step 4 runs.

## Next Actions
- Edwin reopens "Probe curves" in the Probe note so the agent can press "4 Clean up" (or deletes the Guides layer in that note). Then remove the probe code and rebuild.
- Nothing since commit e3ed3dc is committed.

Decision 2026-12-10: the "4 Clean up" device step is dropped. It only cleared the Guides layer of the current page in a note named Probe; leftover probe lines can be erased by hand or the Probe note deleted. The probe code is removed under TASK-0033.
