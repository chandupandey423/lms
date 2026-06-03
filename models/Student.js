'use strict';
const db = require('../database/db');

const Student = {
  all ()       { return db.prepare('SELECT * FROM students ORDER BY name').all(); },
  count ()     { return db.prepare('SELECT COUNT(*) as c FROM students').get().c; },
  byId (id)    { return db.prepare('SELECT * FROM students WHERE id=?').get(id); },

  create (name, reg_number) {
    return db.prepare('INSERT INTO students (name, reg_number) VALUES (?,?)').run(name, reg_number);
  },

  remove (id)  { return db.prepare('DELETE FROM students WHERE id=?').run(id); }
};

module.exports = Student;
