## Review Report

> Review target: `{{design doc path or summary of scope of changes}}`
> Review scope: `{{files / commit range actually reviewed}}`
> Review date: {{YYYY-MM-DD}}
> Reviewer: reviewer

---

### Summary

{{Summarize the whole review in 1–3 sentences. State whether it passes or needs fixes}}

---

### Build / Verification Results

<!-- Replace the stages below with the project's declared verification commands when it has them (a docs-only project might list a manifest validator and consistency greps). Keep a stage whenever it applies, even if it failed or could not be run. -->

| Stage              | Result                                          | Notes                       |
| :----------------- | :---------------------------------------------- | :-------------------------- |
| Build / type check | {{✅ Pass / ❌ Fail / ⏭ Not run}}               | {{error message or omit}}   |
| Lint               | {{✅ Pass / ❌ Fail / ⏭ Not run}}               |                             |
| Unit tests         | {{✅ Pass / ❌ Fail / ⏭ Not run}}               |                             |
| Format             | {{✅ Pass / ⏭ Skipped}}                         |                             |
| Manual scenarios   | {{✅ Confirmed / ⚠️ Could not verify / ⏭ N/A}}  |                             |

---

### Issue List

#### 🔴 Critical

<!-- Build failure, type error, test failure, security vulnerability, implementation that contradicts the approved design's behavior or breaks a data contract -->
<!-- Merely unfinished or unrequested work is Warning, not Critical -->
<!-- If none: "None" -->
<!-- Critical and Warning items share one continuous ID sequence (R1, R2, ...): Critical first, then Warning continues the numbering. Notes and Pass get no ID -->

- **R1** **[`{{file name}}:{{line}}`]** {{problem description}}
  - Cause: {{cause}}
  - Recommended fix: {{fix direction}}
  - User decision: {{none / what the user must choose and why — e.g. a trade-off, scope or design change}}

#### 🟡 Warning

<!-- Code-quality issues, naming inconsistency, unnecessary changes, incomplete features -->
<!-- Simplicity violations / Precise Changes violations also go here -->
<!-- If none: "None" -->

- **R{{n}}** **[`{{file name}}:{{line}}`]** {{problem description}}
  - Category: {{Simplicity / Precise Changes / other quality}}
  - Recommended fix: {{fix direction}}
  - User decision: {{none / what the user must choose and why — e.g. a trade-off, scope or design change}}

#### 🟢 Pass

<!-- Items implemented as designed -->

- {{description of passing item}}

#### 📝 Note (findings outside this review's scope)

<!-- Not fixed in this scope. Record only future improvement ideas or potential issues -->
<!-- Section may be omitted if none -->

- **[`{{file name}}`]** {{finding}} — not fixed in this scope. Recommend tracking as a separate issue.

---

### Recurrence Guards (proposals)

<!-- Up to 3, only for Critical/Warning issues likely to recur (not one-off typos) -->
<!-- Prefer deterministic guards (lint rule / test / hook); a CLAUDE.md line only when none can catch it -->
<!-- Proposals only — not applied by the reviewer. If none: "None" -->

<!-- Number guards G1, G2, G3 in order; each `from:` names an existing R# -->

- **G{{n}}** **[{{lint rule / test / hook / CLAUDE.md line}}]** {{what it catches}} — {{where it goes}} (from: {{R#}})

---

### Conclusion

{{If no issues}}:

`✅ All checks passed — ready to proceed to the next stage`

{{If fixes are needed}}:

`⚠️ {{N}} fixes needed — re-delegation to mak:coder recommended`

Items requiring fixes:

1. {{R#}} — {{summary}}
2. {{R#}} — {{summary}}

---

### For the main thread

Relay this report to the user in three parts — drop none. If there is no R# or G#, relay the ✅ conclusion only:

1. **Findings** — each R# in two labeled parts: the reviewer's verdict (grade, finding, recommendation), then your disposition — accept / reject / defer with the reason, plus the action taken or planned. For an item whose User decision is not "none", the disposition is "defer to the user" and its fix waits for that choice. Restating the verdict is not a disposition; never change a reviewer grade silently
2. **User decisions** — every item whose User decision is not "none", left for the user to decide
3. **Recurrence guards** — every G# as its own item, asking whether to apply it

Review rounds are capped at 2 per stage (this review plus one re-review of the fixes). If a Critical remains after round 2, stop and report it to the user instead of starting another round.
