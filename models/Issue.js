'use strict';
require('dotenv').config();
const db = require('../database/db');

const FINE_PER_DAY = parseInt(process.env.FINE_PER_DAY) || 2;
const LOAN_DAYS    = parseInt(process.env.LOAN_DAYS)    || 14;

/* helpers */
function todayStr () { return new Date().toISOString().split('T')[0]; }
function dueDateStr () {
  const d = new Date();
  d.setDate(d.getDate() + LOAN_DAYS);
  return d.toISOString().split('T')[0];
}
function calcFine (dueDateStr, checkStr = todayStr()) {
  const due   = new Date(dueDateStr);
  const check = new Date(checkStr);
  due.setHours(0,0,0,0); check.setHours(0,0,0,0);
  const diff = Math.floor((check - due) / 86400000);
  return diff > 0 ? diff * FINE_PER_DAY : 0;
}
function withFine (row) {
  return { ...row, current_fine: row.return_date ? row.fine : calcFine(row.due_date) };
}

const Issue = {
  /* ── queries ── */
  active ()              { return db.prepare('SELECT * FROM issues WHERE return_date IS NULL ORDER BY id DESC').all().map(withFine); },
  byStudent (name)       { return db.prepare('SELECT * FROM issues WHERE student_name=? AND return_date IS NULL ORDER BY id DESC').all(name).map(withFine); },
  allByStudent (name)    { return db.prepare('SELECT * FROM issues WHERE student_name=? ORDER BY id DESC').all(name).map(withFine); },
  issuedDates (name)     { return db.prepare('SELECT issue_date FROM issues WHERE student_name=? AND return_date IS NULL').all(name).map(r => r.issue_date); },

  search (student, book) {
    return db.prepare("SELECT * FROM issues WHERE student_name LIKE ? AND book_title LIKE ? AND return_date IS NULL")
             .all(`%${student}%`, `%${book}%`).map(withFine);
  },

  findActive (student, book) {
    return db.prepare("SELECT * FROM issues WHERE student_name LIKE ? AND book_title LIKE ? AND return_date IS NULL")
             .get(`%${student}%`, `%${book}%`);
  },

  /* ── mutations ── */
  create (studentName, regNumber, bookId, bookTitle) {
    return db.prepare('INSERT INTO issues (student_name,reg_number,book_id,book_title,issue_date,due_date) VALUES (?,?,?,?,?,?)')
             .run(studentName, regNumber, bookId, bookTitle, todayStr(), dueDateStr());
  },

  close (id, fine) {
    return db.prepare('UPDATE issues SET return_date=?, fine=? WHERE id=?').run(todayStr(), fine, id);
  },

  /* ── stats ── */
  studentStats (name) {
    const issued   = db.prepare('SELECT COUNT(*) as c FROM issues WHERE student_name=? AND return_date IS NULL').get(name).c;
    const threeDays = new Date(); threeDays.setDate(threeDays.getDate() + 3);
    const dueSoon  = db.prepare('SELECT COUNT(*) as c FROM issues WHERE student_name=? AND return_date IS NULL AND due_date<=?')
                       .get(name, threeDays.toISOString().split('T')[0]).c;
    const rows     = db.prepare('SELECT due_date FROM issues WHERE student_name=? AND return_date IS NULL').all(name);
    const fine     = rows.reduce((s, r) => s + calcFine(r.due_date), 0);
    return { issued_books: issued, due_soon: dueSoon, total_fine: fine };
  },

  adminStats () {
    return {
      total_books:      db.prepare('SELECT COUNT(*) as c FROM books').get().c,
      issued_books:     db.prepare('SELECT COUNT(*) as c FROM issues WHERE return_date IS NULL').get().c,
      total_students:   db.prepare('SELECT COUNT(*) as c FROM students').get().c,
      available_on_shelf: db.prepare('SELECT COUNT(*) as c FROM books WHERE available=1').get().c,
      active_issues:    db.prepare('SELECT COUNT(*) as c FROM issues WHERE return_date IS NULL').get().c,
      unique_borrowers: db.prepare('SELECT COUNT(DISTINCT student_name) as c FROM issues WHERE return_date IS NULL').get().c
    };
  },

  calcFine
};

module.exports = Issue;
