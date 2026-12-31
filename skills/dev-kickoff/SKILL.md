---
name: dev-kickoff
description: Use before writing code for a feature/component addition, even one that sounds small or is already clearly specified, and for cross-file behavior changes, refactors, migrations, or changes to data models, dependencies, security, or deployment, and when task size is unclear. Skip Trivial/Small work (typos, formatting, one-line or single-file fixes). If direction is vague, use mak:brainstorming first.
---

# Development Kickoff — Turning Requirements into an Approvable Design

This skill owns conversational orchestration. Before implementation starts, the main thread narrows requirements, requests non-interactive architecture consultation from `mak:planner` when needed, and converges user decisions into an approved design. It is not the repeated author of the final design doc.

Conduct the conversation and all user-facing output in the user's language (or the project's documented language policy).

## Sizing criteria (entry judgement)

Judge by impact: single-file/few-lines with no change to public interfaces, data shapes, or dependencies → Trivial / Small (do not enter); 2+ files/modules, or changes to interfaces, data models, dependencies, security, or migration → Standard or above (enter).

### Route to a different skill when

- Direction itself is vague and idea divergence is needed first → `mak:brainstorming`
- Establishing/updating the project-wide **phase structure** or mid/long-term roadmap → `mak:roadmap-planning`
- Writing a feature/module **design doc** to spec → `mak:design-doc-template`
- The task itself is undecided and must be derived from the documents → `mak:dev-resume`

## Approval gate

Write nothing — no file creation, modification, or deletion — until the user approves the design (§6). Scope and approach are the user's decision, and anything written earlier may be thrown away. Between approval and implementation the only write is the design doc itself (§7) and edits to it. Reading files, read-only commands, and search are fine throughout. If sizing comes out clearly Trivial / Small, leave this skill for the lightweight flow.

## Procedure

### 1. Explore project context

Before asking questions, read the project rules (`CLAUDE.md` / `AGENTS.md` / `GEMINI.md`), README, `docs/` and existing design docs, recent commits, and the code patterns the request touches.

### 2. Clarifying questions

- Ask only questions whose answers would materially change scope, approach, or success criteria
- Batch them in one message; use the AskUserQuestion tool when choices are enumerable (up to 4 questions per call)
- Decide routine details yourself and list them as assumptions
- Split into a later round only when an answer changes which questions come next
- If the request spans independent subsystems, confirm the decomposition first

### 3. Decide on planner consultation

Decide by task grade whether to call `mak:planner`.

- **Trivial / Small**: stop this skill and switch to the lightweight flow (direct, or `mak:coder` on the user's explicit request). Do not call planner.
- **Standard**: request a planner Architecture Brief when the existing structure is complex or options genuinely diverge.
- **Risky / multi-module / migration**: request a planner Architecture Brief as a rule.

When calling planner, pass along the requirements confirmed so far, constraints, relevant doc/code paths, and candidate user questions. Planner cannot talk to the user, so the main thread discusses the "decisions needed" items from planner's report with the user and confirms them.

### 4. Propose approaches

- Always present 2–3 options. Never just one
- Include at least one simpler alternative. If the user's initial idea seems excessive, push back explicitly and recommend the simpler option
- Lead with the recommendation and explain why
- Include concrete trade-offs (complexity, simplicity, performance, maintainability, reversibility)
- If hard constraints leave only one real option, state the constraint and proceed with a single option. Do not fabricate alternatives

### 5. Convert to verifiable goals

Before moving to design, convert the request into measurable success criteria.

**Conversion examples**:

| Vague request | Verifiable goal |
| :--- | :--- |
| "Add validation" | Tests for invalid inputs pass — add only the cases existing tests do not cover |
| "Fix the bug" | A test reproducing the bug fails before the fix and passes after — in the existing test file for that module |
| "Refactor X" | Identical tests pass before and after |
| "Make the slow screen fast" | Specify measurement point, method, and target (e.g. initial render < 200ms) |

Tests follow the Simplicity principle: when existing tests already cover the behavior, running them is the verification; add a test only for changed behavior they miss, placed per the project's existing test structure (source: `mak:test-audit` §Audit Surface; criteria: `mak:test-audit` §Checklist). Pick the layer that fits the behavior — behavior crossing module boundaries belongs in the integration layer. If the needed layer, shared harness/fixture, or a new test binary does not exist yet, do not create it ad hoc — list it under the design doc's Decisions Needed for the user.

**Multi-step plan**: if the work has 2+ steps, produce:

```
1. <Step>  → verify: <check>
2. <Step>  → verify: <check>
3. <Step>  → verify: <check>
```

This table goes into the design doc as §5.0, inside its §5 verification plan (see `mak:design-doc-template`).

Clear success criteria enable independent iteration. Narrow vague criteria like "just make it work" before proceeding.

### 6. Present the design

- Present all sections in one message: architecture, component boundaries, data flow, error handling, test strategy — each at a length matching its complexity
- Request one approval. Revise on feedback

### 7. Documentation handoff

Runs only after §6 design approval. Save it with meta `Status: approved`. This step's core responsibility is pinning the approved design as a document **once**, written directly by the main thread per the `mak:design-doc-template` spec (sections, save location, file naming).

`mak:dev-kickoff` never loops draft-then-rewrite on the same document — write it once here; later steps only revise it (§8 self-review fixes, §9 user change requests).

**Do not commit the design doc on its own** — it goes in with the first stage it describes (§10, Commit).

### 8. Self-review

After writing the design doc in §7, run the `mak:design-doc-template` §Quality Checklist on it. Open items that need a user decision are confirmed in the main thread; only genuinely technical uncertainty goes to §7 Assumptions. Remove anything that fails Simplicity or Precise Changes.

Fix immediately. No re-review needed.

If self-review produced substantive changes beyond typos, mention them briefly when handing the document to the user.

### 9. Report and proceed

> "The design doc is saved at `<path>`. Moving to implementation — tell me if anything should change."

State the saved path and move to §10 without waiting for a second approval. The user may still request changes — apply them and re-run the self-review. If self-review or a requested change alters an already-approved decision (not wording), present that change and get approval before §10.

### 10. Handoff to next stage

Only after §6 approval; the doc written once in §7 is never rewritten.

| # | Stage | If the agent is in the available agent list | Otherwise |
| :- | :--- | :--- | :--- |
| 1 | Implement | `mak:coder` with the design doc path — a large design with independent steps goes step by step, each in a fresh context | Implement directly (the design doc is the SSOT for scope) |
| 2 | Verify each step | `mak:coder` runs `mak:verify-checklist` itself; confirm its reported results | Verify each step against its §5.0 criterion (`mak:verify-checklist` when commands are declared) and update its Status cell (per the `mak:design-doc-template` §5.0 status-column rule) |
| 3 | Review on major-stage completion | `mak:reviewer` with the review scope and design doc path | Apply the `mak:review-report` checklist directly |
| 4 | Doc sync when needed | `mak:doc-editor` with the documents to sync | Update documents directly |
| 5 | Commit each stage that passed | The main thread runs `mak:commit` (its §When to commit decides whether to commit or ask) | Same |
| 6 | **Report to the user after every delegation** | Subagent reports are not visible to the user — summarize what they need to judge, not the raw report (cite its path if saved). After `mak:coder`: changed files, verification results (✅ / ❌ / ⏭ not run) with their source (subagent report / main re-run), out-of-scope findings, deviations / assumptions / unverified items, any failure or escalation. After `mak:reviewer`: each 🔴 / 🟡 R# as reviewer verdict → your disposition (accept / reject / defer + reason) → action, kept separate (per the report's "For the main thread" section); items marked User decision go to the user undecided; verification results with their source; every G# recurrence-guard proposal (ask whether to apply it) | — |

The design doc is the source of truth. All subsequent agents (or direct work) operate against it.

Give every delegation all the context it needs; a subagent cannot see this conversation. When a `mak:coder` delegation limits which files to modify, state that the design doc's §5.0 `Status` cells are included. In a parallel run, tell each delegation to leave the §5.0 `Status` column alone — the main thread owns it there.
