# 📚 Library Management System

A full-stack Library Management System built with **Node.js**, **Express**, **SQLite** (better-sqlite3), and plain **HTML / CSS / JavaScript**.

---

## Project Structure

```
library-management-system/
├── database/
│   └── db.js               ← SQLite init, schema creation, default seed
├── models/
│   ├── User.js             ← User CRUD + bcrypt password hashing
│   ├── Book.js             ← Book CRUD
│   ├── Student.js          ← Student roster CRUD
│   └── Issue.js            ← Issue/return logic + fine calculation
├── routes/
│   ├── auth.js             ← POST /api/auth/login  & /signup
│   ├── books.js            ← GET/POST/DELETE /api/books
│   ├── students.js         ← GET/POST/DELETE /api/students
│   └── issues.js           ← GET/POST /api/issues  & return/stats
├── admin.html              ← Admin dashboard
├── admin.css
├── admin.js
├── login.html              ← Login page
├── login.css
├── login.js
├── signup.html             ← Sign-up page
├── signup.js               ← (reuses login.css)
├── student.html            ← Student dashboard
├── student.css
├── student.js
├── server.js               ← Express entry point
├── package.json
├── .env
└── .gitignore
```

---

## Requirements

- **Node.js v16+** and **npm**

---

## Setup & Run

### 1. Install dependencies
```bash
npm install
```

### 2. Start the server
```bash
node server.js
```

Or with auto-restart on file changes (dev mode):
```bash
npm run dev
```

### 3. Open in browser
```
http://localhost:5000
```

---

## Default Admin Account

| Field    | Value    |
|----------|----------|
| Role     | Admin    |
| Username | admin    |
| Password | admin123 |

Create more accounts via the **Sign Up** page.

---

## Features

### 👩‍💼 Admin
| Feature | Description |
|---------|-------------|
| Dashboard | Live stats: total books, issued, available, students, active issues, unique borrowers |
| Add Book | Auto-increment ID or custom ID; book title + author |
| View Books | Search/filter catalog; delete books; availability badge |
| Issue Book | Student name autocomplete, book title autocomplete |
| Return Book | Search active issues live; auto fine calculation |
| Manage Students | Add / remove students from roster |
| View Reports | Summary stats |

### 🎓 Student
| Feature | Description |
|---------|-------------|
| Dashboard | Issued count, due-soon alert, total fine |
| View Books | Browse / search available books |
| Issued Books | See active issues + calendar with issue dates |
| Return Book | Self-service return |
| View Fines | Current outstanding fine |

---

## Fine Policy
- Loan period: **14 days** (configurable in `.env`)
- Fine rate: **₹2 per day** overdue (configurable in `.env`)
- Fines are calculated and stored on return

---

## Environment Variables (`.env`)

```
PORT=5000
FINE_PER_DAY=2
LOAN_DAYS=14
```
