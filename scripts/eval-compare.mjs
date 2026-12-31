// Summarize `claude plugin eval` results into a committed baseline, or compare results with it.
//   node scripts/eval-compare.mjs summarize <aggregate-result.json...> > evals/baseline.json
//   node scripts/eval-compare.mjs compare evals/baseline.json <aggregate-result.json...>
// compare exits 1 when any grader's pass rate fell. It reads every grader, including the
// skill-fired ones a with-without run leaves out of the score. Both modes reject incomplete results
// (cost ceiling hit, errored or missing runs, skipped judge graders). A case in several results
// counts once, from the last file, so a re-measured case can be appended to the full run.
import { readFileSync } from 'node:fs';

const COST_TIME_LIMIT = 1.2;
const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

function summarize(paths) {
  const meta = {};
  const runs = {};
  for (const path of paths) {
    const r = read(path);
    if (r.partial) throw new Error(`${path}: partial result`);
    const seen = {
      plugin: r.suite.plugins?.[0]?.version ?? null,
      model: r.suite.modelOverride ?? null,
      judge: r.suite.judgeModel ?? null,
      claude: r.claudeVersion,
    };
    for (const [key, value] of Object.entries(seen)) {
      if (key in meta && meta[key] !== value) {
        throw new Error(`${path}: ${key} is ${value}, other results have ${meta[key]}`);
      }
      meta[key] = value;
    }
    meta.date = r.startedAt.slice(0, 10);
    for (const c of r.cases) {
      const done = c.arms.with ?? [];
      if (!done.length || done.some((run) => run.error || run.skippedPaidGraders)) {
        throw new Error(`${path}: ${c.name} has errored, missing, or partly graded runs`);
      }
      runs[c.name] = done;
    }
  }
  const cases = {};
  for (const name of Object.keys(runs).sort()) {
    const graders = {};
    for (const run of runs[name]) {
      for (const g of run.graders ?? []) {
        const [passed, total] = graders[g.name] ?? [0, 0];
        graders[g.name] = [passed + (g.passed ? 1 : 0), total + 1];
      }
    }
    cases[name] = {
      runs: runs[name].length,
      costUsd: Number(mean(runs[name].map((run) => run.costUsd ?? 0)).toFixed(3)),
      seconds: Math.round(mean(runs[name].map((run) => run.durationSeconds ?? 0))),
      graders,
    };
  }
  return { ...meta, cases };
}

function compare(base, now) {
  const failures = [];
  const warnings = [];
  for (const key of ['model', 'judge']) {
    if (base[key] !== now[key]) warnings.push(`${key} differs: ${base[key]} -> ${now[key]}`);
  }
  for (const [name, c] of Object.entries(now.cases)) {
    const b = base.cases[name];
    if (!b) {
      warnings.push(`${name}: not in the baseline`);
      continue;
    }
    for (const [grader, [passed, total]] of Object.entries(b.graders)) {
      const g = c.graders[grader];
      if (!g) failures.push(`${name}/${grader}: no longer graded`);
      else if (g[0] / g[1] < passed / total) failures.push(`${name}/${grader}: ${passed}/${total} -> ${g[0]}/${g[1]}`);
    }
    for (const [grader, [passed, total]] of Object.entries(c.graders)) {
      if (!b.graders[grader]) warnings.push(`${name}/${grader}: not in the baseline (${passed}/${total})`);
    }
    for (const key of ['costUsd', 'seconds']) {
      if (c[key] > b[key] * COST_TIME_LIMIT) warnings.push(`${name}: ${key} ${b[key]} -> ${c[key]}`);
    }
  }
  const skipped = Object.keys(base.cases).filter((name) => !now.cases[name]);
  if (skipped.length) warnings.push(`not run: ${skipped.join(', ')}`);
  console.log(`${base.plugin} -> ${now.plugin}`);
  for (const w of warnings) console.log(`WARN ${w}`);
  for (const f of failures) console.log(`FAIL ${f}`);
  if (!failures.length) console.log('OK');
  return failures.length ? 1 : 0;
}

const [mode, ...args] = process.argv.slice(2);
if (mode === 'summarize' && args.length) {
  console.log(JSON.stringify(summarize(args), null, 2).replace(/\[\s+(\d+),\s+(\d+)\s+\]/g, '[$1, $2]'));
} else if (mode === 'compare' && args.length > 1) {
  process.exitCode = compare(read(args[0]), summarize(args.slice(1)));
} else {
  console.error('usage: eval-compare.mjs summarize <result...> | compare <baseline> <result...>');
  process.exitCode = 2;
}
