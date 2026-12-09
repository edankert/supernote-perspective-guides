---
type: "[[task]]"
id: TASK-0003
title: "Run the prototype on a Supernote"
status: done
phase:
owner: user:edwin
created: 2026-12-09
updated: 2026-12-09
source: []
parent: "[[FEAT-0001-One-Point-Prototype]]"
effort: "S"
due: ""
depends: ["[[TASK-0001-Scaffold-And-Fan]]"]
blocks: []
related: ["[[FEAT-0002-Two-And-Three-Point]]"]
tests: ["[[TST-0002-Fan-Draws-On-Device]]"]
---

# Run the prototype on a Supernote

## Definition of Done
- [x] [[TST-0002-Fan-Draws-On-Device]] has been run and its evidence recorded (passing, 2026-12-09).
- [x] The JSON of a natively drawn straight line is saved in the test's Evidence section: `straightLine`, two points, pen type 10, the same shape the plugin inserts.
- [x] Timing for 24 and 48 lines, and the undo behaviour, are recorded: 24 lines in 7228 ms, 48 lines in 17095 ms (about 300–360 ms a line); undo removes one line per tap.

## Steps
- [x] Copy `build/outputs/PerspectiveGuides.snplg` to `MyStyle` on the device and install it from Settings → Apps → Plugins.
- [x] Follow [[TST-0002-Fan-Draws-On-Device]].

## Notes
Needs the physical device, so only Edwin can do it.

User's request, 2026-12-09, in their words: "can you install this, I have the supernote attached to usb".

No approaches set aside so far.

Fix found on the device, 2026-12-09: tapping "Draw fan" first failed with "getPageSize failed: file read permission has not been requested so related APIs cannot be called (code 1503)". After the plugin started asking for that permission, the device answered "This permission has not been declared". Supernote's permission guide (https://docs.supernote.com/en/plugin-base/permission.md) says a plugin must list each permission under `uses-permissions` in `PluginConfig.json`, then check it with `PluginManager.hasPermission` and ask with `PluginManager.requestPermission` before every use, because "Allow this time only" ends when the plugin closes. The plugin now declares `plugin.permission.FILE:READ` and `plugin.permission.FILE:WRITE`. `ensurePermission` in `src/supernote.ts` asks for read permission before reading the page size or the lassoed shapes, and for write permission before inserting lines; the guide lists page-insert calls under write permission. `versionCode` is now 3 so the device treats the package as an update.

## Result
Done 2026-12-09. The plugin installs and draws on a Supernote Nomad once it declares and requests file read and write permission (see above). Findings that shape [[FEAT-0002-Two-And-Three-Point]]: each line takes about 300–360 ms to insert, one call per line; undo removes one line per tap; a line drawn with the device's shape tool is stored exactly like an inserted one. The darker default Edwin asked for is [[TASK-0005-Darker-Guide-Lines]].
