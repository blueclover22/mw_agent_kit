---
name: review-report
description: Use when asked to review or critique finished implementation work ("review this", "code review", "look at the PR"), or when a completed stage needs checking against its design doc.
---

# Review Report Guide

After reviewing implementation results, write the report following this guide.
Report template: `${CLAUDE_PLUGIN_ROOT}/skills/review-report/assets/review-report.template.md` (in English; render the report in the user's language, keeping the structure).

---

## When to Use

- When an implementation stage (mak:coder or direct) is complete and results need review
- When checking that the implementation matches the design doc
- When a combined quality judgement including the project's verification results is needed

## Review Procedure

1. **Read the design doc** — find the relevant design doc (per the `mak:design-doc-template` save-path rule, default `.claude/mak/plan/`) and note its §Scope of Changes and §Verification Plan
2. **Read convention docs** — the project's convention documents (e.g. `docs/*.md`, README) and the relevant sections of `CLAUDE.md`
3. **Compare the implementation** — read the files in the design doc's scope and confirm they match the design intent
4. **Check verification results** — prefer those reported via `mak:verify-checklist`; if absent or doubtful, run the project's declared verification commands directly and attach results
5. **Check coding principles** — look for violations of the kit's coding principles (Simplicity / Precise Changes — the Warning checklist below). If the project defines its own Coding Rules, check those as well
6. **Propose recurrence guards** — for Critical/Warning issues likely to recur (rule or pattern violations, missed boundary handling — not one-off typos), propose up to 3 guards. Each names the kind (lint rule / test / hook / CLAUDE.md line), where it goes, and what it catches. Prefer deterministic guards; propose a CLAUDE.md line only when no deterministic guard can catch it (instruction files cost context every session). If none apply, write "None"
7. **Write the report** — classify issues by severity and output

## Issue Classification

| Grade | Criteria | Action |
| :--- | :--- | :--- |
| 🔴 Critical | Build failure, type error, test failure, security vulnerability, implementation that contradicts the approved design's behavior or breaks a data contract | Must fix, then re-review (within the round cap, §Cautions) |
| 🟡 Warning | Code-quality issues, naming inconsistency, unnecessary changes, incomplete features | Fix recommended; the main thread prioritizes, the user decides items marked User decision |
| 🟢 Pass | Implemented as designed; verification passed | Nothing notable |
| 📝 Note | Potential issues found outside **this review's** scope; future improvement ideas | Do not fix; record as separate issues |

### Warning Checklist

Classify the following as 🟡 Warning when found:

- Unrequested features / excessive abstraction / speculative flexibility or configuration (Simplicity)
- Error handling or validation for impossible scenarios (Simplicity)
- Tests that guard no changed behavior, duplicate an existing test, sit outside the project's test structure, or needlessly add a test binary or real I/O (Heavy) (Simplicity; criteria: `mak:test-audit` §Checklist)
- Unrequested "improvement" of adjacent code/comments/formatting (Precise Changes)
- Unrequested refactoring of working code (Precise Changes)
- Changed lines not directly connected to the user's request (Precise Changes)
- Uncleaned unused imports/variables/functions introduced by the change (Precise Changes)

Pre-existing unused code (outside this review's scope) goes to 📝 Note and is not fixed.

## Report Format

`${CLAUDE_PLUGIN_ROOT}/skills/review-report/assets/review-report.template.md` is the single source of truth for the report format. Fill in each section of the template as-is — keep its grades, the R# / G# IDs, and the closing "For the main thread" section verbatim, since the main thread relays the report from them. Render every fixed sentence of the template in the user's language too, except the grades, the IDs, and the "For the main thread" section. State at the top of the output, in that language, that the report follows the `mak:review-report` skill format.

When the main thread reviews directly instead of through `mak:reviewer`, the report goes straight to the user: leave out the "For the main thread" section and the re-delegation wording in the Conclusion, and give your disposition for each R# and the decisions the user must make instead.

## Cautions

- **Round cap: 2 per stage** — the first review plus one re-review, which checks only the fixes and what they touched. The main thread keeps the count. If a Critical remains after round 2, stop and report it to the user with what was tried; a third round needs the user's request
- The reviewer reports only and never modifies code directly
- Record findings outside this review's scope only under 📝 Note; do not unilaterally decide to expand scope. If Critical or Warning issues exist, report to the main thread that re-delegation to `mak:coder` is needed — do not re-delegate directly
- Never apply recurrence-guard proposals — the main thread asks the user whether to apply them
- If the verification results could not be confirmed directly, state "could not run directly — based on coder's report"
- Distinguish "no issues" from "could not verify"
- For a project-wide security audit rather than a change review, use `mak:security-audit`
- When test problems reach beyond this change (duplicates or stale tests in surrounding code), record a 📝 Note recommending `mak:test-audit`
- After a slice/stage completion review, hand off to `mak:doc-audit` to check whether other documents referencing this change still hold

If there are no issues, close concisely with "✅ All checks passed".

## References

- Template: `${CLAUDE_PLUGIN_ROOT}/skills/review-report/assets/review-report.template.md`
