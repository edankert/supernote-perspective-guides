---
type: "[[task]]"
id: TASK-0005
title: "Draw the guide lines in dark grey by default"
status: done
phase:
owner: user:edwin
created: 2026-12-09
updated: 2026-12-09
source: ["Edwin on the first device run, 2026-12-09: \"That works and looks great, can be a little darker.\""]
parent: "[[FEAT-0001-One-Point-Prototype]]"
effort: "XS"
due: ""
depends: []
blocks: []
related: ["[[TASK-0003-Run-On-Device]]"]
tests: ["[[TST-0002-Fan-Draws-On-Device]]"]
---

# Draw the guide lines in dark grey by default

## Definition of Done
- [x] The plugin screen offers "Dark grey" and "Light grey", with dark grey selected when it opens.
- [x] "Draw fan" draws in the chosen grey. Edwin checked dark grey on the device on 2026-12-09: "That is great".
- [x] `npm test` and `npx tsc --noEmit` pass, and the rebuilt package is on the device.

## Steps
- [x] Add the grey choice to `App.tsx` and pass its pen colour to `drawSegments`.

## Notes
The SDK accepts only four pen colours: black (0), dark grey (157, 0x9D), light grey (201, 0xC9) and white (254), per `Element.penColor` in `sn-plugin-lib`. Dark grey is the only step between light grey and black, so "a little darker" means dark grey. Light grey stays available in case dark grey turns out to be too strong.

2026-12-09: built as versionCode 4 and copied to `MyStyle` (device checksum f6cd01457448c15f34e0e9426eb0488d matches). `npm test` 8 passed, `tsc` clean. Still open: Edwin re-adds the plugin and confirms the dark grey on the page.

No approaches set aside. Edwin's request in his words: "can be a little darker".

## Next Actions
- Done: code, unit tests, type check, build, and copy of versionCode 4 to `MyStyle`.
- Next (Edwin, on the device): Settings → Apps → Plugins → Add Plugin with `PerspectiveGuides.snplg`, draw a fan with "Dark grey" selected, and say whether the shade is right. Then tick the remaining box, set this task to done, and decide whether [[FEAT-0001-One-Point-Prototype]] can close (it needs an independent review).
- Nothing is committed. Uncommitted work is listed in [[CHG-20261209-Permissions-And-Dark-Grey]].
