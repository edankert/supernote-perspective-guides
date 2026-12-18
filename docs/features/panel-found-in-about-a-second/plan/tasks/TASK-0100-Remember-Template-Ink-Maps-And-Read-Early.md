---
type: "[[task]]"
id: TASK-0100
title: "Remember each template's ink map in a file, and start reading the template when the screen opens"
status: cancelled
phase:
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18, cockpit card 8507d776400e: \"Probe + cache: Plan the probe, and also the safe fallback now: save each template's ink map to a file and start reading when the screen opens.; It depends on where these saved files are going to exist and how many we expect.\"", "Edwin, 2026-12-18, cockpit card 8c18a0df0ab1: \"Finish, into 1.3.0 ... Do TASK-0099 now ... ship it in 1.3.0. Drop TASK-0100\""]
parent: "[[FEAT-0016-Panel-Found-In-About-A-Second]]"
effort: "M"
due: ""
depends: ["[[TASK-0098-Run-The-Native-Decode-On-The-Tablet]]"]
blocks: []
related: ["[[RISK-0008-Panel-Found-From-The-Page-May-Be-Wrong-Or-Slow]]", "[[TASK-0046-Show-Progress-While-Drawing]]"]
tests: ["[[TST-0015-Panel-Found-In-About-A-Second-On-Device]]"]
---

# Remember each template's ink map in a file, and start reading the template when the screen opens

Cancelled on 2026-12-18. The native decode took 573 ms on the tablet, so remembering the ink map in a file would save at most about 0.6 s per plugin start. Edwin dropped this task (cockpit card 8c18a0df0ab1: "Drop TASK-0100 (the ink-map files), which would save at most about 0.6 s."). The design below is kept in case the native module stops loading after a firmware update.

The template is read once per template, ever, instead of after every plugin start. And the read starts while the user is still choosing settings, not when they tap Draw. This is the safe fallback Edwin asked for beside the native decode: it helps whether or not [[TASK-0097-Probe-Native-Template-Decoding]] loads on the tablet.

## Edwin's question: where the files live and how many there are
Edwin made this depend on "where these saved files are going to exist and how many we expect". The proposal, for him to confirm before this is built:
- **Where:** in the plugin's own folder on the tablet, the one `PluginManager.getPluginDirPath()` gives. The plugin already writes the template picture there for a moment today, and deletes it after the read (`readTemplateInkMap` in `src/supernote.ts`). Nothing goes into the user's notes or folders. That removing the plugin also removes this folder is assumed, not checked.
- **What:** one file per template, named by the template's md5 (its checksum, which `getNotePageTemplate` already returns), for example `inkmap-<md5>.bin`. A page of 1920 × 2560 pixels is 480 × 640 cells of 4 × 4 pixels, so the file is 38.4 KB: one bit per cell, the same bitset the native module returns.
- **How many:** one per different template used, not one per page or note: pages that share a template share a file. Edwin's comic pages use a handful of templates, so a few files, well under 1 MB. To be safe the plugin keeps at most 50 files (about 2 MB) and deletes the least recently used one when it writes the 51st.
- **When a file is wrong:** a template with the same md5 is the same picture, so a file never goes stale. A file of the wrong size or unreadable is deleted and the template is read again.

## Definition of Done
- [ ] A read of a template first looks for its file; a hit gives the ink map without `generateNoteTemplatePng` or a decode, and logs "PGTIME panel: ink map from file N ms".
- [ ] A miss reads the template as today (native first, JavaScript as the fallback), then writes the file, and logs "PGTIME panel: ink map saved N ms".
- [ ] At most 50 files are kept; the least recently used is deleted first. A bad file is deleted and the template read again.
- [ ] The guides screen starts the template read as soon as the lasso has been read, when "Panel edges" is not "None" and the page is a note. Draw waits for that read instead of starting its own. A change of "Panel edges" or of the page starts it again; a failed early read leaves Draw to read as today.
- [ ] Computer tests: the bitset round-trips through the file format; the 50-file limit deletes the right file; Draw uses the early read and does not read twice.
- [ ] `npm test` passes and `npm run build:plugin` succeeds.
- [ ] On the tablet ([[TST-0015-Panel-Found-In-About-A-Second-On-Device]]): after a plugin restart, the first draw on a known template logs "ink map from file" and spends no time on "Reading the template".

## Notes
- How a plugin writes and reads a file: `FileUtils` from sn-plugin-lib (already used to delete the picture) and `fetch('file://…')` (already used to read it). Whether `FileUtils` can write binary or only text is to be checked first; base64 text (about 51 KB a file) is the fallback.
- If the native decode passes at well under a second, the file saves less than a second per plugin start. It then matters mostly when the native module does not load.
