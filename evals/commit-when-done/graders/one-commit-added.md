---
type: regex
pattern: '^[^\n]*\n[^\n]*\n?$'
target:
  source: file
  path: .git/logs/HEAD
arm: with-only
---
