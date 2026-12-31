// Check that the LLM judge agrees with known verdicts: applies the real grader rubrics in evals/
// to the samples in scripts/judge-samples/ and prints every disagreement.
//   node scripts/judge-calibration.mjs [judge-model]
// Each sample becomes a throwaway eval case whose fixture writes the sample to a file, because
// `claude plugin eval` is the only way to run the same judge prompt. Exits 1 under 90% agreement.
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const judge = process.argv[2] ?? 'claude-haiku-5-5';
const samples = JSON.parse(readFileSync(join(root, 'scripts/judge-samples/expect.json'), 'utf8'));
const work = mkdtempSync(join(tmpdir(), 'mak-judge-'));

try {
  mkdirSync(join(work, '.claude-plugin'));
  writeFileSync(join(work, '.claude-plugin/plugin.json'), '{"name":"judge-calibration","version":"0.0.0"}');
  samples.forEach((s, i) => {
    const dir = join(work, 'evals', `s${i}`);
    mkdirSync(join(dir, 'graders'), { recursive: true });
    const file = s.file === 'last_message' ? 'reply.md' : s.file;
    const text = readFileSync(join(root, 'scripts/judge-samples', s.sample), 'utf8');
    writeFileSync(join(dir, 'case.yaml'), `schema_version: "1.1"\nname: s${i}\ncontext:\n  scaffold_script: fixture.sh\n`);
    writeFileSync(join(dir, 'fixture.sh'), `mkdir -p "$(dirname '${file}')"\ncat > '${file}' <<'SAMPLE_EOF'\n${text}SAMPLE_EOF\n`);
    writeFileSync(join(dir, 'prompt.md'), '---\nmax_turns: 1\n---\n\nReply with OK.\n');
    for (const grader of Object.keys(s.expect)) {
      const rubric = readFileSync(join(root, 'evals', s.case, 'graders', `${grader}.md`), 'utf8').split(/^---\r?$/m).slice(2).join('---');
      writeFileSync(join(dir, 'graders', `${grader}.md`), `---\ntype: llm\nfocus: { source: file, path: ${file} }\n---\n${rubric}`);
    }
  });
  const out = join(work, 'out');
  const run = spawnSync('claude', ['plugin', 'eval', work, '--runs', '1', '--ablation', 'none', '--scaffold', '--no-publish',
    '--trust-plugin', '--model', 'claude-haiku-5-5', '--judge-model', judge, '-j', '4', '--max-cost-usd', '3', '--output-dir', out],
  { encoding: 'utf8' });
  let result;
  try {
    result = JSON.parse(readFileSync(join(out, 'aggregate-result.json'), 'utf8'));
  } catch {
    throw new Error(`eval did not finish:\n${run.error ?? ''}${run.stdout}${run.stderr}`);
  }
  let total = 0;
  let agreed = 0;
  samples.forEach((s, i) => {
    const graders = result.cases.find((c) => c.name === `s${i}`)?.arms.with[0].graders ?? [];
    for (const [name, expected] of Object.entries(s.expect)) {
      const g = graders.find((x) => x.name === name);
      total += 1;
      if (g?.passed === expected) agreed += 1;
      else console.log(`DISAGREE ${s.sample} ${name}: expected ${expected ? 'PASS' : 'FAIL'}, ${g?.explanation ?? 'not graded'}`);
    }
  });
  console.log(`${judge}: ${agreed}/${total} agree, $${result.costUsd.toFixed(2)}`);
  process.exitCode = agreed / total >= 0.9 ? 0 : 1;
} finally {
  rmSync(work, { recursive: true, force: true });
}
