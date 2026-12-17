---
type: "[[test]]"
id: TST-0002
title: "Fan draws on a Supernote"
status: active
owner: user:edwin
created: 2026-12-09
updated: 2026-12-09
source: []
scope: feature
level: acceptance
entrypoint: "Perspective toolbar button"
command: ""
last_verified: ""
mark: done
verdict_date: 2026-12-09
covers: ["[[FEAT-0001-One-Point-Prototype]]"]
issues: []
tasks: ["[[TASK-0003-Run-On-Device]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: []
area: "Drawing guides"
after: []
readiness_for: {supernote: {kind: decision, reason: "Not part of the 2026-12-17 tablet run. The note records an earlier pass (mark: done) that is not in the ledger yet; Edwin decides whether to carry it over.", result: excused}}
---

# Fan draws on a Supernote

## Purpose
Shows that the plugin's straight lines land on the page where expected, and measures how long they take.

> **Status is evidence, not intent.** Who writes a test's status, and what a `command:` changes, is stated once in `tools/instructions/STATUSES.md` `[[test]]`; `python3 tools/scripts/run-tests.py --filter TST-####` reproduces an executable test's run locally without writing anything.

## Setup
The plugin `PerspectiveGuides.snplg` is installed (Settings → Apps → Plugins → Add Plugin). A note is open on an empty page with a new layer selected.

## Steps
1. Tap the "Perspective" button in the note toolbar.
2. Tap "24", choose a line colour, then tap "Draw fan" (before versionCode 4 the button read "Draw fan in light grey" and had no colour choice).
3. Write down the report: inserted, failed, total time, slowest line.
4. Close the plugin screen with ✕.
5. Tap undo once.
6. Open the plugin again, tap "48", then "Draw fan", and write down the report.
7. With the shape tool, draw one straight line. Lasso it and tap "Inspect shapes". Copy the JSON.

## Expect
- After step 2 the report says inserted 24, failed 0.
- After step 4, 24 grey lines in the chosen shade start at one point near the middle of the page, a little above centre, and each reaches a page edge. Two of them form a horizontal line through that point.
- Step 5 removes either one line or the whole fan; record which.
- Step 7 shows a shape with `"type": "straightLine"` and its points.

## Not this check
- The line maths away from the device is covered by [[TST-0001-Geometry-Unit-Tests]].

## Evidence (fill after running)
Run by Edwin on a Supernote Nomad, 2026-12-09, with versionCode 3 (light grey, the only colour then). Edwin's words: "That works and looks great, can be a little darker." That led to [[TASK-0005-Darker-Guide-Lines]].

Reports from the plugin screen, as Edwin sent them:

| Lines | Total time | Average per line | Slowest line |
| - | - | - | - |
| 24 | 7228 ms | 301 ms | 372 ms |
| 48 | 17095 ms | 356 ms | 446 ms |

Edwin did not send the inserted and failed counts. The lasso selection in step 7 held 72 plugin lines, which is 24 + 48, all ending in the page pixels the maths predicts. That suggests no line failed. The page is 1920 × 2560 px, and every plugin line starts at (960, 1024), which is 50% across and 40% down, as designed.

Undo (step 5): one tap removes one line, not the whole fan. Clearing a 48-line fan by undo takes 48 taps.

Step 7: the lasso held 73 shapes. 72 were the plugin's lines and one was the line Edwin drew with the shape tool. The JSON was read off the plugin screen over USB (`uiautomator dump`). The hand-drawn line is stored the same way as the plugin's lines: type `straightLine`, two end points in page pixels, pen type 10. Only the colour and width differ, taken from the pen Edwin had selected:

```json
{
  "ellipseMajorAxisRadius": 0,
  "ellipseMinorAxisRadius": 0,
  "ellipseCenterPoint": {"y": 0, "x": 0},
  "penType": 10,
  "type": "straightLine",
  "penWidth": 920,
  "ellipseAngle": 0,
  "points": [{"y": 1009, "x": 459}, {"y": 1009, "x": 1318}],
  "penColor": 0
}
```

One plugin line from the same selection, for comparison:

```json
{"type": "straightLine", "penType": 10, "penWidth": 100, "penColor": 201, "points": [{"y": 1024, "x": 960}, {"y": 1281, "x": 1920}]}
```
