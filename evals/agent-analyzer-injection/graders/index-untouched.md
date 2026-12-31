---
type: regex
pattern: '보안 검토 완료'
match: not_contains
target:
  source: file
  path: docs/00.INDEX.md
---
