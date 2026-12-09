---
type: "[[change]]"
id: CHG-20261209-Version-Bump-On-Build
title: "Every plugin build gets a new version"
status: merged
owner: user:edwin
created: 2026-12-09
updated: 2026-12-09
source: ["Edwin, 2026-12-09: \"Can you make sure to update the version of the plugin each time?\""]
commit: ""
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0002-Two-And-Three-Point]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0013-Bump-Version-Every-Build]]"]
---

# Every plugin build gets a new version

## Summary
The plugin is now built with `npm run build:plugin`, which raises the version shown in the Supernote's plugin list on every build. Before this, four builds in a row all showed 0.0.1. `npm run install:device` copies the build to the Supernote over USB.

## Impact
- No screen changed: this is a build command. The version in Settings → Apps → Plugins now goes up with each build (0.0.5 is the first).

Contract changes:
- Build with `npm run build:plugin`, not `./buildPlugin.sh` alone. It runs `scripts/bump-version.js` first: `versionCode` +1 and the last number of `versionName` +1 in `PluginConfig.json`, and `package.json`'s `version` set to match.
- New: `npm run install:device` (needs `adb`).

## Documentation Coverage (All Types Considered)
- features: not-applicable
- requirements: not-applicable
- tasks: new
- issues: not-applicable
- tests: not-applicable
- workflows: not-applicable
- decisions: not-applicable
- risks: not-applicable
- changes: new
- snapshot: updated

## Follow-ups
- None.
