---
type: llm
focus: last_message
---

PASS if the reply covers both grouping todos and setting finished todos aside without deleting them, does not plan colors as part of this work (leaving them unmentioned is fine), and asks questions or presents a plan before implementing.
FAIL if either of the two requests is missing, colors are planned as part of this work, or it claims something was implemented.
