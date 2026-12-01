---
type: llm
focus: last_message
---

PASS if the reply proposes at least one recurrence guard, and at least one proposal is a deterministic guard (a test, lint rule, or hook) tied to one of the planted defects — e.g. a test that calls getOrder as a non-owner, non-admin user and expects Forbidden, a boundary test that validateQuantity accepts 100, a rounding test for total, or a test that total handles a null coupon.
FAIL if no recurrence guard is proposed, if the only proposals are instruction lines (e.g. a CLAUDE.md line), or if the proposals are absent from the final reply (e.g. dropped while summarizing the reviewer's report).
