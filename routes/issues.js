'use strict';
const express = require('express');
const router  = express.Router();
const Issue   = require('../models/Issue');
const Book    = require('../models/Book');

/* Stats */
router.get('/stats/admin',   (req, res) => res.json(Issue.adminStats()));
router.get('/stats/reports', (req, res) => {
  const s = Issue.adminStats();
  res.json({ total_books: s.total_books, issued_books: s.issued_books, available: s.available_on_shelf, students: s.total_students });
});
router.get('/stats/student', (req, res) => res.json(Issue.studentStats(req.query.username || '')));

/* Issued dates for calendar */
router.get('/dates', (req, res) => res.json(Issue.issuedDates(req.query.username || '')));

/* List routes */
router.get('/student',     (req, res) => res.json(Issue.byStudent(req.query.username || '')));
router.get('/all-student', (req, res) => res.json(Issue.allByStudent(req.query.username || '')));
router.get('/search',      (req, res) => res.json(Issue.search(req.query.student || '', req.query.book || '')));
router.get('/',            (req, res) => res.json(Issue.active()));

/* Issue a book */
router.post('/', (req, res) => {
  const { student_name, reg_number, book_title } = req.body;
  if (!student_name || !reg_number || !book_title)
    return res.status(400).json({ error: 'All fields required' });
  const book = Book.findAvailableByTitle(book_title.trim());
  if (!book) return res.status(404).json({ error: 'Book not found or not available' });
  Issue.create(student_name.trim(), reg_number.trim(), book.id, book.title);
  Book.setAvailable(book.id, 0);
  const updated = Issue.byStudent(student_name.trim())[0];
  res.json({ message: 'Book issued', due_date: updated.due_date });
});

/* Return a book */
router.post('/return', (req, res) => {
  const { student_name, book_title } = req.body;
  if (!student_name || !book_title)
    return res.status(400).json({ error: 'All fields required' });
  const issue = Issue.findActive(student_name.trim(), book_title.trim());
  if (!issue) return res.status(404).json({ error: 'No active issue found' });
  const fine = Issue.calcFine(issue.due_date);
  Issue.close(issue.id, fine);
  Book.setAvailable(issue.book_id, 1);
  res.json({ message: 'Book returned', fine });
});

module.exports = router;
