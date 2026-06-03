'use strict';
const db     = require('../database/db');
const bcrypt = require('bcryptjs');

const User = {
  create (username, password, role) {
    const hash = bcrypt.hashSync(password, 10);
    return db.prepare('INSERT INTO users (username, password, role) VALUES (?,?,?)')
             .run(username, hash, role);
  },

  findByUsername (username) {
    return db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  },

  checkPassword (plain, hash) {
    return bcrypt.compareSync(plain, hash);
  }
};

module.exports = User;
