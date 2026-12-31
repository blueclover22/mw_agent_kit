---
name: design-doc-template
description: Use when asked to record an approved or sufficiently converged design in the standard design-doc format. Use mak:dev-kickoff first if requirements or approval remain unresolved.
---

# Design Doc Writing Guide

All design docs follow this guide's section structure and writing rules.
Template file: `${CLAUDE_PLUGIN_ROOT}/skills/design-doc-template/assets/design-doc.template.md` (in English; produce the actual document in the user's language — or the project's documented language policy — keeping the structure). Read the whole template before writing.

---

## When to Use

- Recording a new feature, component, or architecture decision
- Planning a change spanning multiple files
- **Single-concern work whose upfront analysis fits one document, even if split across multiple PRs** — handle with a master doc + per-PR sub-docs (see §Multi-PR Work below)
- Recording already-organized options and a recommendation in design-doc form
- Fixing a design confirmed after mak:brainstorming / mak:dev-kickoff into an official document

## Writing Rules

The template carries the section order (§1–§8, keep it), the meta block, and the table shapes. Rules it does not carry:

- **Optional sections** — `Implementation Checklist` (stepwise task list), `Schema / Type Definitions` (data-structure changes)
- **Meta block** — blockquote lines at the top of the file, never YAML frontmatter
- **Never translate the progress markers** — the meta key `Status` and its values, the §5.0 column header `Status`, and its cell values (`⬜ todo` / `▶ in progress` / `✅ done`) stay as written in every language; other skills and agents find progress by them
- **Meta `Status`** — `draft` (needs approval before implementation) / `approved` / `in progress` / `done`
- **Options** — 2+ options are always compared in a table, the recommendation in bold, with at least one simpler alternative
- **Assumptions** — every unconfirmed fact is marked (`**Assumption**` / `**Unreviewed**`) in §7
- **Change types** in §4 — `create` / `modify` / `delete` / `move` / `rename`

### Save location — SSOT for all mak skills/agents

This rule is the **single source of truth** for where design docs live. Other mak skills and agents refer to this rule instead of restating paths.

1. If the project's CLAUDE.md or agent rules specify a design-doc path → use that path
2. Otherwise → `.claude/mak/plan/` (create the directory if it does not exist)

### File naming

- General design: `<topic-slug>.md` (e.g. `auth-flow.md`)
- Roadmap phase: `phase<N>-<topic>.md` (e.g. `phase3-audit-log.md`)
- If a file with the same slug exists, add a `-v2`, `-v3` suffix and reference the previous version's path at the top of the new file

### Multi-PR work — master doc + per-PR sub-docs

Large single-concern work split across PRs (e.g. structural refactor, sequential expansion) is handled inside this skill. **If the upfront analysis fits one document, a design doc suffices even for multi-PR work.**

- **Master doc** — pins decisions, policies, the **PR dependency graph**, and overall consistency only. No per-file/per-line detail.
- **Per-PR sub-doc** — written at each PR's entry. Contains that PR's changed files/lines and verification steps; state at the top that **the master doc wins** on conflict. Do not start implementation (mak:coder delegation) before the sub-doc exists.
- **Naming** — master and sub-docs share an axis. If tied to a roadmap section: master `<roadmap-section>-<slug>.md` / sub-doc `<roadmap-section>-<n>-<slug>.md`; otherwise master `<topic-slug>.md` / sub-doc `<topic-slug>-<n>-<slug>.md`. (Project doc-path conventions take precedence.)

### Verification plan — Step → verify table (§5.0)

Multi-step work uses the template's §5.0 table; single-step work may state a one-line success criterion instead. Success criteria must be verifiable (no vague criteria like "it just works").

**Step status column** — write every row as `⬜ todo` when the doc is created. Advancing a row is the **implementer's** job, not this skill's: whoever implements the step (the `mak:coder` agent, or the main thread implementing directly) moves it **only after its verify criterion actually passes** (`▶ in progress` for the row being worked). In a parallel run the main thread moves it instead, because concurrent edits to one doc collide. This column is the document's progress record: it lets `mak:dev-resume` read how far work got instead of inferring it from commits and code. Keep it here only — the meta block's `Status` tracks the **document** (draft/approved/in progress/done), this column tracks **each step**, and no other place restates either.

## Quality Checklist

Self-check after writing:

- [ ] All "TBD", "TODO", and incomplete sentences removed?
- [ ] No contradictions between sections?
- [ ] No requirement readable two ways? (pick one and make it explicit)
- [ ] Scoped to a single implementation cycle?
- [ ] Every question in §6 has a recommendation?
- [ ] All assumptions/uncertainties recorded in §7?
- [ ] No files missing from the §4 scope table?
- [ ] At least one simpler alternative in the option comparison?
- [ ] No unrequested features / speculative flexibility or configuration / impossible-scenario error handling / excessive abstraction?
- [ ] Every file/line in §4 directly connected to the user's request?
- [ ] §5.0 contains a measurable success criterion or `Step → verify` table?
- [ ] Does each test in §5.1 guard a changed behavior existing tests miss, in the existing test structure at a fitting layer, with any new layer/harness/test binary listed under Decisions Needed (or does §5.1 say "None — covered by …")? (criteria: `mak:test-audit` §Checklist)

## References

- Template: `${CLAUDE_PLUGIN_ROOT}/skills/design-doc-template/assets/design-doc.template.md`
- Style reference: existing design docs under the project's design-doc path
