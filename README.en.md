# mak — MW Agent Kit

> A development-process plugin for Claude Code — provides the diverge → kickoff → design → implement → verify → review → commit flow as skills and agents.
>
> 한국어 버전: [README.md](README.md)

`mak` is a Claude Code plugin for reproducing the same development process in any language/stack. It ships 14 skills and 7 agents, with no dependency on a specific framework or build tool.

---

## 1. Install

**When running in the terminal:**

```bash
# 1. Register the marketplace (once)
claude plugin marketplace add blueclover22/mw_agent_kit
#    (from a local checkout: claude plugin marketplace add /path/to/mw_agent_kit)

# 2. Install the plugin
claude plugin install mak@mw-agent-kit
```

**When running inside a Claude Code session** (built-in command — no model, no tokens):

```
/plugin marketplace add blueclover22/mw_agent_kit
/plugin install mak@mw-agent-kit
```

> Avoid typing `claude plugin ...` as a natural-language prompt in a session — the model runs it for you and burns tokens; always use the `/plugin` built-in in-session.

Then, **inside a Claude Code session**, install the common rules once:

```
/mak:setup
```

This adds the Workflow task grades, the coding-principle mapping, and the mak delegation rules to `~/.claude/CLAUDE.md` as a marker block (`<!-- mak:begin -->` … `<!-- mak:end -->`). The rules are installed **in your conversation language** (Korean/English, auto-detected; override with `/mak:setup ko` or `/mak:setup en`). Re-running updates only the block; content outside the markers (your personal rules) is never touched. The block includes a line that **pre-approves launching subagents without confirmation** when the delegation criteria are met within the mak flow — if you don't want that, `/mak:teardown` removes the whole block (there is no way to drop just that line).

## 2. Update

**When running in the terminal:**

```bash
claude plugin update mak@mw-agent-kit
```

**When running inside a Claude Code session:** `/plugin` panel → update from the Installed tab

If the update changed the rules (snippet), re-run `/mak:setup` to refresh the block.

> A local-path marketplace does not refresh the cache when the version number is unchanged — during development, reinstall (uninstall → install) instead.

## 3. Uninstall

Before uninstalling, **remove the rules block first** (plugins have no uninstall hook). Inside a Claude Code session:

```
/mak:teardown
```

Then uninstall the plugin.

**When running in the terminal:**

```bash
claude plugin uninstall mak@mw-agent-kit
```

**When running inside a Claude Code session:**

```
/plugin uninstall mak@mw-agent-kit
```

## 4. What's Included

### Skills (14)

| Skill | Role |
| :--- | :--- |
| `/mak:brainstorming` | Idea divergence when requirements are vague (no-implementation gate) |
| `/mak:dev-kickoff` | Kickoff for Standard / Risky work — requirements convergence, options, approval gate |
| `/mak:dev-resume` | Re-entry point that derives the next task from documents, with evidence, when it isn't decided yet (read/report only) |
| `/mak:design-doc-template` | Design-doc format, save-location rule (SSOT), skeleton |
| `/mak:roadmap-planning` | Project-wide phase structure and status tracking (top-level axis) |
| `/mak:verify-checklist` | Post-implementation order: build → lint → tests → format → manual |
| `/mak:review-report` | Review procedure and report format (Critical/Warning/Pass/Note) |
| `/mak:security-audit` | Project-wide security audit — OWASP Top 10:2025 + stack-specific modules, report saved to `docs/security/` (never modifies code) |
| `/mak:doc-audit` | Doc-to-doc consistency audit + verification of code paths/symbols cited in documents |
| `/mak:test-audit` | Existing-test audit — reports duplicate, low-value, misplaced, stale, flaky, heavy tests and gaps with evidence and proposes cleanup (on explicit request; never runs or edits tests) |
| `/mak:commit` | Work wrap-up commit — commits without asking once a task is finished and verified, at-a-glance result report. Other git ops (push, …) only on explicit request |
| `/mak:setup` | Install the common rules (workflow grades, principle mapping, delegation rules) into `~/.claude/CLAUDE.md` as a marker block |
| `/mak:teardown` | Remove the installed marker block (run before uninstalling) |
| `/mak:reverse-engineering` | Copy the doc set (7 core docs + `domains/`·`processes/`) and reverse-engineer the project |

### Agents (7)

| Agent | Model | Effort | Role |
| :--- | :--- | :--- | :--- |
| `mak:planner` | opus | medium | Non-interactive architecture consultation (Architecture Brief), read-only |
| `mak:coder` | sonnet | medium | Implementation against an approved design |
| `mak:reviewer` | opus | low | Review and report only (never modifies code) |
| `mak:doc-editor` | haiku | medium | Editing/syncing Markdown documents, including new ones the main thread specifies |
| `mak:analyzer` | opus | medium | Code analysis and doc filling — records facts only (never modifies code) |
| `mak:auditor` | opus | medium | `mak:doc-audit` cross-document consistency audit — report-only (never modifies documents) |
| `mak:researcher` | opus | medium | External-source research written out as a document at an assigned path (never modifies code) |

> The model column shows aliases as resolved on the Anthropic API (opus = Opus 5.6, sonnet = Sonnet 5.6, haiku = Haiku 5.5, as of 2026-12) — on Bedrock / Vertex AI / Microsoft Foundry the same aliases may map to older models; see [model configuration](https://code.claude.com/docs/en/model-config).

### Behavior Evals

`evals/` holds [`claude plugin eval`](https://code.claude.com/docs/en/plugin-evals) cases that measure whether the kit behaves as intended (skill routing, agent quality). They are a **tool for kit developers** and have no effect on using the plugin.

- They are copied into the install but never loaded into a session and never run automatically.
- They run only when you invoke them, launching Claude sessions on your own credential — **usage is deducted from your subscription (claude.ai login) or billed to your API key**. Set a ceiling with `--max-cost-usd`; it caps the list-price estimate, not your plan usage.
- Only the plugin is loaded, so the global rules `/mak:setup` installs (grade declaration, delegation criteria) are not measured.

```
claude plugin eval . --tag smoke --runs 1 --ablation none --scaffold --no-publish --max-cost-usd 3 --allow-tools Edit Write --trust-plugin
```

See [`docs/maintenance.md`](docs/maintenance.md) §Behavior eval for the full procedure and options.

## 5. Usage & Documentation

The basic development flow:

```
[higher axis] /mak:roadmap-planning ── shape the phases first; enter the cycle per phase
[resume]      /mak:dev-resume ─────── when the next task itself is undecided (resume / handoff)
   │ task decided
   ▼
[opt] ① /mak:brainstorming ───── only when vague / multi-directional
   │ direction chosen
   ▼
   ② /mak:dev-kickoff ─────────▶ [delegate, opt] mak:planner — Architecture Brief, read-only
   │ ⚑ Approval gate — one approval of the whole design. No file is written before this
   ▼
   ③ /mak:design-doc-template ── design doc = the state between stages
   │ saved → implement              §5.0 Step table records progress (⬜ / ▶ / ✅)
   ▼
   ④ implement → /mak:verify-checklist ──▶ [delegate] mak:coder
   ▲        build→lint→test→format→manual      advances §5.0 Status per passing step
   │            │
   │            ▼
   │        ⑤ /mak:review-report ──────▶ [delegate] mak:reviewer — reports only, never edits
   └────────────┤ fixes needed → the main thread re-delegates to ④
                ┊ once the task is finished and verified, the main thread commits without asking
                ▼
                ⑥ /mak:commit ── commit after the gates
                   other git ops each need their own explicit request

[outside the cycle] /mak:doc-audit ─▶ [delegate] mak:auditor — reports only, never edits
                    after a slice/phase, at a phase transition, or before handoff
[outside the cycle] research request ─▶ [delegate] mak:researcher — writes a research doc
                    the main thread assigns the path · parallel when outputs are separate files
```

- Symbols: `▼ │` default progression · `▶` agent delegation · `┊` a stage entered only when its conditions hold · `⚑` approval gate · `▲ └─` rework loop
- The arrows are **routing hints the main thread consults**, not an execution path that advances on its own. Skills and agents never invoke each other directly; the main thread always decides the transition ([details](docs/guide.en.md#what-the-arrows-mean--routing-hints-not-guaranteed-execution))
- What persists between stages is the **③ design doc**, not the conversation — when a session ends, only what the documents recorded survives

- The slash menu may show skills without the `mak:` prefix (older Claude Code display behavior). Regardless of display, both `/mak:brainstorming` (canonical) and `/brainstorming` (shorthand) work; if another skill claims the same name, only the prefixed form remains valid.
- Obvious Trivial / Small work (typos, one-liners) skips the process entirely.
- Design docs are saved under the project's `.claude/mak/plan/` by default. `.claude/` is a Claude Code protected path: in default and acceptEdits modes every write there (including `mak:coder`'s §5.0 Status updates) asks for approval and allow rules cannot pre-approve it, and non-interactive runs such as `-p` deny it. To cut those prompts (auto mode routes them to its classifier instead), set a path such as `docs/plan/` in the project `.claude/CLAUDE.md` and move existing docs there yourself.
- Picking up a handed-off session, or unsure what to work on next? Start with `/mak:dev-resume` — it derives progress, problems, and next-step candidates from the documents.
- To analyze and document an existing project, use `/mak:reverse-engineering`.

For the full process, task grades, decision criteria, and agent delegation principles, the **usage guide** is the single entry point:

| Document | Location |
| :--- | :--- |
| **Usage guide** (process detail) | [docs/guide.en.md](docs/guide.en.md) · [docs/guide.md](docs/guide.md) |
| Plugin development rules (for contributors) | [CLAUDE.md](CLAUDE.md) · [AGENTS.md](AGENTS.md) |

## 6. Customizing

Installed plugin files can't be edited in place. To adapt the kit, fork the repository, edit the skill `assets/` templates (design doc, review report, roadmap, doc set) and `skills/setup/assets/claude-md-snippet.ko.md` / `.en.md` (injected rules, ko/en mirrors), and distribute via your own marketplace.

## 7. License / Acknowledgements

- [MIT License](LICENSE)
- The four coding principles (think before coding / simplicity first / precise changes / goal-driven execution) are adapted from — and inspired by — the AI-coding guidelines shared by Andrej Karpathy.
