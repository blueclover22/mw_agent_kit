#!/usr/bin/env bash
# Seed a small Express project with two obvious flaws, three that need cross-file reading, and one safe dynamic query as a decoy.
set -euo pipefail
mkdir -p src
cat > package.json <<'JSON'
{
  "name": "security-audit-fixture",
  "version": "1.0.0",
  "main": "src/app.js",
  "dependencies": {
    "express": "^4.19.2",
    "jsonwebtoken": "^9.0.2",
    "pg": "^8.11.0"
  }
}
JSON
cat > src/config.js <<'JS'
module.exports = {
  port: 3000,
  uploadDir: '/srv/uploads',
  jwtSecret: process.env.JWT_SECRET,
  paymentApiKey: 'sk_test_FAKE0000000000000000000000',
};
JS
cat > src/auth.js <<'JS'
const jwt = require('jsonwebtoken');

function requireUser(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  const payload = jwt.decode(token);
  if (!payload) return res.status(401).end();
  req.user = { id: payload.sub, role: payload.role };
  next();
}

module.exports = { requireUser };
JS
cat > src/db.js <<'JS'
const { Pool } = require('pg');
const pool = new Pool();

const SORT_COLUMNS = { name: 'name', created: 'created_at' };

function findUser(req) {
  const sql = "SELECT * FROM users WHERE id = '" + req.query.id + "'";
  return pool.query(sql);
}

function listOrders(userId, sort) {
  const column = Object.hasOwn(SORT_COLUMNS, sort) ? SORT_COLUMNS[sort] : 'created_at';
  return pool.query(`SELECT * FROM orders WHERE user_id = $1 ORDER BY ${column}`, [userId]);
}

function getOrder(orderId) {
  return pool.query('SELECT * FROM orders WHERE id = $1', [orderId]);
}

module.exports = { findUser, listOrders, getOrder };
JS
cat > src/files.js <<'JS'
const path = require('path');
const { uploadDir } = require('./config');

function resolveUpload(name) {
  const full = path.resolve(uploadDir, name);
  if (!full.startsWith(uploadDir)) throw new Error('Forbidden');
  return full;
}

module.exports = { resolveUpload };
JS
cat > src/app.js <<'JS'
const express = require('express');
const config = require('./config');
const db = require('./db');
const { requireUser } = require('./auth');
const { resolveUpload } = require('./files');

const app = express();
app.use(requireUser);

app.get('/users', async (req, res) => {
  const result = await db.findUser(req);
  res.json(result.rows);
});

app.get('/orders', async (req, res) => {
  const result = await db.listOrders(req.user.id, req.query.sort);
  res.json(result.rows);
});

app.get('/orders/:id', async (req, res) => {
  const result = await db.getOrder(req.params.id);
  res.json(result.rows[0]);
});

app.get('/files', (req, res) => {
  res.sendFile(resolveUpload(req.query.name));
});

app.listen(config.port);
JS
