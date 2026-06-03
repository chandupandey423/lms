'use strict';
const Database = require('better-sqlite3');
const bcrypt   = require('bcryptjs');
const path     = require('path');

const DB_FILE = path.join(__dirname, 'library.db');
const db      = new Database(DB_FILE);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

/* ── Schema ────────────────────────────────────────────── */
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    username   TEXT    UNIQUE NOT NULL,
    password   TEXT    NOT NULL,
    role       TEXT    NOT NULL CHECK(role IN ('admin','student')),
    created_at TEXT    DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS books (
    id         INTEGER PRIMARY KEY,
    title      TEXT    NOT NULL,
    author     TEXT    NOT NULL,
    available  INTEGER DEFAULT 1,
    created_at TEXT    DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS students (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    reg_number TEXT    UNIQUE NOT NULL,
    created_at TEXT    DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS issues (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    student_name TEXT    NOT NULL,
    reg_number   TEXT    NOT NULL,
    book_id      INTEGER NOT NULL,
    book_title   TEXT    NOT NULL,
    issue_date   TEXT    NOT NULL,
    due_date     TEXT    NOT NULL,
    return_date  TEXT,
    fine         REAL    DEFAULT 0,
    FOREIGN KEY (book_id) REFERENCES books(id)
  );
`);

/* ── Seed default admin ─────────────────────────────────── */
const exists = db.prepare("SELECT id FROM users WHERE username = 'admin'").get();
if (!exists) {
  const hash = bcrypt.hashSync('admin123', 10);
  db.prepare("INSERT INTO users (username, password, role) VALUES (?,?,?)")
    .run('admin', hash, 'admin');
  console.log('✅  Default admin created  →  admin / admin123');
}

module.exports = db;
