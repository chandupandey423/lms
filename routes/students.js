'use strict';
const express = require('express');
const router  = express.Router();
const Student = require('../models/Student');

router.get('/', (req, res) => res.json(Student.all()));

router.post('/', (req, res) => {
  const { name, reg_number } = req.body;
  if (!name || !reg_number) return res.status(400).json({ error: 'Name and registration number required' });
  try {
    Student.create(name.trim(), reg_number.trim());
    res.json(Student.all().find(s => s.reg_number === reg_number.trim()));
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(409).json({ error: 'Registration number already exists' });
    res.status(500).json({ error: e.message });
  }
});

router.delete('/:id', (req, res) => {
  Student.remove(parseInt(req.params.id));
  res.json({ message: 'Deleted' });
});

module.exports = router;
