---
type: "[[plan]]"
title: "One-point perspective prototype plan"
status: done
owner: user:edwin
created: 2026-12-09
updated: 2026-12-09
source: []
implements: ["[[FEAT-0001-One-Point-Prototype]]"]
related: []
---

# One-point perspective prototype plan

## Delivery sequence
1. Scaffold the plugin from Supernote's template and draw a fixed one-point fan ([[TASK-0001-Scaffold-And-Fan]]).
2. Give the plugin its own icon ([[TASK-0002-Plugin-Icon]]).
3. Install on a Supernote, run the device check, and record the results ([[TASK-0003-Run-On-Device]]).

## Dependencies
- **Hard:** a Supernote whose firmware runs plugins built with `sn-plugin-lib` 0.2.5 ([[RISK-0001-Plugin-Library-Compatibility]]).

## Open questions
- Does the device accept a straight line given as two points?
- Does one undo remove one line or the whole fan?
