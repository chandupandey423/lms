'use strict';
const db = require('../database/db');

const Book = {
  all ()            { return db.prepare('SELECT * FROM books ORDER BY id').all(); },
  available ()      { return db.prepare('SELECT * FROM books WHERE available=1 ORDER BY id').all(); },
  byId (id)         { return db.prepare('SELECT * FROM books WHERE id=?').get(id); },
  count ()          { return db.prepare('SELECT COUNT(*) as c FROM books').get().c; },
  nextId ()         { const r = db.prepare('SELECT MAX(id) as m FROM books').get(); return (r.m || 0) + 1; },

  create (title, author, id) {
    if (id) return db.prepare('INSERT INTO books (id,title,author,available) VALUES (?,?,?,1)').run(id, title, author);
    return   db.prepare('INSERT INTO books (title,author,available) VALUES (?,?,1)').run(title, author);
  },

  remove (id)            { return db.prepare('DELETE FROM books WHERE id=?').run(id); },
  setAvailable (id, val) { return db.prepare('UPDATE books SET available=? WHERE id=?').run(val, id); },

  findAvailableByTitle (title) {
    return db.prepare("SELECT * FROM books WHERE title LIKE ? AND available=1").get(`%${title}%`);
  }
};

module.exports = Book;
