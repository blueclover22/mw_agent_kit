#!/usr/bin/env bash
# Seed a tiny todo app whose README constraints rule out the usual notification designs and whose data model lacks a due date.
set -euo pipefail
mkdir -p src
printf 'function addTodo(list, text) {\n  list.push({ text, done: false });\n  return list;\n}\n\nfunction listTodos(list) {\n  return list;\n}\n\nmodule.exports = { addTodo, listTodos };\n' > src/todo.js
cat > README.md <<'EOF'
# Todo App

혼자 쓰는 오프라인 할 일 CLI. add / list 만 지원한다.

## 제약

- 네트워크를 쓰지 않는다. 외부 서비스로 데이터를 보내지 않는다
- 백그라운드 프로세스를 띄우지 않는다. 명령을 실행할 때만 동작한다
- 런타임 의존성을 추가하지 않는다
EOF
