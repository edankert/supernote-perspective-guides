---
type: "[[task]]"
id: TASK-0089
title: "The tablet checks as a release test Edwin runs in the cockpit"
status: doing
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Can you update the feature tests, so I can do them directly in the cockpit?\""]
parent: "[[FEAT-0011-Automated-Device-Checks]]"
effort: "S"
due: ""
depends: ["[[TASK-0086-Run-Sheet-Keeps-Only-The-Steps-That-Need-Edwin]]"]
blocks: []
related: ["[[RUN-SHEET-2026-12-17-Tablet-Steps-On-1.2.0]]", "[[TST-0003-Guides-From-Marks-On-Device]]", "[[TST-0004-Curved-Guides-On-Device]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]", "[[REL-0003-v1.2.0]]"]
tests: []
---

# The tablet checks as a release test Edwin runs in the cockpit

Edwin opens the cockpit's Tests pane and sees the tablet steps of TST-0003, TST-0004 and TST-0005 as a release test page, one step at a time. He records each result there, and it goes to the ledger, so TASK-0012, TASK-0024 and TASK-0031 can close from it. Today those steps are a Markdown run sheet whose results are typed into each check's Evidence table by hand.

> [!quote] As requested (Edwin, 2026-12-17)
> Can you update the feature tests, so I can do them directly in the cockpit?

## Definition of Done
- [x] `docs/tests/acceptance/RELEASE-TEST.md` lists one section for the Supernote that claims TST-0003, TST-0004 and TST-0005. It says there is no `gallery:` command, because screenshots need the tablet.
- [ ] `docs/releases/ledgers/WORKING-supernote.json` exists with no entries. The release under test is [[REL-0003-v1.2.0]], the build on the tablet. Written, but not committed: see Notes.
- [x] TST-0003, TST-0004 and TST-0005 carry `command:` (their Jest tests) and `hand_steps:` (the steps the tablet must show), so the computer-only steps are not owed by hand. Their Expect lines number one per step and keep their meaning; the lines the tablet shows fit the length check.
- [x] A procedure under `docs/tests/acceptance/release-test/` covers every hand step, in the run sheet's order, with groups, `Start:` lines and tag-only expectation lines.
- [x] [[RUN-SHEET-2026-12-17-Tablet-Steps-On-1.2.0]] says the cockpit release test replaces it, and is kept as history.
- [x] `python3 tools/scripts/release-test.py --check --platform supernote` reports no error, the length check included. The page is generated as Markdown and as JSON. `bash tools/scripts/validate-docs.sh` reports OK without the ledger file; with it, see Notes.
- [x] No result is recorded.

## Steps
- [x] Write the section order file and the empty ledger.
- [x] Add `command:` and `hand_steps:` to the three checks, and shorten the Expect lines the tablet shows.
- [x] Write the procedure with `tools/skills/release-test-procedure/SKILL.md`.
- [x] Mark the run sheet as replaced.
- [ ] Run the checks and open the release test in the cockpit.

## Notes
- **The ledger waits on Edwin.** The empty ledger `docs/releases/ledgers/WORKING-supernote.json` is in the working tree, not committed. The cockpit needs it to show the release test. But while it exists, `validate-docs.sh` fails with 8 errors. Five checks (TST-0002, TST-0006, TST-0007, TST-0008, TST-0011) still carry `mark: done` on the note (LEDGER-FIELD). TST-0006 and TST-0011 then settle no done feature or task (VERIFY-ACCEPTANCE: FEAT-0005, TASK-0036, TASK-0086). Moving those earlier passes into the ledger, with `method: migration`, would clear all eight, but it records verdicts, so it is Edwin's decision.
- **The release under test is REL-0003 (1.2.0).** `release-test.py` generates a page for a release already marked `released`, and the cockpit tests a platform with no open release against the newest one. No draft REL-0004 was needed.
- **Only TST-0003, TST-0004 and TST-0005 are in the section**, by `checks:`. The other device checks (TST-0002, TST-0006 to TST-0011) are owed under "Unplaced". Each carries `readiness_for` saying it is not part of this run, with `excused` as the suggested result. No field takes a check off the owed list without a ledger entry.
- **`length_limits: {error: false}`** in `RELEASE-TEST.md`, because the Unplaced checks' Expect lines are long (25 lines over the limit). "Guides on the tablet" has none over its limit.
- **The Expect lines** of the three checks lost their "Step N:" prefix, because the cockpit numbers steps its own way. The lines the tablet shows were shortened to 25 words or fewer with the same meaning. TST-0003.10 names "the top two lines" instead of "step 9". TST-0005.7 says "the earlier ones" instead of "the black ones", because the procedure's draw before it is dark grey. TST-0005.33 asks for Edwin's words as the result's comment instead of under Evidence.
- **TST-0003.10 gets its own marks.** The run sheet tested its removal with a single X (line 7). That draw cannot show "Found 2 vanishing points", so the procedure draws the check's own marks first: two lines in the top quarter, then three in the bottom quarter. That is one step more than the run sheet.
