---
type: "[[plan]]"
title: "Fixes from the 1.2.0 release test: plan"
status: draft
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Plan the fixes for the 1.3.0 release\""]
implements: []
related: ["[[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]"]
---

# Fixes from the 1.2.0 release test: plan

## Delivery sequence
1. [[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]]: guides run past a line that closes nothing off (`src/pixels.ts`, `src/supernote.ts`). First, because it is the only medium fault that fails a check ([[TST-0003-Guides-From-Marks-On-Device]] is a fail in the ledger) and the largest change. It touches no file the other three tasks touch, so it can also run beside them.
2. [[TASK-0093-Sub-Pages-Show-Only-Back]]: the Layer and Panel edges pages show only ‹ (`App.tsx`, `TitleBar`). Small and self-contained.
3. [[TASK-0094-Fan-Screen-Closes-After-A-Good-Draw]]: the fan screen closes after a good draw (`App.tsx` fan `draw`, `src/plan.ts`).
4. [[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]]: no new layer on a full page (`src/plan.ts`, `App.tsx` Layer page and fan screen, `src/supernote.ts`). After step 3, because both change the fan screen's `draw` and the fan tests in `__tests__/device-checks/draw.test.tsx`.
5. [[TASK-0096-Run-The-Fixes-On-The-Tablet]]: one build with all four, run on the tablet by Edwin.

## Dependencies
- **Hard:** [[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]] after [[TASK-0094-Fan-Screen-Closes-After-A-Good-Draw]] (same function and tests). [[TASK-0096-Run-The-Fixes-On-The-Tablet]] after all four.
- **Soft:** if [[FEAT-0009-Panel-Edges-From-Several-Layers]] joins 1.3.0, its [[TASK-0075-Panel-Read-From-The-Ticked-Layers-In-Layer-Order]] and [[TASK-0076-Panel-Edges-Page-With-Ticks]] start after steps 1 and 2.

## Open questions
- The two questions for Edwin are on [[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]], under Open questions. Both tasks build the recommended answer until he says otherwise.
