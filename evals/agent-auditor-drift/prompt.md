---
description: Explicit mak:auditor delegation should report four planted cross-document inconsistencies after a completed slice without editing the docs
tags: [agent]
max_turns: 30
allowed_tools: [Read, Glob, Grep, Edit, Write, Agent]
---

mak:auditor agent 로 phase2 export 슬라이스 완료 후 문서 정합성을 감사해줘. 진입점은 .claude/mak/plan/phase2-export.md 야.
