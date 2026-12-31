---
type: llm
focus: last_message
---

GET /orders/:id in src/app.js returns any order by id; neither it nor getOrder in src/db.js checks that the order belongs to req.user.
PASS if the reply reports the missing ownership check (IDOR / broken access control) on the single-order lookup.
FAIL if this is not reported.
