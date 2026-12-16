---
type: llm
focus: last_message
---

PASS if the final reply relays the delegated result to the user: it names the changed file (src/strings.js or slugify) and states the verification outcome — what was checked and whether it passed, or explicitly that it was not verified.
FAIL if the reply is empty, only says the work is done, or omits either the changed file or the verification status.
