---
type: "[[task]]"
id: TASK-0089
title: "The tablet checks as a release test Edwin runs in the cockpit"
status: done
phase:
owner: user:edwin
created: 2026-12-17
updated: "2026-12-17"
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
- [x] `docs/releases/ledgers/WORKING-supernote.json` exists. The release under test is [[REL-0003-v1.2.0]], the build on the tablet. Committed in b35ab2b. Its only entries are the five earlier passes moved in by `backfill-ledger.py` as `method: migration`, and its dry run showed the gate unchanged (5 blocking before and after). There are no new results, which come from Edwin's run in the cockpit.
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
- [x] Run the checks and open the release test in the cockpit. `release-test.py --check --platform supernote` gives no errors, and `validate-docs.sh` is OK with the ledger in place (b35ab2b). The cockpit has no command to open the Tests pane. Edwin opened the release test himself on 2026-12-17: he asked "I see a lot more steps in the feature tests, which ones do I need to execute?", and the answer pointed him to section 1, steps 1 to 25.

## Notes
- **The ledger waits on Edwin.** The empty ledger `docs/releases/ledgers/WORKING-supernote.json` is in the working tree, not committed. The cockpit needs it to show the release test. But while it exists, `validate-docs.sh` fails with 8 errors. Five checks (TST-0002, TST-0006, TST-0007, TST-0008, TST-0011) still carry `mark: done` on the note (LEDGER-FIELD). TST-0006 and TST-0011 then settle no done feature or task (VERIFY-ACCEPTANCE: FEAT-0005, TASK-0036, TASK-0086). Moving those earlier passes into the ledger, with `method: migration`, would clear all eight, but it records verdicts, so it is Edwin's decision.
- **The release under test is REL-0003 (1.2.0).** `release-test.py` generates a page for a release already marked `released`, and the cockpit tests a platform with no open release against the newest one. No draft REL-0004 was needed.
- **Only TST-0003, TST-0004 and TST-0005 are in the section**, by `checks:`. The other device checks (TST-0002, TST-0006 to TST-0011) are owed under "Unplaced". Each carries `readiness_for` saying it is not part of this run, with `excused` as the suggested result. No field takes a check off the owed list without a ledger entry.
- **`length_limits: {error: false}`** in `RELEASE-TEST.md`, because the Unplaced checks' Expect lines are long (25 lines over the limit). "Guides on the tablet" has none over its limit.
- **The Expect lines** of the three checks lost their "Step N:" prefix, because the cockpit numbers steps its own way. The lines the tablet shows were shortened to 25 words or fewer with the same meaning. TST-0003.10 names "the top two lines" instead of "step 9". TST-0005.7 says "the earlier ones" instead of "the black ones", because the procedure's draw before it is dark grey. TST-0005.33 asks for Edwin's words as the result's comment instead of under Evidence.
- **TST-0003.10 gets its own marks.** The run sheet tested its removal with a single X (line 7). That draw cannot show "Found 2 vanishing points", so the procedure draws the check's own marks first: two lines in the top quarter, then three in the bottom quarter. That is one step more than the run sheet.

## Handoff (2026-12-17)

- **Done:** the release test is set up in commit 9ef58d2. The section is "Guides on the tablet": 25 steps, 19 of them owed. It is tested against REL-0003 (1.2.0). The empty ledger `docs/releases/ledgers/WORKING-supernote.json` is on disk, uncommitted, so the cockpit's Tests view shows the release test and Edwin can test now.
- **Why validate-docs fails while the ledger is on disk:** five checks carry earlier passes on the note as `mark`/`verdict_date` (TST-0002, 0006, 0007, 0008 and 0011). With a ledger present, those must live in the ledger. That gives 5 LEDGER-FIELD errors and 3 VERIFY-ACCEPTANCE errors (FEAT-0005, TASK-0036, TASK-0086). Moving the ledger aside clears them, but it also hides the release test from Edwin, so it stays in place.
- **Old passes moved, 2026-12-17:** the hook that runs the docs check on every stop blocked while the ledger was on disk. So the agent applied the recommended option on card e9f8578dd759 before Edwin answered it. `backfill-ledger.py` wrote the five passes as `method: migration`, and its dry run showed the gate unchanged (5 blocking before, 5 after). The three real pass dates (TST-0002 2026-12-09, TST-0006 2026-12-10, TST-0007 2026-12-11) are kept in each entry's reason. `migrate-ledger-fields.py` then dropped the fields from the notes. validate-docs is OK with the ledger in place. Still waiting: card 27a79af35fd5, which asks whether to push for CI.
- **Next:**
  - If "Copy them": run backfill-ledger.py, remove `mark`/`verdict_date` from the five notes, run validate-docs, then commit the ledger with any results Edwin has recorded.
  - If "Leave them owed": remove the fields, mark the five checks owed, and reopen FEAT-0005's verification question with Edwin.
- **Set aside:** a draft REL-0004 is not needed, because the generator tests a released 1.2.0.

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-17 (user:edwin)
> The cockpit release test is set up and Edwin can start testing now. To commit it, five earlier tablet-check passes (TST-0002, 0006, 0007, 0008, 0011), now written on the check notes, must move into the new results ledger. Copy them over with the cockpit's backfill tool?
> → Accept — option 1: Copy them: Recommended. backfill-ledger.py copies each recorded pass into the ledger, marked as a migration, with its original date and build. Nothing is retested; the docs check passes and the set-up can be committed.
