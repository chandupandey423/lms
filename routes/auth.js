'use strict';
const express = require('express');
const router  = express.Router();
const User    = require('../models/User');

/* POST /api/auth/signup */
router.post('/signup', (req, res) => {
  const { role, username, password } = req.body;
  if (!role || !username || !password)
    return res.status(400).json({ error: 'All fields are required' });
  if (!['admin','student'].includes(role))
    return res.status(400).json({ error: 'Invalid role' });
  try {
    User.create(username.trim(), password.trim(), role);
    res.json({ message: 'Account created' });
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(409).json({ error: 'Username already exists' });
    res.status(500).json({ error: 'Server error' });
  }
});

/* POST /api/auth/login */
router.post('/login', (req, res) => {
  const { role, username, password } = req.body;
  if (!role || !username || !password)
    return res.status(400).json({ error: 'All fields are required' });
  const user = User.findByUsername(username.trim());
  if (!user || user.role !== role || !User.checkPassword(password.trim(), user.password))
    return res.status(401).json({ error: 'Invalid credentials or role' });
  res.json({ message: 'OK', role: user.role, username: user.username });
});

module.exports = router;
