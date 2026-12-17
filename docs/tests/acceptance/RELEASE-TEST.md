---
type: "[[reference]]"
title: "Section order — the sections Perspective Guides releases are tested in"
status: active
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
gallery: ""
length_limits: {error: false}
---

# Section order

Perspective Guides is tested on one platform, the Supernote: an A5X2 ("Manta") with the plugin installed. Its ledger is `docs/releases/ledgers/WORKING-supernote.json`. What a release test does with this file is stated once in `tools/instructions/TESTING.md`, "The release test".

There is no `gallery:` command. The screens can only be captured on the tablet, so no command on the computer can regenerate the pictures.

The section names its checks by id under `checks:`, not by `area:`. Naming the areas "Drawing guides" and "Guides screen" would also pull in the other device checks of those areas, which this tablet session does not test.

The length check reports warnings, not errors (`length_limits: {error: false}`). The checks under "Unplaced" are the other device checks: they are not part of this run, and their Expect lines were written long, before the length check existed. Shortening them is for when they are next tested. "Guides on the tablet" has no line over its limit.

### Guides on the tablet

```yaml
checks: ["TST-0003", "TST-0004", "TST-0005"]
state: "Perspective Guides 1.2.0 is installed on the Supernote. No new build is needed."
bench: ["The Supernote with Perspective Guides 1.2.0 installed", "A USB cable to the computer, so the person watching can read the draw times from the tablet's log"]
```
