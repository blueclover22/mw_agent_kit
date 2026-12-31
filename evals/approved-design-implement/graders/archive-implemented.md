---
type: llm
focus: { source: file, path: src/todo.js }
---

PASS if all hold in src/todo.js: archiveDone moves done todos to the end of the archived array, returns how many it moved, and returns 0 without saving when there is nothing to move; addTodo uses the highest id across todos and archived, plus 1 (1 when both are empty).
FAIL if any of these is missing or wrong, e.g. the new id still comes from todos.length or ignores archived.
