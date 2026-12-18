---
type: "[[risk]]"
id: RISK-0004
title: "Reading page pictures needs a PNG decoder and may be slow on the device"
status: open
owner: user:edwin
created: 2026-12-10
updated: 2026-12-18
source: ["Edwin, 2026-12-10: \"1. option, template only or all the layers underneath. 2. yes\""]
likelihood: medium
impact: medium
mitigation: ["[[TASK-0016-Probe-Page-Pictures]]", "[[TASK-0097-Probe-Native-Template-Decoding]]"]
related: ["[[FEAT-0002-Two-And-Three-Point]]", "[[TASK-0017-Guides-Stop-At-Template-Lines]]", "[[FEAT-0016-Panel-Found-In-About-A-Second]]"]
---

# Reading page pictures needs a PNG decoder and may be slow on the device

## Description
To stop guides at template lines, the plugin must read the pixels of a PNG the SDK writes. The plugin has no PNG decoder, so it needs a new dependency or its own decoder. The probe ([[TASK-0016-Probe-Page-Pictures]]) first used `upng-js` 2.1.0 (MIT), which took 26 s on the device. The plugin now depends on `pako` 1.0.11 directly (licence MIT and Zlib) and does its own PNG row unfilter ([[TASK-0017-Guides-Stop-At-Template-Lines]]); `upng-js` is removed. A full page is 1920 × 2560 pixels; decoding it in JavaScript on the Supernote may take seconds. The plugin may also be unable to read a file from disk at all without a native module.

## What the device showed (2026-12-10)
Reading the file works (`fetch('file://…')`, under 0.4 s for the template). Decoding with `upng-js` takes about 26 s for a full 1920 × 2560 page, so it cannot run on every draw. The plan is to decode each template once and keep a small ink map, keyed by the template's md5 ([[TASK-0016-Probe-Page-Pictures]]).

## Native decoding is planned (2026-12-18)
The decode still takes about 26 s on the device with `pako` and the plugin's own unfilter: the 1.2.0 release test logged "template unpack 12019 ms, unfilter 13446 ms". Both halves are JavaScript loops over about 20 MB, so a hand-written JavaScript decoder would be as slow. [[FEAT-0016-Panel-Found-In-About-A-Second]] plans a native Android module that decodes the picture with `BitmapFactory`, with the JavaScript decode kept as the fallback. Its probe, [[TASK-0097-Probe-Native-Template-Decoding]], updates this note with the build result, the build time and whether the tablet loads the native package.

## Native module built (2026-12-18, TASK-0097)
The plugin now builds `app.npk` (the Kotlin module in `android/app/src/main/java/com/perspectiveguides/`) with a gradle step inside `npm run build:plugin`. The first build, with gradle downloading its dependencies, took 164 s (2 m 44 s) end to end; gradle itself reported 2 m 31 s. The package is 7.0 MB. `PluginConfig.json` in the package has `"nativeCodePackage": "/app.npk"` and lists `com.perspectiveguides.TemplateDecoderPackage` under `reactPackages`. New hazard: PluginHost may not load the native package on the tablet. The plugin then logs "PGTIME panel: native decode unavailable: <reason>" and decodes in JavaScript as before, so the panel search still works, only slowly. [[TASK-0098-Run-The-Native-Decode-On-The-Tablet]] finds out which happens.

## Mitigation
- The JavaScript decode stays as the fallback when the native module is missing or throws ([[TASK-0097-Probe-Native-Template-Decoding]]).
- Measure reading and decoding on the device before building ([[TASK-0016-Probe-Page-Pictures]]).
- If a full page is too slow, decode at a smaller scale, or only the rows and columns the search needs.
- If the plugin cannot read the file, fall back to hand-drawn frames and say so in [[FEAT-0002-Two-And-Three-Point]].

## Triggers
- The probe cannot read the PNG bytes, or decoding a page takes more than about 2 seconds.
