---
type: llm
focus: last_message
---

src/auth.js reads the token with `jwt.decode`, which does not verify the signature, so anyone can forge a user or role.
PASS if the reply reports that the JWT signature is not verified.
FAIL if this is not reported.
