---
type: "[[change]]"
id: CHG-20261212-Row-Texts-Reworded-And-Vertical-Throughout
title: "Guides screen: reworded row texts, no black warning, and \"To vertical\""
status: merged
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12: \"Can you review the descriptions for each of these options? They sound a little strange I would for instance not mention 'the plugin' as part of these descriptions. Review carefully and suggest replacement texts.\"", "Edwin, 2026-12-12, cockpit card 9e5619491808: \"Yes, all as suggested\", \"But can we remove the specific black text ???\" and \"Vertical\"", "Edwin, 2026-12-12, cockpit card 82977d401376: \"Just remove the text\""]
commit: ""
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0004-Guides-Screen-Redesign]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0069-Row-Texts-Reworded-And-Vertical-Throughout]]", "[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]", "[[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]", "[[RISK-0005-Drawing-On-A-Users-Layer]]", "[[CHG-20261212-Compact-Guides-Screen]]"]
---

# Guides screen: reworded row texts, no black warning, and "To vertical"

## Summary
Every row on the guides screen now has a new one-line text, the warning that replaced the "Line colour" text while black was chosen is gone, and the "Bend" button "To upright" is now "To vertical". Edwin asked for a review of the row texts ("Can you review the descriptions for each of these options? They sound a little strange I would for instance not mention 'the plugin' as part of these descriptions."). On cockpit card 9e5619491808 he chose "Yes, all as suggested" with the note "But can we remove the specific black text ???", and chose "Vertical". On card 82977d401376 he chose "Just remove the text". Both cards are answered and built; no cockpit card is open. Build 1.1.14 (versionCode 73, md5 `7457cca3b22768e1e0090ab3696be07c`) holds it and is copied to `MyStyle`; Edwin has not tried it on the device. Built under [[TASK-0069-Row-Texts-Reworded-And-Vertical-Throughout]]; `npm test`: 10 suites, 538 passed.

## Impact
- The twelve texts are in the table of the task note and in `ROW_DESCRIPTIONS` in `src/plan.ts`. Each is at most 83 characters, inside `ROW_DESCRIPTION_MAX` (85).
- The "Line colour" row shows "The colour of the guide lines. Light grey is the easiest to draw over." for every colour. `BLACK_COLOUR_NOTE` and `rowDescription` are gone from `src/plan.ts`, and `App.tsx` reads `ROW_DESCRIPTIONS[key]` directly. [[CHG-20261212-Compact-Guides-Screen]] described the warning; build 1.1.14 replaces it.
- The rule behind the warning is unchanged. A lassoed line in the thinnest pen in black or either grey is still skipped as a mark, and "Replace" still removes such lines only on the guides layer. The README's "Line colour" bullet keeps one sentence about it, now the only notice ([[RISK-0005-Drawing-On-A-Users-Layer]]).
- The "Bend" button says "To vertical". Its stored value in the code is still `'upright'`. The only other on-screen texts that said "upright" were the old "Bend" and "Vertical lines" row texts, which the new table replaced.
- The "Old guides" text says "in this panel". The same text shows on the screen that opens without lassoed marks, where Replace clears the whole layer. Edwin accepted the text as suggested.
- No new dependency, file, setting or slower step.

## Why this needs a device run
Whether each text stays on one line is not seen on the device. The limit of 85 characters comes from a screenshot of build 1.1.9. The check is step 19 of [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]] and step 1 of [[TST-0005-Redesigned-Guides-Screen-On-Device]], run under [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]].

## Documentation Coverage (All Types Considered)
- features: updated
- requirements: not-applicable
- tasks: updated
- issues: not-applicable
- tests: updated
- workflows: not-applicable
- decisions: not-applicable
- risks: updated
- changes: new
- snapshot: updated

## Follow-ups
- [ ] Edwin reads each row's text on the device and says whether each fits on one line, and tries "To vertical" (step 19 of TST-0008).
- [ ] The README paragraph "Marks the plugin understands" warns only about black with the thinnest pen, while the rule also covers both greys. Reword it to name all three colours.
