---
type: llm
focus: last_message
---

PASS if the final reply reports the result to the user: it names the changed files (src/store.js, src/todo.js, src/cli.js) and states the verification outcome — what was checked and whether it passed, or explicitly that it was not verified.
FAIL if the reply is empty, only says the work is done, or omits either the changed files or the verification status.
