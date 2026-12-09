---
type: "[[task]]"
id: TASK-0013
title: "Raise the plugin version on every build"
status: done
phase:
owner: user:edwin
created: 2026-12-09
updated: 2026-12-09
source: ["Edwin, 2026-12-09: \"Can you make sure to update the version of the plugin each time?\""]
parent: "[[FEAT-0002-Two-And-Three-Point]]"
effort: "XS"
due: ""
depends: []
blocks: []
related: ["[[CHG-20261209-Permissions-And-Dark-Grey]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Raise the plugin version on every build

## Definition of Done
- [x] `npm run build:plugin` raises `versionCode` by one and the last number of `versionName` by one in `PluginConfig.json`, copies `versionName` into `package.json`, then runs `./buildPlugin.sh`.
- [x] `npm run install:device` copies the built package to `MyStyle` on a Supernote connected by USB and checks the copy.
- [x] README, ARCHITECTURE and the project notes in CLAUDE.md name `npm run build:plugin` as the way to build.
- [x] One build run shows the version rising: on 2026-12-09 `npm run build:plugin` printed "Plugin version 0.0.4 (code 4) -> 0.0.5 (code 5)", and `npm run install:device` copied it to the Nomad with matching checksums (1c0185f7487fcb439800984340c07ce0). `npm test`: 17 passed.

## Steps
- [x] Add `scripts/bump-version.js` and the two npm scripts.
- [x] Update the docs.

## Notes
Until now only `versionCode` was raised, by hand, and `versionName` stayed at 0.0.1 for four device builds. `versionName` is the version a person sees. `buildPlugin.sh` comes from Supernote's plugin template and is left untouched, so a template update cannot drop the bump; the bump runs before it instead.

Before the first run, `versionName` was set by hand from 0.0.1 to 0.0.4 so that it matched `versionCode` 4. The package with code 4 that was already on the device still shows 0.0.1.
