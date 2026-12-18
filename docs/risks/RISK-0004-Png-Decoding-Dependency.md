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
To stop guides at template lines, the plugin must read the pixels of a PNG the SDK writes. The plugin now decodes that picture in its own Android module, which runs the platform's PNG decoder. On the Nomad it takes 573 ms (253 ms of that in Kotlin). The old JavaScript decode took 25.3 s for the same page, so the module is the main path and the JavaScript decode is only a fallback ([[FEAT-0016-Panel-Found-In-About-A-Second]]).

## How it works now (2026-12-18)
- **Main path.** `npm run build:plugin` builds `app.npk` from the Kotlin module in `android/app/src/main/java/com/perspectiveguides/`. `PluginConfig.json` names it in `nativeCodePackage` and lists `com.perspectiveguides.TemplateDecoderPackage` under `reactPackages`. The tablet loaded it and the first template read took 573 ms ([[TASK-0098-Run-The-Native-Decode-On-The-Tablet]], [[TST-0015-Panel-Found-In-About-A-Second-On-Device]]).
- **Fallback.** `pako` 1.0.11 (licence MIT and Zlib) and the plugin's own PNG row unfilter ([[TASK-0017-Guides-Stop-At-Template-Lines]]) still decode the picture when the native module is missing or throws. `pako` serves only this fallback now. `upng-js` was removed earlier.
- **Debug comparison removed.** The first read no longer runs the JavaScript decode beside the native one ([[TASK-0099-Native-Decoding-In-Every-Panel-Plugin]]).

## What the device showed
- 2026-12-10: reading the file works (`fetch('file://…')`, under 0.4 s). Decoding with `upng-js` took about 26 s ([[TASK-0016-Probe-Page-Pictures]]).
- 2026-12-18, 1.2.0: JavaScript decode with `pako` still took about 26 s ("template unpack 12019 ms, unfilter 13446 ms").
- 2026-12-18, 1.2.1: native decode 573 ms, 253 ms in Kotlin; the JavaScript decode of the same page took 25.3 s.

## The hazard that is left
A firmware update could stop PluginHost loading `app.npk`, or change how it loads a native package. The plugin then logs "PGTIME panel: native decode unavailable: <reason>" and decodes in JavaScript, so the panel search still works but the first draw on each template takes about 25 s again. Each template is decoded once per plugin start, so the cost is one slow draw per template.

## The colour hazard
Android's `BitmapFactory` may apply a PNG's colour chunks (iCCP, gAMA, sRGB) when it decodes, and the JavaScript decode ignored them. On a template picture that carries one, the two decodes could give different pixels, so a few cells near the ink threshold could differ and the panel could change. One template has been compared on the tablet (build 1.2.1, 4,422 ink cells in both, 0 cells differ). The comparison is no longer in the build, so a template that carries a colour chunk shows up only as a panel that differs from before. If one does, decode with colour conversion off, or read the raw bytes of the bitmap.

## Mitigation
- The JavaScript decode stays as the fallback when the native module is missing or throws.
- The "native decode N ms" and "native decode unavailable" log lines show which path ran, so the slow first draw is explained in the log.
- After a firmware update, draw once and read the log. If it says "unavailable", check `PluginConfig.json` and `app.npk` against the SDK documentation.
- If the fallback is too slow, decode at a smaller scale, or only the rows and columns the search needs.

## Triggers
- The log says "PGTIME panel: native decode unavailable" on a tablet that loaded the module before.
- A first draw on a template takes more than about 2 seconds.
