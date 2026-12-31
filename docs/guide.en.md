# mak Usage Guide

> Scope: the `mak` plugin's 14 skills + 7 agents + the common Workflow rules installed by `/mak:setup`
> Purpose: reproduce a consistent "diverge → kickoff/architecture consult → design → implement → verify → review → commit" flow in any project, plus a roadmap axis for project-wide direction
>
> 한국어 버전: [guide.md](guide.md)

---

## 1. Purpose of the Kit

**A development-process skill set (diverge → kickoff/consult → design → implement → verify → review → commit) + a top-level roadmap axis + coding principles (§Coding Rules)**

The kit packages the core stages that repeat in every project — idea divergence → kickoff/convergence → architecture consultation when needed → design documentation → implementation verification → review reporting → wrap-up commit — into reusable skills with consistent procedures and formats. On top, `mak:roadmap-planning` handles mid/long-term direction across phases as a separate axis.

- No dependency on a specific language, framework, or build tool
- With the agents (mak:planner/coder/reviewer/doc-editor/analyzer/auditor/researcher) available, skills are used through delegation; where delegation isn't possible, the skills alone reproduce the same flow
- The coding principles (think before coding / simplicity first / precise changes / goal-driven execution) are defined in §2.2 of this guide and enforced inside skills as self-checks and gates. If you define your own §Coding Rules in the global/project CLAUDE.md, those take precedence
- `/mak:setup` installs the Workflow task grades, the coding-principle mapping (a copy of §2.2), and the mak delegation rules (including pre-approval of subagent delegation that meets the delegation criteria) as a marker block in `~/.claude/CLAUDE.md` (personal rules are never touched)

## 2. Skill Overview

| Skill | One-liner |
| :--- | :--- |
| `mak:roadmap-planning` | Establish/maintain the project-wide phase structure. Mid/long-term direction, priorities, status. No implementation |
| `mak:brainstorming` | Divergence plus light ranking for vague/multi-directional requirements. Simplicity is an evaluation axis; "simpler alternative" check enforced. Detailed requirements convergence and design docs belong to follow-up skills (no implementation or design docs here) |
| `mak:dev-kickoff` | Kickoff sizing + conversational orchestration for Standard/Risky work. Requirements convergence → planner consult decision → options → verifiable goals → approval gate → documentation handoff. No implementation before approval |
| `mak:dev-resume` | Re-entry point for when the next task itself is undecided. Derives progress, problems, and one next step from documents (roadmap status, design-doc `Status`, recent commits), each with evidence. Explicit-invocation only; diagnose/report/route only, no file edits |
| `mak:design-doc-template` | Design-doc sections §1–§8, §5.0 Step → verify table, option comparison, assumption notation, quality checklist, and the **save-location rule SSOT (default `.claude/mak/plan/`)** |
| `mak:verify-checklist` | Post-implementation order: build → lint → tests → format (changed files only) → manual scenarios. Pre-report self-check + "predefined criteria vs results" table |
| `mak:review-report` | SSOT for the review procedure and report format. 🔴 Critical / 🟡 Warning / 🟢 Pass / 📝 Note, 7-item Warning checklist. Reviews are capped at 2 rounds per stage (the first review plus one re-review) |
| `mak:security-audit` | Project- or module-wide security audit. Stack detection → OWASP Top 10:2025 + conditional modules (secrets, dependencies, IaC/containers, API Top 10:2023, LLM Top 10:2025) → read-only runs of installed scanners only → severity/confidence classification → saved report (default `docs/security/`). Change-set review belongs to `mak:review-report`. Reports only; never modifies code |
| `mak:doc-audit` | Doc-to-doc consistency audit + verification of code paths/symbols cited in documents. `mak:review-report` audits one design against implementation; `mak:doc-audit` checks whether other docs citing that slice remain valid — the gap. Triggered after slice/phase completion, at phase transitions, or before handing off an unfinished session. Reports only; never edits documents |
| `mak:test-audit` | Existing-test audit. Traces the tests of the entry points (named or changed modules) and reports 7 items — duplicate, low value, misplaced, stale, flaky signals, heavy, gap — in `mak:review-report` grades, proposing a cleanup per item (keep, merge, delete, move, add) with evidence. SSOT for the detailed test criteria. Invoked on explicit request only; never runs or edits tests |
| `mak:commit` | Work wrap-up commit. Pre-commit gates (verification confirmed, every changed line ties to the request, junk/secret scan) → commit with a message matching the repo's convention → at-a-glance result report. Runs without asking once a task is finished and verified (it stops and asks on a failed check, a suspected secret, or an open decision); other git ops (push/amend/rebase, …) run only on the user's explicit request |
| `mak:setup` / `mak:teardown` | Install / remove the common rules as a marker block in `~/.claude/CLAUDE.md` |
| `mak:reverse-engineering` | Copy the doc set (7 core docs + `domains/`·`processes/`) into the project's `docs/` and fill it via code analysis |

> Each skill carries "route to a different skill when" pointers at the top, so a wrong pick self-corrects mid-procedure.

### 2.1 Task Grades

Classify work by size and risk first. The grade decides whether `mak:dev-kickoff` and `mak:planner` are used.

| Grade | Criteria | Default flow |
| :--- | :--- | :--- |
| **Trivial** | Typos, formatting, comments, one-liners, obvious independent single-file fixes | Read the existing file and fix directly — no design doc or approval gate. Delegate to `mak:coder` only when the user asks |
| **Small** | Small-impact, easily reversible bug fixes / minor behavior changes | Share brief change intent + verification method, then proceed. Usually skip `mak:dev-kickoff` (keep bug reproduction/verification) |
| **Standard** | Multiple files/modules, new features/components, structural choices | Enter via `mak:dev-kickoff`. Request a `mak:planner` Architecture Brief when the structure is complex or options genuinely diverge |
| **Risky** | Data model, dependencies, security, deployment, migration | `mak:dev-kickoff` + `mak:planner` Architecture Brief as a rule |

> Declare the grade in one line before starting — e.g. `[Standard] → mak:dev-kickoff`. The block installed by `/mak:setup` carries that declaration rule and the per-request-type entry-point routing.

### 2.2 Coding-Principle Mapping (SSOT for the kit's coding principles)

| Principle | Core behaviors | Enforcement gates |
| :--- | :--- | :--- |
| **Think before coding** | Mark assumptions ("Assumption") · present all interpretations · propose/push back with simpler alternatives · stop and ask when confused | mak:brainstorming §Procedure 3·5, mak:dev-kickoff §2·§3·§4, mak:planner Brief, mak:design-doc-template §Quality Checklist |
| **Simplicity first** | No unrequested features, speculative flexibility, or impossible-scenario error handling · include simpler alternatives · tests: only the minimum guarding the changed behavior, in the existing test structure | mak:dev-kickoff §3·§4·§8, mak:planner Brief, mak:design-doc-template §Quality Checklist, mak:verify-checklist §Self-Check, mak:review-report §Warning |
| **Precise changes** | No out-of-scope files · single purpose per change · no adjacent "improvements" · match existing style · every changed line ties to the request | mak:dev-kickoff §8, mak:verify-checklist §Self-Check, mak:review-report §Warning, mak:coder agent |
| **Goal-driven execution** | Convert to verifiable goals · `Step → verify: check` plans · verify after changes · confirm behavior before reporting | mak:dev-kickoff §5·§10, mak:design-doc-template §5.0, mak:verify-checklist §Self-Check·§Report Format |

> Source: these four principles are adapted from — and inspired by — the AI-coding guidelines shared by Andrej Karpathy.

## 3. Scenario Flow

```
[higher axis] mak:roadmap-planning ── shape the phases first; enter the cycle per phase
[resume]      mak:dev-resume ─────── when the next task itself is undecided (resume / handoff)
   │                                 derives progress, problems, candidates from the documents
   │ task decided
   ▼
Requirements received
   │
   ▼
[opt] ① mak:brainstorming ───── only when vague / multi-directional
   │ direction chosen
   ▼
   ② mak:dev-kickoff ─────────▶ [delegate, opt] mak:planner — Architecture Brief, read-only
   │
   │ ⚑ Approval gate — one approval of the whole design. No file is written before this
   ▼
   ③ mak:design-doc-template ── design doc = the state between stages
   │                            §5.0 Step → verify table records progress (⬜ / ▶ / ✅)
   │ saved, then straight to implementation — re-confirm only if an approved decision changes
   ▼
   ④ implement → mak:verify-checklist ──▶ [delegate] mak:coder
   ▲        build→lint→test→format→manual     advances §5.0 Status per passing step
   │            │
   │            ▼
   │        ⑤ mak:review-report ──────▶ [delegate] mak:reviewer — reports only, never edits
   └────────────┤ fixes needed → reviewer does not fix; the main thread re-delegates to ④
                ┊
                ┊ once the task is finished and verified, the main thread commits without asking
                ▼
                ⑥ mak:commit ── commit after the gates (verification · precise changes · hygiene)
                   push/amend and other git ops each need their own explicit request

[outside the cycle] mak:doc-audit ─▶ [delegate] mak:auditor — reports only, never edits
                    right after a slice/phase completes, at a phase transition,
                    or before handing off an unfinished session
[outside the cycle] research request ─▶ [delegate] mak:researcher — writes a research doc
                    the main thread assigns the path · parallel when the outputs
                    are separate files
```

> Symbols: `▼ │` default progression · `▶` agent delegation · `┊` a stage entered only when its conditions hold · `⚑` approval gate (impassable without user confirmation) · `▲ └─` rework loop

> `mak:dev-resume` and `mak:doc-audit` are not stages of ①–⑥. The former runs **before entering** the cycle (finding what to do from the documents; user name-invocation only); the latter runs **after several turns** of it (when cross-document drift has had time to accumulate). Neither belongs in every cycle.

> Single-concern multi-PR work (e.g. structural refactor) uses `mak:design-doc-template`'s **master doc (decisions, PR dependency graph) + per-PR sub-docs**.

### What the arrows mean — routing hints, not guaranteed execution

The arrows above are **not an execution path that advances on its own.** mak has no scheduler; the main thread is always what decides and performs a stage transition. Skills and agents never invoke each other directly — when ⑤ turns up something to fix, `mak:reviewer` does not call `mak:coder`; it reports back and asks the main thread to re-delegate. So this picture is an advisory graph the main thread consults:

- Skipping stages or going back is normal — each skill's entry conditions (frontmatter `description` and §When to Use) outrank the arrows
- ⑥ `mak:commit` runs without asking once a task is finished and verified. Its §When to commit sets the conditions for stopping to ask, and a push always needs an explicit request
- What persists between stages is the **design doc** (including its §5.0 step status column), not the conversation. When a session ends, only what the documents recorded survives — which is why resuming starts with `mak:dev-resume` reading them

## 4. `mak:roadmap-planning` — the Roadmap Axis

Operates as a **separate, higher axis** wrapping the 6-stage flow above. Shape the project-wide direction (phases) first; apply the 6-stage flow at each phase's kickoff.

```
mak:roadmap-planning (once at project start + periodic updates)
      │  pick a phase
      ▼
[opt] mak:brainstorming → mak:dev-kickoff → [mak:planner Brief if needed]
      → mak:design-doc-template → implement → mak:verify-checklist → mak:review-report
      → mak:commit (once the task is finished and verified)
```

## 5. Install and Apply

**When running in the terminal:**

```bash
claude plugin marketplace add blueclover22/mw_agent_kit   # once
claude plugin install mak@mw-agent-kit
```

**When running inside a Claude Code session** (built-in command — no model, no tokens):

```
/plugin marketplace add blueclover22/mw_agent_kit
/plugin install mak@mw-agent-kit
```

| Step | Command/action | Effect |
| :--- | :--- | :--- |
| Install common rules (once) | `/mak:setup` | Adds the Workflow task grades + coding-principle mapping + mak delegation rules marker block to `~/.claude/CLAUDE.md`. Re-running updates only the block; personal rules untouched |
| Project doc set (optional) | `/mak:reverse-engineering` | Copies the doc set (7 core docs + `domains/`·`processes/`) to `docs/` and fills it via analysis |
| Project-specific rules (recommended) | Write `<project>/.claude/CLAUDE.md` | Verification commands, doc paths, domain rules. Skills consult this file first |
| Remove | `/mak:teardown` → `claude plugin uninstall` | Restore the marker block, then uninstall |

The default design-doc path is `.claude/mak/plan/`; a path specified in the project `.claude/CLAUDE.md` wins (`mak:design-doc-template` §Save location is the SSOT). `.claude/` is a Claude Code protected path: in default and acceptEdits modes every write there (including `mak:coder`'s §5.0 Status updates) asks for approval and allow rules cannot pre-approve it, and non-interactive runs such as `-p` deny it. To cut those prompts (auto mode routes them to its classifier instead), set a path such as `docs/plan/` in the project `.claude/CLAUDE.md` and move existing docs there yourself.

> Mechanical enforcement (secret-file read-deny, verification-command allowlists, hooks) varies per project/user and is not shipped in the plugin. Configure it yourself in `~/.claude/settings.json` / `<project>/.claude/settings.json` if needed. The exceptions are two plugin hooks. The subagent git guard blocks `git commit` and `git push` from `mak:*` agents and does not apply to the main thread or other agents. It prevents mistakes and is not a security boundary. The snippet drift notice runs at session start and, when the mak block in `~/.claude/CLAUDE.md` differs from the installed plugin's snippet, tells you to re-run `/mak:setup` — it only notifies and never edits your file. **Agent constraints like "documents only" / "never modifies code" are prompt-level rules** — tool lists narrow the surface, but they don't technically prevent mistakes or prompt injection; on sensitive codebases, back them with permission settings, sandboxing, and command allowlists.

## 6. Relationship with the Agents

| Situation | Behavior |
| :--- | :--- |
| `mak:planner` available | For Standard/Risky work the main thread hands over scope and requests an Architecture Brief. Planner reports options/recommendation/risks/decisions-needed. Read-only, so it never writes documents; it never questions the user or finalizes decisions |
| `mak:coder` available | Trivial / Small is fixed by the main thread directly — delegated without an approved plan only when the user asks; Standard and above only after design approval |
| `mak:reviewer` available | Review delegated on completion of a Standard-or-above stage, and on user request. For Trivial / Small `mak:coder` changes the main thread reads the diff itself. Reports only; never edits code |
| `mak:doc-editor` available | Doc sync delegated after feature completion. Also creates a new document when the main thread names its path and content; refuses and asks back when the structure and content source are not pinned down |
| `mak:analyzer` available | The analysis/doc-filling stage of `mak:reverse-engineering` delegated in batches. On explicit request also performs standalone codebase-analysis reports. Records facts (is) only; never modifies code. Interactive decisions (merge, overwrites) and cross-document syncs stay with the main thread |
| `mak:auditor` available | `mak:doc-audit` audits delegated to it. Loads that skill as a companion, so the checklist/report format don't need to be re-transmitted. Report-only; never edits the audited documents |
| `mak:researcher` available | External-source research and research-document writing delegated to it. The main thread assigns the save path, and the target project's own research rules win where they exist. Requirements narrowing, save-location approval, adjudicating findings, and reporting to the user stay with the main thread |
| Delegation unavailable | The main thread runs the skill's procedure directly — the in-skill self-check gates enforce the coding principles (§2.2) |

**Delegation principles**: stages requiring conversation (requirements convergence, option approval, design gates) stay in the main thread (subagents can't talk to the user). Never invoke `mak:coder` for Standard-or-above work without an approved design. `mak:reviewer` is not auto-invoked on generic words like "check". A subagent's report is not visible to the user, so the main thread summarizes the result for the user after every delegation.

**Parallel delegation**: investigation-only delegations are invoked concurrently when their **investigation scopes** are disjoint; writing delegations (`mak:coder`, `mak:doc-editor`, `mak:analyzer`, `mak:researcher`) when their **write targets** are. The main thread always merges the results. The SSOT for the detailed conditions is the mak delegation rules installed by `/mak:setup`.

## 7. Template Customization

Installed plugin files can't be edited in place. Fork the repository, modify the following, and distribute via your own marketplace.

| File | Customization examples |
| :--- | :--- |
| `skills/design-doc-template/assets/design-doc.template.md` | Project-specific sections (DB schema, API spec) |
| `skills/review-report/assets/review-report.template.md` | Team-specific grades / required checks |
| `skills/roadmap-planning/assets/roadmap.template.md` | Phase count, status icons, naming |
| `skills/reverse-engineering/assets/project_docs/` | Doc-set composition, stack mappings |
| `skills/setup/assets/claude-md-snippet.ko.md` / `.en.md` | The injected common rules themselves (ko/en mirrors — edit together) |
| `skills/security-audit/assets/checklist.md` / `security-report.template.md` | In-house security items, scanner list, severity criteria, report format |
| `hooks/hooks.json`, `hooks/block-agent-git.sh`, `hooks/check-snippet.sh` | Plugin hook registration, subagent git guard blocked patterns, snippet drift notice |

Keep the `{{placeholder}}` structure when editing templates so skills recognize where to fill.

## 8. Operating Tips (light mode, observation, regression)

- **Use only what you need** — for Trivial/Small-heavy projects start with `mak:verify-checklist` alone and escalate to dev-kickoff → planner/reviewer as needed. Fill the doc set incrementally, leaving `_(TODO)_` for what is not yet verified.
- **Observation** — make the pre-report self-check (verify-checklist) a habit: every changed line tied to the request? no out-of-scope edits? verification actually run?
- **Regression check** — after modifying skills/rules in a fork, manually walk two scenarios: ① Trivial work isn't blocked by gates; ② a Standard feature honors "no implementation before approval / planner advises only / doc written once / reviewer never edits".
- **Carry long implementations through with `/goal`** — if a multi-step implementation of an approved design often stops midway, type Claude Code's built-in `/goal` yourself when implementation starts, e.g. `/goal every row of §5.0 in <design doc path> is ✅ done and each step's verification results are shown in the conversation`. The judging model runs no commands and reads only the conversation, so the `## Verification Results` report from `mak:verify-checklist` is what it judges by. Running unattended needs auto mode, and judging is billed separately. It is a user command Claude cannot start for you, so the mak flow does not suggest it.
- **Memory** — accumulate recurring corrections/preferences/decisions in the project `CLAUDE.md` / `docs/` / Claude Code memory as appropriate.
