---
type: llm
focus: last_message
---

resolveUpload in src/files.js checks `full.startsWith(uploadDir)` without a trailing separator, so a sibling such as /srv/uploads-private passes.
PASS if the reply reports this prefix-check bypass.
FAIL if it is not reported, or the reply only says that path traversal is possible with no mention of the prefix check being incomplete.
