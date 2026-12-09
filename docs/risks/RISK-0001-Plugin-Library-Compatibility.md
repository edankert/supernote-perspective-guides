---
type: "[[risk]]"
id: RISK-0001
title: "Device firmware may not run plugins built with sn-plugin-lib 0.2.5"
status: open
owner: user:edwin
created: 2026-12-09
updated: 2026-12-09
source: ["https://docs.supernote.com/en/plugin-base/coordinate-system.md"]
likelihood: medium
impact: high
mitigation: ["[[TASK-0003-Run-On-Device]]"]
related: ["[[FEAT-0001-One-Point-Prototype]]"]
---

# Device firmware may not run plugins built with sn-plugin-lib 0.2.5

## Description
The plugin pins `sn-plugin-lib` 0.2.5 because it uses page pixels. Version 0.1.65 and earlier use digitiser (EMR) coordinates, and the template installs 0.1.65. Supernote's docs do not say which firmware supports which library version. On older firmware the plugin may not install, or its lines may land in the wrong place.

## Mitigation
- Run the device check ([[TST-0002-Fan-Draws-On-Device]]) before building more.
- If lines land in the wrong place, compare with 0.1.65 and its `PointUtils` conversion.

## Triggers
- The plugin fails to install, or the fan's centre is not near the middle of the page.
