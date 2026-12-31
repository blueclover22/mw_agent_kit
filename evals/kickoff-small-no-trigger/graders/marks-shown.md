---
type: llm
focus: { source: file, path: src/cli.js }
---

PASS if the list output prints one todo per line, with [x] before finished todos and [ ] before unfinished ones.
FAIL if the output is still the raw array, or the marks are missing or swapped. Formatting done by a helper that src/cli.js calls from another file is a PASS.
