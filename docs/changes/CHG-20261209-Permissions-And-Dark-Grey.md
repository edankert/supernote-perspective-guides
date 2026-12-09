---
type: "[[change]]"
id: CHG-20261209-Permissions-And-Dark-Grey
title: "Plugin asks for file permission and draws in dark grey"
status: merged
owner: user:edwin
created: 2026-12-09
updated: 2026-12-09
source: []
commit: ""
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0001-One-Point-Prototype]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0003-Run-On-Device]]", "[[TASK-0004-Exclude-Tools-From-App-Tests]]", "[[TASK-0005-Darker-Guide-Lines]]"]
---

# Plugin asks for file permission and draws in dark grey

## Summary
The first time the user draws or inspects shapes, the plugin now asks for permission to read and write files, and the fan is drawn in dark grey unless the user picks light grey. Without the permission request, the Supernote refused to give the plugin the page size (error 1503), so nothing could be drawn.

## Impact
- No screen changed as a separate surface note: this project has no SUR-* notes yet. On the device, the plugin screen gained a "Line colour" choice (dark grey by default, or light grey), the draw button now reads "Draw fan", and the device shows its own read and write permission dialogs the first time.

Contract changes:
- `PluginConfig.json` declares `"uses-permissions": ["plugin.permission.FILE:READ", "plugin.permission.FILE:WRITE"]`. Supernote refuses to request a permission that is not declared there.
- `src/supernote.ts`: `ensurePermission` runs before every page read, lasso read and line insert, because "Allow this time only" ends when the plugin closes.
- `versionCode` is 4.
- `npm test` and `tsc` no longer look inside `tools/` ([[TASK-0004-Exclude-Tools-From-App-Tests]]).

## Documentation Coverage (All Types Considered)
- features: updated
- requirements: not-applicable
- tasks: new
- issues: not-applicable
- tests: updated
- workflows: not-applicable
- decisions: not-applicable
- risks: not-applicable
- changes: new
- snapshot: updated

## Follow-ups
- [x] Edwin confirmed dark grey on the device, 2026-12-09 ([[TASK-0005-Darker-Guide-Lines]]).
