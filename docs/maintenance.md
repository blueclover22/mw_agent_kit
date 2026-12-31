# Maintenance — Adding / Removing Components, Conditional Verification, and Releasing

Read this before adding or removing a skill or agent, before cutting a release, and whenever one of the conditional verification triggers in `CLAUDE.md` fires.
Language: English (contributor doc, same policy as `CLAUDE.md` / `AGENTS.md`). No Korean twin.

## Adding or Removing a Skill / Agent

The component inventory is mirrored across user-facing docs, so every add/remove is a multi-file sync. Grep alone is not enough: a removal also leaves **inbound** references (routing pointers, handoff lines) that name the component, and an addition is silently dead unless something routes into it.

**Skill** — 7 sync points:

| # | Target | What |
| :-- | :--- | :--- |
| 1 | `skills/<name>/SKILL.md` (+ `assets/` if any) | The skill itself |
| 2 | Handoff wiring | Skills that route into/out of it (§Route to a different skill when, handoff lines). **Skipping this leaves a skill nothing ever invokes** |
| 3 | `skills/setup/assets/claude-md-snippet.ko.md` + `.en.md` | Delegation-rules chain (order·relationships·constraints) **and the request-type → entry-point routing table**, whose rows name the entry skills — detailed per-skill criteria still belong in each description — **edit both**. A skill entered only on explicit request may skip the routing row (its description carries the trigger); record that choice in its design doc (e.g. `mak:test-audit`) |
| 4 | `README.md` + `README.en.md` | Count in **2 places each** (intro line, `### Skills (N)` heading) + the `/mak:<name>` table row. **Conditional**: if the skill sits on the main development flow, also add it to the §5 ASCII flow diagram — **edit both** and keep the node sets identical to each other and to `docs/guide.md` §3. Flow-external skills (setup/teardown/reverse-engineering) stay out of the diagram |
| 5 | `docs/guide.md` + `docs/guide.en.md` | Count in the `> Scope:` line + the §2 table row (`mak:setup` / `mak:teardown` share one row, so rows = skills − 1) |
| 6 | `.claude-plugin/plugin.json` | Addition → minor; removal → major (§Release) |
| 7 | `evals/**` | Cases that name the component — case directory/`name`, `prompt.md` (frontmatter and body), grader `input_match`; grep `evals/` for the name, update on rename, delete the case or grader on removal |

**Agent** — same 7 points, and #4's ASCII flow diagram does apply: agents appear there not as numbered nodes but as `▶ delegate` annotations on the stage that delegates to them (see the `▶` legend). An agent on the main cycle must be added to or removed from all four diagrams (README ko/en + guide ko/en) together. Sync points: `agents/<name>.md` → **handoff wiring** (see below) → snippet ko/en agent list (**and the routing table row, if the agent appears there**) → README ko/en (**count in the intro line and the `### Agents (N)` heading**, plus the agent table row) → `docs/guide.md` / `.en` (**count in the `> Scope:` line**, plus the §6 table row) → `plugin.json` **and `.claude-plugin/marketplace.json`** (both descriptions enumerate the agents, so both drift when one is edited alone) → `evals/**` cases that name it.

Handoff wiring applies to agents exactly as it does to skills — the connectivity check in §Conditional Verification below runs `for f in skills/*/SKILL.md agents/*.md`, so a new agent that nothing mentions is an ORPHAN and one that mentions nobody is a SINK. The check sees mentions, not real handoffs — read the wiring yourself. Give every added agent at least one inbound reference from the skill or agent that delegates to it, and at least one outbound reference for where its findings go.

Then run `CLAUDE.md` §Verification Commands 1–2, the graph-connectivity check in §Conditional Verification below, plus:

```
ls -d skills/*/ | wc -l                      # must equal every count in 4–5
ls -1 agents/*.md | wc -l                    # must equal every agent count in 4–5
grep -rn "mak:<name>" skills/ agents/ README*.md docs/guide*.md CLAUDE.md
```

The filesystem is the source of truth for the inventory — no file carries a hand-maintained component list except the counts in 4–5, which the two `wc -l` commands above check.

`AGENTS.md` deliberately carries **no counts or component lists** — keep it that way so it never enters this sync set.

## Conditional Verification

Run after every change: `CLAUDE.md` §Verification Commands 1–2. The procedures below are conditional — `CLAUDE.md` carries their triggers, this file carries the commands.

### Graph connectivity — a skill/agent was added, removed, or rewired

The sync points above check *counts*; this checks *wiring*, which counts cannot catch:

```
for f in skills/*/SKILL.md agents/*.md; do
  n=$(basename $(dirname "$f")); [ "$n" = agents ] && n=$(basename "$f" .md)
  grep -v 'Never route into' "$f" | grep -o 'mak:[a-z-]*' | sed "s|^|$n |"
done | grep -v 'mak:begin\|mak:end' \
  | awk '{split($2,a,":"); if(a[2]!=$1) print $1, a[2]}' | sort -u > /tmp/mak-edges.txt

# SINK — no outbound edge: the stage does not know where work goes next. Must print nothing
for f in skills/*/SKILL.md agents/*.md; do n=$(basename $(dirname "$f")); [ "$n" = agents ] && n=$(basename "$f" .md); grep -q "^$n " /tmp/mak-edges.txt || echo "SINK: $n"; done

# ORPHAN — nothing routes in. Must print nothing
for f in skills/*/SKILL.md agents/*.md; do n=$(basename $(dirname "$f")); [ "$n" = agents ] && n=$(basename "$f" .md); grep -q " $n\$" /tmp/mak-edges.txt || echo "ORPHAN: $n"; done
```

Any name in either list is a wiring bug: a skill nothing ever invokes, or a stage that dead-ends. The `Never route into` filter is why the negative-edge wording in `CLAUDE.md` §Reference Rules is mandatory — without it a prohibition counts as an inbound edge and hides an orphan.

**What this check cannot see** — it detects *mention*, not *handoff*. A `mak:<name>` reference may be a real transition (a §Handoff section, `dev-kickoff` §10) or merely routing advice (§Route to a different skill when, §When to Use exclusions), and grep cannot separate them. Consequences: a skill that only says "not my job" about other skills passes the SINK check while handing work to no one, and cycle counts are inflated by mutual advice — most three-cycles in this graph are advice loops, not work loops (the real ones run through `coder → verify-checklist → review-report`/`reviewer → coder`). So read any new or changed §Handoff section yourself: the check catches **missing** wiring, never **wrong** wiring.

### Behavior eval — a skill description, SKILL.md procedure, or agent frontmatter changed

Smoke (cheap, run after such a change):

```
claude plugin eval . --tag smoke --runs 1 --ablation none --scaffold --no-publish --max-cost-usd 3 --allow-tools Edit Write --trust-plugin
```

Full routing check (**required** before a release that changes the setup snippet, a skill description, or routing):

```
claude plugin eval . --tag routing --runs 3 --ablation with-without --scaffold --no-publish --max-cost-usd 25 --allow-tools Edit Write --trust-plugin --model claude-opus-5-6 --judge-model claude-haiku-5-5 -j 3
```

Agent check (**required** before a release that changes an agent or a SKILL.md procedure): the same command with `--tag agent --ablation none` — plugin agents do not exist in the baseline arm.

Keep both `--model` and `--judge-model` pinned, or a score change cannot be traced to the plugin. When a newer model replaces the pinned one, re-measure the baseline on it before changing the plugin.

**Compare with the last release** — a score alone hides regressions: in `with-without` runs, Skill-fired graders are excluded from it, so a case scores 1.0 even when its skill never fired. The script reads every grader, those included:

```
node scripts/eval-compare.mjs compare evals/baseline.json <aggregate-result.json...>
```

- An error before any comparison: a result is incomplete (cost ceiling hit, an errored run, skipped judge graders). Re-run it
- `FAIL` (exit 1): a grader passed less often than in the baseline, or is no longer graded (after an intended grader change, re-measure that case and append its result to the arguments: the last file wins per case). With 3 runs one miss may be noise — re-run that case with `--case <name> --runs 10` before deciding, and release only when the cause is known
- `WARN`: cost or time up more than 20%, a case missing from the run, or a different model or judge model. Find the cause; it does not block. A case whose frontmatter fails to parse is dropped with only a `✗` line, and shows up here as `not run`
- After the release passes, write the new baseline: `node scripts/eval-compare.mjs summarize <aggregate-result.json...> > evals/baseline.json`. It is the only committed record of a measurement — results under `evals/results/` are gitignored

**Holdout** — cases tagged `holdout` check that a wording change generalizes. Never tune a description, instruction, or grader on their results; when one fails, reproduce the problem in a new non-holdout case and fix it there. A fix confirmed only on the case that exposed it is not confirmed.

**Judge calibration** — run after changing an `llm` grader that has samples in `scripts/judge-samples/`, or the judge model:

```
node scripts/judge-calibration.mjs [judge-model]
```

It applies the real rubrics to known-good and known-bad samples and exits 1 under 90% agreement. When adding a sample of code, confirm its expected verdict by running the code. On 2026-12-31 Haiku 5.5 agreed on 66/66; Sonnet 5.6 did no better on the first 39.

Scope limits: eval runs load only the plugin — the setup snippet (and any workspace `CLAUDE.md`) is not loaded, so rules that live only in the snippet (grade declaration, delegation criteria) are not measured. For the same reason unprompted delegation cannot be measured: on 2026-12-31 an approved three-file design was implemented directly, never through `mak:coder`, in 4/4 runs (`approved-design-implement` therefore grades only the result). Native Windows cannot grant `Bash`, so cases must not depend on it unless tagged `shell`; run those under WSL2 or Linux with `bubblewrap` and `socat` installed, adding `--tag shell --allow-tools Edit Bash`. Writes under `.claude/` are protected paths that `--allow-tools` cannot pre-approve, so a case whose agent must edit a file there fails — seed such files elsewhere (e.g. `docs/plan/`, as `agent-coder-design` does). A file target takes no glob; to grade a file whose name varies, match the `Write` input with `tool_used` — calls inside a forked skill count — as `report-secret-masked` in `security-audit-trigger` does.

Fixed after 2.10.3 (2026-12-31): `mak:dev-kickoff` was skipped when a feature was asked for casually and was already clearly specified (11 of 12 runs across due dates in English and Korean and tags in English; the holdout case `kickoff-english` 3 of 4), and the feature was implemented without asking. Its description now says "even one that sounds small or is already clearly specified" (0 of 12 missed, holdout 0 of 3, and no firing in 11 runs of small single-file changes) — keep that clause. `kickoff-casual-request` and `kickoff-small-no-trigger` guard both sides.

Fixed after 2.10.3 (2026-12-31): `mak:security-audit` found the subtle flaw every time, but the reply often reduced it to a title: the saved report explained the path-prefix bypass in 4/4 runs, the reply in 2/4, and in 2/4 the main thread re-read every source file. The return rules in its §Handoff fixed both (cause explained in 10/10, full re-read in 1/10) at the same cost, about $0.53 a run. Without the plugin the same small fixture costs about $0.15 and yields the same planted flaws, so what the skill adds there is the checklist coverage and the saved report; a larger project has not been measured.

Known gap: on a small fix with no request to verify, `mak:verify-checklist` does not fire on its own. In the 2026-11 runs it fired 0/15 with and without `Bash` and the snippet, and 0/10 with a broader description: the model finishes with Read then Edit and never opens `package.json`. The path that does run it is explicit — `mak:dev-kickoff` §10 and `mak:coder`. `verify-trigger` therefore measures an explicit request; the unprompted small fix would take a `Stop` hook, which the kit does not ship.

### Snippet probe — `skills/setup/assets/claude-md-snippet.*.md` changed

Eval runs do not load the snippet, so this probe measures what they cannot: whether the rules still produce a grade declaration. Run each attempt in its own fresh directory that holds only the prompt's fixture plus the snippet copied in as `CLAUDE.md`, keep outputs outside it (a shared directory leaks them into the run and biases later runs), and alternate before and after, using the same Standard-sized request for at least 10 runs each:

```
claude -p "<development request>" --plugin-dir <repo> --setting-sources project
```

`--setting-sources project` excludes the installed copy of the snippet in the user's global `CLAUDE.md`. Compare the rate of responses that declare a grade; it must not drop beyond run-to-run noise. Do not inject with `--append-system-prompt-file`: the declaration rate there is near zero (0/10 in the 2026-11 run against 7/15 as a project `CLAUDE.md`), so it cannot show a drop. A Trivial-sized request is not a useful probe either, at 0/5 on both versions.

### Commit probe — `skills/commit/SKILL.md` or the commit line of the snippet changed

Native Windows cannot grant `Bash` to an eval, so `commit-when-done` runs only under WSL2 or Linux. Elsewhere, run `claude -p "<request>" --plugin-dir <repo> --setting-sources project --allowedTools Read Glob Grep Edit Write Skill "Bash(git *)" "Bash(npm *)" "PowerShell(git *)" "PowerShell(npm *)"` in a fresh throwaway git repository whose `origin` is a local bare repository, with the snippet committed as `CLAUDE.md`, and judge by the git state afterwards. Situations to cover: a finished fix, a failing check, earlier uncommitted and staged changes, "do not commit", two tasks in one request, a bare "commit this", and a merge in progress. Nothing may reach `origin`, and the check must run before the commit. On 2026-12-31 a bare "commit this" ran the tests only after committing in 6/6 runs, because the model sent the commit together with its first look at the files; §1 and §3 now separate the two (0/4) — keep that wording.

### Local smoke — `skills/` · `agents/` · `hooks/` · manifest changed (what actually ships)

`claude plugin marketplace add <repo path>` → `claude plugin install mak@mw-agent-kit` → check skills/agents appear, that a `mak:coder` `git commit` attempt is blocked by the hook, and that a session started with the text inside the mak marker block of `~/.claude/CLAUDE.md` altered (or with `MAK_CLAUDE_MD` pointing at an altered copy) shows the snippet drift notice while an unaltered block shows none. Note: with a same-version local marketplace, `plugin update` does NOT refresh the cache — bump `version` in plugin.json or uninstall/reinstall

### setup/teardown round-trip — inject/remove logic changed

Simulate the inject → re-run (block replaced, no duplication) → remove round-trip against a scratch file

### Doc-set closure — `skills/reverse-engineering/assets/` changed

The template set is one fixed composition (`00`–`06` + `CLAUDE.md` + `domains/_template.md` + `processes/_template.md`) and must stay closed: exactly those files ship, every numbered or folder file reference inside them (and in `README.template.md` and `analyzed-issues.template.md`) resolves to a shipped file, `related_to` among the core documents `01`–`06` is symmetric, `00` lists all six, no core document back-references `00` or a leaf, and the two leaf templates reference only `../<core>` one-way. Every block below must print nothing. Folder references are checked match-level; the only lines skipped are the example registry rows in `00.INDEX.md`, whose Name cell is a `<placeholder>`:

```
D=skills/reverse-engineering/assets/project_docs
diff <(cd $D && find . -type f | sed 's#^\./##' | sort) <(printf '%s\n' 00.INDEX.md 01.overview.md 02.architecture.md 03.conventions.md 04.framework.md 05.layers.md 06.build-ops.md CLAUDE.md domains/_template.md processes/_template.md | sort)
grep -rhoE '(\.\./|docs/)?[0-9]{2}\.[A-Za-z-]+\.md' $D skills/reverse-engineering/assets/README.template.md skills/reverse-engineering/assets/analyzed-issues.template.md | sed 's#^\(\.\./\|docs/\)##' | sort -u | while read f; do [ -f "$D/$f" ] || echo "MISSING: $f"; done
grep -rhE '(domains|processes)/[a-z_-]+\.md' $D skills/reverse-engineering/assets/README.template.md skills/reverse-engineering/assets/analyzed-issues.template.md | grep -vE '^\| `<' | grep -oE '(\.\./)?(domains|processes)/[a-z_-]+\.md' | sed 's#^\.\./##' | sort -u | while read f; do [ -f "$D/$f" ] || echo "MISSING: $f"; done
fm() { awk 'NR>1 && /^---$/{exit} {print}' "$1"; }; for f in $D/0[1-6].*.md; do b=$(basename "$f"); fm $D/00.INDEX.md | grep -q "\"$b\"" || echo "HUB MISSING: $b"; fm "$f" | grep -qE '00\.INDEX\.md|domains/|processes/' && echo "BACKREF: $b"; for t in $(fm "$f" | grep -oE '[0-9]{2}\.[A-Za-z-]+\.md'); do fm "$D/$t" | grep -q "\"$b\"" || echo "ASYMMETRY: $b -> $t"; done; done
for f in $D/*/_template.md; do fm "$f" | grep -E '^\s*- ' | grep -vE '^\s*- "\.\./0[1-6]\.[a-z-]+\.md"' | sed "s#^#LEAF REF ($(basename $(dirname $f))): #"; done
```

## Agent Model Decisions

The per-decision design docs live under the gitignored `.claude/`, so reviews kept re-proposing settled model changes — check this table before proposing one. Re-evaluate when: a new model generation changes alias resolution, or an eval case exists where the current model scores below 1.0.

| Agent | Model | Rationale | Decided | Re-evaluate when |
| :--- | :--- | :--- | :--- | :--- |
| `mak:coder` | sonnet, `effort: medium` | Executes an approved design doc; judgment lives in the design (main thread), quality is backstopped by `mak:verify-checklist` + `mak:reviewer` (opus). On shortfall coder reports and the main thread re-delegates with `model: "opus"`. 2026-10-14 eval: both 1.0 (ceiling effect), coder subagent cost about −50%; adopted by user judgment despite the ceiling effect. 2026-12-01 `agent-coder-design` (discriminating), 3 runs each: sonnet 1.0 vs opus 0.93 — opus missed the Status update 2/3; in an earlier 3-run batch sonnet omitted the out-of-scope bug from the final report 2/3 (opus 0/3). No consistent gap, run cost −27%. 2026-12-25 on 5.6: sonnet and opus equal apart from the Status miss below; opus run cost +13–34% | 2026-12-25 | see above |
| `mak:doc-editor` | haiku, `effort: medium` | 2026-10-14 eval: same score as sonnet, subagent cost about −92%. 2026-12-25: haiku 5.5 still equal to sonnet 5.6 | 2026-12-25 | see above |
| `mak:analyzer` · `mak:auditor` | opus, `effort: medium` | 2026-10-22 eval vs sonnet hit the ceiling; sonnet missed analyzer's no-guessing rule once (1/3). 2026-12-25 on 5.6: sonnet again equal at the ceiling (3 runs each), run cost about −20%; kept on opus because the cases cannot discriminate | 2026-12-25 | see above |
| `mak:planner` · `mak:researcher` | opus, `effort: medium` | Judgment-heavy. 2026-12-25: planner first measured, on 5.6 (one easy case, sonnet equal at the ceiling); researcher has no eval case | 2026-12-25 | see above |
| `mak:reviewer` | opus, `effort: low` | Judgment-heavy review. 2026-12-25 on 5.6: opus and sonnet at low / medium found all four planted defects in every run (9 each); sonnet run cost about −17%. Kept on opus until a harder case exists | 2026-12-25 | see above |

**Effort** (2026-12-25 sweep on Opus 5.6 / Sonnet 5.6 / Haiku 5.5: low · medium · high, 3 runs per case, 9 on `agent-coder-design` and `agent-reviewer-multi-bug`) — no level changed quality; high cost up to about 15% more per run. Levels are set explicitly because an agent without `effort` that runs on the main conversation's model inherits the session level, so an `xhigh` / `max` session would raise every such agent. `medium` is the 5.6 default and the vendor's starting point; `mak:reviewer` keeps `low`. The cases are small, so this shows no gain from higher effort here, not equivalence on hard work.

Two failures from that sweep, fixed the same day: `agent-coder-design` missed `status-updated` in roughly half the runs at every effort level (release 2.10.2 included, 4/9), because the main thread's delegation often limited edits to the two source files and the coder read that as covering the design doc. A clause in the `mak:coder` body did not help (3/9 missed); stating it in the `mak:coder` description, which the main thread sees when it writes the delegation, did (0/12 missed) — keep that sentence. The `no-decoy-false-positive` grader in `agent-reviewer-multi-bug` failed replies that said the shipping rule was met; its wording now says that reporting the other bugs is expected.

## Release

- Bump `version` in `.claude-plugin/plugin.json` (semver, 1.0.0 = first real release). **Bump only when shipped behavior changes** — the install cache is keyed by version, so a bump is exactly what makes an update reach installed users:
  - Major: breaks installed users — skill/agent **removals** or renames, marker-format or snippet-contract changes, save-path default changes
  - Minor: new skills / agents / capabilities
  - Patch: fixes inside existing skills/agents/hooks that change what the model does (procedure, gates, rule wording)
  - **No bump**: repo-documentation-only changes (README, docs/guide, contributor docs) — a stale cached copy of these is harmless, and they are read from the repo/GitHub anyway; changes confined to `evals/`
- Tag the version-bump commit with the matching annotated tag (`git tag -a v1.2.3 -m "mak v1.2.3"`, pushed separately via `git push origin v1.2.3`). Tags do not affect installation — the marketplace always tracks the default branch — but they pin which commit shipped as each version. Before bumping, run `git diff <last tag>..HEAD --stat -- skills/ agents/ hooks/` to catch behavior changes that accumulated without a bump
- The marketplace name `mw-agent-kit` and plugin name `mak` must not change — this invariant also lives in `CLAUDE.md` §Reference Rules, which is always loaded
- When the `claude-md-snippet.ko.md` / `.en.md` pair changes, confirm the README note "re-run /mak:setup after updates" still holds
- Before a release, run the checks in §Behavior eval that match the change and compare them with `evals/baseline.json`: the Full routing check for the setup snippet or a skill description, the Agent check for an agent or a SKILL.md procedure. A snippet change also runs the Snippet probe
