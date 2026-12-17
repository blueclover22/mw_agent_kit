---
name: test-audit
description: Use when asked to review, audit, or clean up existing test code (duplicate, low-value, misplaced, stale, or heavy tests). For reviewing one change set, use mak:review-report.
---

# Test Audit Guide

Audits **existing test code** for tests that add cost without guarding behavior, and proposes how to clean them up. Other mak stages only look at one change set — nothing checks the tests that have accumulated.

Report only, in the user's language — **never edit tests or code, and never run tests** (static review; keeps memory use minimal). Fixes start only after the user picks items (§Handoff).

This §Checklist is the home of the kit's detailed test criteria; other skills point here.

---

## When to Use

- The user asks to review, audit, or clean up existing tests
- `mak:review-report` recorded a 📝 Note recommending it

**Never run automatically on every slice** — run on explicit request only.

Route elsewhere: tests of one change set → `mak:review-report`; running build/lint/tests → `mak:verify-checklist`.

## Audit Surface

Audit only what exists; silently skip what doesn't.

| Surface | Where |
| :--- | :--- |
| Test code | the project's test directories and test files |
| Runner config | test-runner and build config (`jest.config.*`, `vitest.config.*`, `Cargo.toml` `[[test]]`, `pytest.ini`, …) |
| Test conventions | `docs/06.build-ops.md` §5 when present, else `CLAUDE.md` / README |
| Coverage | an existing coverage report, read only — never generate one |

If no test-convention document exists, infer the structure from the existing tests and state that in the report. This Test conventions rule is the kit's source for "the project's test structure" — other skills point here.

## Scope Rule

Fixed entry points — never scan everything, unless the user explicitly asks for a full audit.

1. Collect entry points — the modules, files, or symbols the user names, or those changed in the current cycle. If there are none, ask the user which modules to audit, or whether to run a full audit
2. Trace — find the tests that import or exercise each entry point
3. Audit only those tests + the tests they duplicate, reading the §Audit Surface config, convention, and coverage files as needed — read nothing else

## Checklist

| # | Item | Finding when |
| :- | :--- | :--- |
| 1 | **Duplicate** | Two tests assert the same behavior through the same path — cite both locations |
| 2 | **Low value** | Asserts implementation details, trivial getters/setters, framework or language behavior, or an unreviewed blanket snapshot |
| 3 | **Misplaced** | Location, layer, or naming departs from the project's test structure (e.g. an integration test among unit tests) |
| 4 | **Stale** | Skipped/ignored with no reason or issue link, or targets code that no longer exists |
| 5 | **Flaky signals** | Depends on sleep/time, execution order, shared state, or live network |
| 6 | **Heavy** | Needlessly expensive to build, link, or run — real I/O where a unit test suffices, a new test binary where an existing one could hold the test (each binary links the code under test and its deps again, e.g. Rust `tests/*.rs`, Go one per package) |
| 7 | **Gap** | A changed or critical behavior no test guards, e.g. a cross-module path guarded only by mocked unit tests with no integration test — propose a test only here, with its location in the existing structure |

## Report

Reuse `mak:review-report`'s grades: 🔴 Critical / 🟡 Warning / 🟢 Pass / 📝 Note — no new grades. Most findings are 🟡; a stale test hiding a real failure or a gap on a critical path may be 🔴. State the entry points and the audit surface at the top. Distinguish "no issues found" from "could not verify".

| Grade | Item | Location | Evidence | Proposal |
| :--- | :--- | :--- | :--- | :--- |

Proposal is one of keep / merge / delete / move / add. A **merge or delete needs evidence** — for a duplicate or low-value test, the location of the test that still guards the same behavior; for a stale test whose target is gone, proof the target no longer exists (the failed lookup). Without evidence, mark the row "Suspected" and propose keep.

If clean: `✅ No test issues found`

## Handoff

- Ask the user which proposals to apply — never apply them yourself
- Selected cleanup follows the task-grade rules: Trivial/Small directly (or `mak:coder` on request), Standard or above → `mak:dev-kickoff`
- After cleanup, `mak:verify-checklist` confirms the remaining tests still pass
