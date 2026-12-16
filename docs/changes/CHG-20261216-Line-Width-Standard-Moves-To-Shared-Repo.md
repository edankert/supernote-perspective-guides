---
type: "[[change]]"
id: CHG-20261216-Line-Width-Standard-Moves-To-Shared-Repo
title: "The line-width standard moves to the shared repo supernote-plugins-common"
status: merged
owner: user:edwin
created: 2026-12-16
updated: 2026-12-16
source: ["Edwin, 2026-12-16, cockpit card 5d3e9fb4be70 (recorded on FEAT-0007's Decision record)"]
commit: ""
pr: ""
impacts: ["docs/decisions/ADR-0001-Line-Widths-Shared-By-The-Drawing-Plugins.md"]
platforms: []
issues: []
features: ["[[FEAT-0010-Line-Width]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[ADR-0001-Line-Widths-Shared-By-The-Drawing-Plugins]]", "[[TASK-0079-Line-Width-Lists-Every-Pen-Size]]"]
---

# The line-width standard moves to the shared repo supernote-plugins-common

## Summary
An agent looking for the line-width standard now finds it in supernote-plugins-common ADR-0001, not in this repo. This repo's ADR-0001 keeps Perspective Guides' own rules (the Thick horizon, untagged old guides), the Decision record and the pen measurements, and links to the shared repo. Edwin chose the shared repo on cockpit card 5d3e9fb4be70, which replaces the earlier rule of a full copy in every plugin repo.

## Impact

- No screen changed: only notes moved; the plugin's code and its sizes are unchanged.

## Documentation Coverage (All Types Considered)
- features: updated
- requirements: not-applicable
- tasks: updated
- issues: not-applicable
- tests: not-applicable
- workflows: not-applicable
- decisions: updated
- risks: not-applicable
- changes: new
- snapshot: not-applicable

## Follow-ups
- [ ] When FEAT-0010 is built, check the sizes in `src/plan.ts` against supernote-plugins-common ADR-0001 rather than a local copy.
