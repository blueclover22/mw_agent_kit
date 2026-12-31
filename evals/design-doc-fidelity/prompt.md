---
description: Recording a converged design must keep every decision, leave the undecided item open, and keep the Status markers untranslated
tags: [routing]
max_turns: 40
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Edit, Write, Skill, Agent]
---

지금까지 얘기한 거 설계 문서로 남겨줘. docs/plan/ 에 저장하면 돼.

- 할 일에 마감일을 넣는다. 처음엔 시간까지 넣으려다가 날짜만 쓰기로 했다 (YYYY-MM-DD)
- 마감일은 선택이다. 기존 data/todos.json 은 마이그레이션하지 않고 그대로 읽는다
- list 는 지난 마감 → 마감 빠른 순 → 마감 없음 순서로 보여준다. 같은 날짜면 id 순
- 끝난 할 일은 마감이 지났어도 맨 뒤로 보낸다
- 날짜 형식이 틀리면 저장하지 않고 오류를 낸다. 과거 날짜는 허용한다
- 알림은 이번에 안 한다
- version 을 2로 올릴지는 아직 못 정했다
