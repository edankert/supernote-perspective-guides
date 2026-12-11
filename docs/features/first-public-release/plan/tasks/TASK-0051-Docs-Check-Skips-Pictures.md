---
type: "[[task]]"
id: TASK-0051
title: "The docs check no longer crashes when a picture under docs/ has changed"
status: done
phase:
owner: user:edwin
created: 2026-12-11
updated: 2026-12-11
source: ["Found 2026-12-11 while replacing docs/images/guides-screen.png after the 1.1.0 release."]
parent: "[[FEAT-0005-First-Public-Release]]"
effort: "XS"
due: ""
depends: []
blocks: []
related: ["[[REL-0002-v1.1.0]]"]
tests: []
verification_waiver: "A one-line guard in the project-os validator; checked by running validate-docs with a changed PNG under docs/."
waiver_expires: 2027-03-11
---

# The docs check no longer crashes when a picture under docs/ has changed

After 1.1.0 was released, `bash tools/scripts/validate-docs.sh` stopped with "internal error: 'utf-8' codec can't decode byte 0x89". The check for edited released tickets (`validate_frozen_edits` in `tools/scripts/validate-docs.py`) reads every changed file under `docs/` as text, including the new screenshot `docs/images/guides-screen.png`. Tickets are Markdown notes, so the check now skips any file that is not `.md`.

## Definition of Done
- [x] `validate_frozen_edits` skips files that do not end in `.md`.
- [x] `validate-docs.sh` passes with the changed screenshot in the working tree.

## Notes
`tools/` comes from the project-os template, so the same fix belongs upstream; a later template sync without it would bring the crash back.

Checked 2026-12-11: with the new `docs/images/guides-screen.png` uncommitted, `validate-docs.sh` ran through instead of stopping with the decode error.
