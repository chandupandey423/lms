'use strict';
const express = require('express');
const router  = express.Router();
const Book    = require('../models/Book');

router.get('/',          (req, res) => res.json(Book.all()));
router.get('/available', (req, res) => res.json(Book.available()));
router.get('/next-id',   (req, res) => res.json({ next_id: Book.nextId(), count: Book.count() }));

router.post('/', (req, res) => {
  const { title, author, id } = req.body;
  if (!title || !author) return res.status(400).json({ error: 'Title and author required' });
  try {
    const r    = Book.create(title.trim(), author.trim(), id ? parseInt(id) : null);
    const book = Book.byId(r.lastInsertRowid);
    res.json(book);
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(409).json({ error: 'Book ID already exists' });
    res.status(500).json({ error: e.message });
  }
});

router.delete('/:id', (req, res) => {
  Book.remove(parseInt(req.params.id));
  res.json({ message: 'Deleted' });
});

module.exports = router;
