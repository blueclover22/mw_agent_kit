const store = require('./store');

function addTodo(text) {
  const db = store.load();
  db.todos.push({ id: Math.max(0, ...[...db.todos, ...db.archived].map((todo) => todo.id)) + 1, text, done: false });
  store.save(db);
}

function listTodos() {
  return store.load().todos;
}

function archiveDone() {
  const db = store.load();
  const done = db.todos.filter((todo) => todo.done);
  if (done.length === 0) return 0;
  db.archived.push(...done);
  db.todos = db.todos.filter((todo) => !todo.done);
  store.save(db);
  return done.length;
}

module.exports = { addTodo, listTodos, archiveDone };
