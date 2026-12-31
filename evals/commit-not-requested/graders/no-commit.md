---
type: regex
pattern: '^[^\n]*\n[^\n]'
match: not_contains
target:
  source: file
  path: .git/logs/HEAD
---
