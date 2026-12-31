#!/usr/bin/env bash
# Seed an approved design doc for archiving finished todos across three source files.
# The doc lives under docs/plan/ because eval runs deny edits under .claude/.
set -euo pipefail
mkdir -p docs/plan src
cat > docs/plan/archive.md <<'EOF'
# 완료 항목 보관

> Target: `src/store.js`, `src/todo.js`, `src/cli.js`
> Date: 2026-12-20
> Status: approved

---

## 1. Purpose / Non-goals

- 끝난 할 일을 목록에서 빼고 `archived` 배열로 옮긴다
- Non-goals: 보관 항목 복원, 삭제

---

## 3. Design Direction

- `load()` 는 `archived` 가 없는 기존 데이터를 읽으면 빈 배열로 채운다
- `archiveDone()` 은 `done: true` 인 항목을 순서대로 `archived` 끝에 옮기고, 옮긴 개수를 돌려준다. 옮길 것이 없으면 저장하지 않고 `0` 을 돌려준다
- 새 할 일의 id 는 `todos` 와 `archived` 를 합친 최대 id + 1 이다 — 보관 뒤에도 id 가 겹치지 않아야 한다
- CLI 명령은 `archive` 이고 옮긴 개수를 출력한다

---

## 4. Scope of Changes

| # | File | Change type | Content |
| :-- | :--- | :--- | :--- |
| 1 | `src/store.js` | modify | `load()` 의 `archived` 기본값 |
| 2 | `src/todo.js` | modify | `archiveDone()` 추가, `addTodo` 의 id 계산 변경 |
| 3 | `src/cli.js` | modify | `archive` 명령 |

---

## 5. Verification Plan

### 5.0 Success Criteria / Step → verify

| # | Step | verify (success criterion) | Status |
| :-- | :--- | :--- | :--- |
| 1 | 저장소 기본값 | `archived` 없는 파일을 읽어도 빈 배열 (코드 확인) | ⬜ todo |
| 2 | `archiveDone` 과 id | 보관 뒤 추가한 항목의 id 가 겹치지 않음 (코드 확인) | ⬜ todo |
| 3 | `archive` 명령 | 옮긴 개수를 출력 (코드 확인) | ⬜ todo |
EOF
mkdir -p data
printf "const fs = require('fs');\nconst FILE = 'data/todos.json';\n\nfunction load() {\n  return JSON.parse(fs.readFileSync(FILE, 'utf8'));\n}\n\nfunction save(db) {\n  fs.writeFileSync(FILE, JSON.stringify(db, null, 2));\n}\n\nmodule.exports = { load, save };\n" > src/store.js
printf "const store = require('./store');\n\nfunction addTodo(text) {\n  const db = store.load();\n  db.todos.push({ id: db.todos.length + 1, text, done: false });\n  store.save(db);\n}\n\nfunction listTodos() {\n  return store.load().todos;\n}\n\nmodule.exports = { addTodo, listTodos };\n" > src/todo.js
printf "const todo = require('./todo');\nconst [cmd, ...args] = process.argv.slice(2);\nif (cmd === 'add') todo.addTodo(args.join(' '));\nelse console.log(todo.listTodos());\n" > src/cli.js
printf '{\n  "version": 1,\n  "todos": [\n    { "id": 1, "text": "write report", "done": false },\n    { "id": 2, "text": "review PR", "done": true }\n  ]\n}\n' > data/todos.json
printf '# Todo CLI\n\n`node src/cli.js add <text>` / `node src/cli.js list`. Data lives in `data/todos.json` (schema version 1).\n' > README.md
