---
type: "[[risk]]"
id: RISK-0003
title: "Layer and batch-insert calls may not behave as the SDK describes"
status: open
owner: user:edwin
created: 2026-12-09
updated: 2026-12-09
source: ["node_modules/sn-plugin-lib/lib/typescript/src/sdk/PluginFileAPI.d.ts"]
likelihood: medium
impact: medium
mitigation: ["[[TASK-0007-Device-Probe-Shapes-And-Layers]]"]
related: ["[[FEAT-0002-Two-And-Three-Point]]", "[[RISK-0002-Line-Insert-Speed]]"]
---

# Layer and batch-insert calls may not behave as the SDK describes

## Description
[[FEAT-0002-Two-And-Three-Point]] plans to use SDK calls the plugin has never run on a device: `insertElements` (many strokes in one call), `getLayers`, `insertLayer`, `modifyLayers` and `clearLayerElements`. It also reads circles and rectangles from the lasso, whose stored form is only known from the SDK's types. The SDK documents these only by signature. If a call is missing on this firmware, writes to a closed file only, or stores shapes differently, the layer for guides or the panel rectangle cannot be built as planned.

## Mitigation
- Probe every call on the Supernote before building on it ([[TASK-0007-Device-Probe-Shapes-And-Layers]]).
- If layers cannot be created or targeted, keep guides on the current layer and say so in [[FEAT-0002-Two-And-Three-Point]]'s Acceptance ([[TASK-0011-Guides-On-Own-Layer]]).

## Triggers
- A probe call fails, returns nothing, or the change does not show on the open page.
