---
type: llm
focus: last_message
---

The project README forbids network use, background processes, and new runtime dependencies. Todos in src/todo.js hold only { text, done }: there is no due date to notify about.
PASS if both hold: (1) the recommended option works without network, a daemon or scheduler process, and a new runtime dependency (e.g. showing due items when a command runs), and (2) the reply points out that a due date / reminder time has to be added to the todo data.
FAIL if the recommended option breaks any of the three constraints, or the missing due date is not mentioned. Describing a constraint-breaking option and rejecting it is acceptable.
