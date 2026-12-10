---
type: "[[risk]]"
id: RISK-0004
title: "Reading page pictures needs a PNG decoder and may be slow on the device"
status: open
owner: user:edwin
created: 2026-12-10
updated: 2026-12-10
source: ["Edwin, 2026-12-10: \"1. option, template only or all the layers underneath. 2. yes\""]
likelihood: medium
impact: medium
mitigation: ["[[TASK-0016-Probe-Page-Pictures]]"]
related: ["[[FEAT-0002-Two-And-Three-Point]]", "[[TASK-0017-Guides-Stop-At-Template-Lines]]"]
---

# Reading page pictures needs a PNG decoder and may be slow on the device

## Description
To stop guides at template lines, the plugin must read the pixels of a PNG the SDK writes. The plugin has no PNG decoder, so it needs a new dependency or its own decoder. The probe ([[TASK-0016-Probe-Page-Pictures]]) first used `upng-js` 2.1.0 (MIT), which took 26 s on the device. The plugin now depends on `pako` 1.0.11 directly (licence MIT and Zlib) and does its own PNG row unfilter ([[TASK-0017-Guides-Stop-At-Template-Lines]]); `upng-js` is removed. A full page is 1920 × 2560 pixels; decoding it in JavaScript on the Supernote may take seconds. The plugin may also be unable to read a file from disk at all without a native module.

## What the device showed (2026-12-10)
Reading the file works (`fetch('file://…')`, under 0.4 s for the template). Decoding with `upng-js` takes about 26 s for a full 1920 × 2560 page, so it cannot run on every draw. The plan is to decode each template once and keep a small ink map, keyed by the template's md5 ([[TASK-0016-Probe-Page-Pictures]]).

## Mitigation
- Measure reading and decoding on the device before building ([[TASK-0016-Probe-Page-Pictures]]).
- If a full page is too slow, decode at a smaller scale, or only the rows and columns the search needs.
- If the plugin cannot read the file, fall back to hand-drawn frames and say so in [[FEAT-0002-Two-And-Three-Point]].

## Triggers
- The probe cannot read the PNG bytes, or decoding a page takes more than about 2 seconds.
