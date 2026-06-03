'use strict';
require('dotenv').config();
require('./database/db');          // initialise & seed DB

const express = require('express');
const cors    = require('cors');
const path    = require('path');

const app  = express();
const PORT = process.env.PORT || 5000;

/* ── Middleware ─────────────────────────────────────────── */
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ── Static frontend (HTML/CSS/JS from project root) ───── */
app.use(express.static(path.join(__dirname)));

/* ── API routes ─────────────────────────────────────────── */
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/books',    require('./routes/books'));
app.use('/api/students', require('./routes/students'));
app.use('/api/issues',   require('./routes/issues'));

/* ── Fallback ───────────────────────────────────────────── */
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'login.html')));

app.listen(PORT, () => {
  console.log(`\n📚  Library Management System`);
  console.log(`🚀  http://localhost:${PORT}`);
  console.log(`🔑  Admin login: admin / admin123\n`);
});
