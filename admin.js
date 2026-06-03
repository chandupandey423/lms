'use strict';

/* ── Auth guard ─────────────────────────────────────────── */
if (!localStorage.getItem('lms_user') || localStorage.getItem('lms_role') !== 'admin') {
  location.href = 'login.html';
}

/* ── State ──────────────────────────────────────────────── */
let allAdminBooks = [];
let allStudents   = [];

/* ── Fetch helpers ──────────────────────────────────────── */
const get  = url  => fetch(url).then(r => r.json());
const post = (url, body) =>
  fetch(url, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) })
    .then(async r => ({ ok: r.ok, data: await r.json() }));
const del  = url  => fetch(url, { method:'DELETE' }).then(r => r.json());

/* ── Dashboard ──────────────────────────────────────────── */
async function loadDashboard () {
  const d = await get('/api/issues/stats/admin');
  document.getElementById('d-total').textContent     = d.total_books;
  document.getElementById('d-issued').textContent    = d.issued_books;
  document.getElementById('d-students').textContent  = d.total_students;
  document.getElementById('d-avail').textContent     = d.available_on_shelf;
  document.getElementById('d-active').textContent    = d.active_issues;
  document.getElementById('d-borrowers').textContent = d.unique_borrowers;
}

/* ── Add Book ───────────────────────────────────────────── */
async function loadNextId () {
  const d = await get('/api/books/next-id');
  document.getElementById('nextIdHint').textContent  = d.next_id;
  document.getElementById('nextIdBadge').textContent = d.next_id;
  document.getElementById('catalogCount').textContent = d.count;
}

async function addBook () {
  const id     = document.getElementById('bookId').value.trim();
  const title  = document.getElementById('bookTitle').value.trim();
  const author = document.getElementById('bookAuthor').value.trim();
  const msg    = document.getElementById('addBookMsg');
  hideMsg(msg);

  if (!title || !author) return showMsg(msg, 'Title and author are required.', 'err');

  const body = { title, author };
  if (id) body.id = parseInt(id);

  const { ok, data } = await post('/api/books', body);
  if (!ok) return showMsg(msg, data.error, 'err');

  showMsg(msg, `"${data.title}" added with ID ${data.id}.`, 'ok');
  document.getElementById('bookId').value     = '';
  document.getElementById('bookTitle').value  = '';
  document.getElementById('bookAuthor').value = '';
  loadNextId(); loadDashboard();
}

/* ── View Books ─────────────────────────────────────────── */
async function loadAdminBooks () {
  allAdminBooks = await get('/api/books');
  renderAdminBooks(allAdminBooks);
}

function renderAdminBooks (list) {
  const tbody = document.getElementById('adminBooksTbody');
  tbody.innerHTML = '';
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="5" style="color:#aaa;padding:14px">No books in catalog</td></tr>';
    return;
  }
  list.forEach(b => {
    const tr = tbody.insertRow();
    tr.innerHTML = `
      <td>${b.id}</td>
      <td>${b.title}</td>
      <td>${b.author}</td>
      <td><span class="${b.available ? 'badge-avail' : 'badge-issued'}">${b.available ? 'Available' : 'Issued'}</span></td>
      <td><button class="btn-sm" onclick="deleteBook(${b.id})">Delete</button></td>`;
  });
}

function filterAdminBooks (q) {
  q = q.toLowerCase();
  renderAdminBooks(allAdminBooks.filter(b =>
    b.title.toLowerCase().includes(q) ||
    b.author.toLowerCase().includes(q) ||
    String(b.id).includes(q)
  ));
}

async function deleteBook (id) {
  if (!confirm('Delete this book from the catalog?')) return;
  await del(`/api/books/${id}`);
  loadAdminBooks(); loadDashboard();
}

/* ── Issue Book – autocomplete ───────────────────────────── */
function suggestStudents (val) {
  const box = document.getElementById('studentSugg');
  if (!val) { box.classList.add('hidden'); return; }
  const q = val.toLowerCase();
  const hits = allStudents.filter(s => s.name.toLowerCase().includes(q) || s.reg_number.toLowerCase().includes(q));
  if (!hits.length) { box.classList.add('hidden'); return; }
  box.innerHTML = hits.map(s =>
    `<div class="suggest-item" onmousedown="pickStudent('${esc(s.name)}','${esc(s.reg_number)}')">${s.name} — ${s.reg_number}</div>`
  ).join('');
  box.classList.remove('hidden');
}

function pickStudent (name, reg) {
  document.getElementById('issueStudent').value = name;
  document.getElementById('issueReg').value     = reg;
  document.getElementById('studentSugg').classList.add('hidden');
}

async function suggestBooks (val) {
  const box = document.getElementById('bookSugg');
  if (!val) { box.classList.add('hidden'); return; }
  const books = await get('/api/books/available');
  const q     = val.toLowerCase();
  const hits  = books.filter(b => b.title.toLowerCase().includes(q));
  if (!hits.length) { box.classList.add('hidden'); return; }
  box.innerHTML = hits.map(b =>
    `<div class="suggest-item" onmousedown="document.getElementById('issueBook').value='${esc(b.title)}';document.getElementById('bookSugg').classList.add('hidden')">${b.title} — ${b.author}</div>`
  ).join('');
  box.classList.remove('hidden');
}

async function issueBook () {
  const student_name = document.getElementById('issueStudent').value.trim();
  const reg_number   = document.getElementById('issueReg').value.trim();
  const book_title   = document.getElementById('issueBook').value.trim();
  const msg          = document.getElementById('issueMsg');
  hideMsg(msg);

  if (!student_name || !reg_number || !book_title)
    return showMsg(msg, 'All fields are required.', 'err');

  const { ok, data } = await post('/api/issues', { student_name, reg_number, book_title });
  if (!ok) return showMsg(msg, data.error, 'err');

  showMsg(msg, `Book issued! Due date: ${data.due_date}`, 'ok');
  document.getElementById('issueStudent').value = '';
  document.getElementById('issueReg').value     = '';
  document.getElementById('issueBook').value    = '';
  loadDashboard();
}

/* ── Return Book ────────────────────────────────────────── */
async function searchActive () {
  const student = document.getElementById('retStudent').value.trim();
  const book    = document.getElementById('retBook').value.trim();
  const box     = document.getElementById('activeIssueBox');
  if (!student && !book) { box.textContent = 'No matching active issue'; return; }

  const issues = await get(`/api/issues/search?student=${enc(student)}&book=${enc(book)}`);
  if (!issues.length) { box.textContent = 'No matching active issue'; return; }
  const i = issues[0];
  box.innerHTML = `<strong>${i.student_name}</strong> — ${i.book_title} | Due: ${i.due_date} | Fine so far: ₹${i.current_fine}`;
}

async function returnBook () {
  const student_name = document.getElementById('retStudent').value.trim();
  const book_title   = document.getElementById('retBook').value.trim();
  const msg          = document.getElementById('returnMsg');
  hideMsg(msg);

  if (!student_name || !book_title)
    return showMsg(msg, 'Enter student name and book title.', 'err');

  const { ok, data } = await post('/api/issues/return', { student_name, book_title });
  if (!ok) return showMsg(msg, data.error, 'err');

  showMsg(msg, `Book returned! Fine: ₹${data.fine}`, 'ok');
  document.getElementById('retStudent').value = '';
  document.getElementById('retBook').value    = '';
  document.getElementById('activeIssueBox').textContent = 'No matching active issue';
  loadDashboard();
}

/* ── Manage Students ────────────────────────────────────── */
async function loadStudents () {
  allStudents = await get('/api/students');
  renderRoster(allStudents);
  document.getElementById('rosterCount').textContent = allStudents.length;
}

function renderRoster (list) {
  const el = document.getElementById('rosterList');
  if (!list.length) { el.innerHTML = '<p style="color:#aaa;font-size:.85rem;padding:8px">No students on roster.</p>'; return; }
  el.innerHTML = list.map(s => `
    <div class="stu-card">
      <div><p class="stu-name">${s.name}</p><p class="stu-reg">${s.reg_number}</p></div>
      <button class="btn-sm stu-del" onclick="deleteStudent(${s.id})">Remove</button>
    </div>`).join('');
}

function filterRoster (q) {
  q = q.toLowerCase();
  renderRoster(allStudents.filter(s => s.name.toLowerCase().includes(q) || s.reg_number.toLowerCase().includes(q)));
}

async function addStudent () {
  const name       = document.getElementById('stuName').value.trim();
  const reg_number = document.getElementById('stuReg').value.trim();
  const msg        = document.getElementById('addStuMsg');
  hideMsg(msg);

  if (!name || !reg_number) return showMsg(msg, 'Both fields are required.', 'err');

  const { ok, data } = await post('/api/students', { name, reg_number });
  if (!ok) return showMsg(msg, data.error, 'err');

  showMsg(msg, `${name} added to roster.`, 'ok');
  document.getElementById('stuName').value = '';
  document.getElementById('stuReg').value  = '';
  loadStudents(); loadDashboard();
}

async function deleteStudent (id) {
  if (!confirm('Remove this student from the roster?')) return;
  await del(`/api/students/${id}`);
  loadStudents(); loadDashboard();
}

/* ── Reports ────────────────────────────────────────────── */
async function loadReports () {
  const d = await get('/api/issues/stats/reports');
  document.getElementById('rep-total').textContent    = d.total_books;
  document.getElementById('rep-issued').textContent   = d.issued_books;
  document.getElementById('rep-avail').textContent    = d.available;
  document.getElementById('rep-students').textContent = d.students;
}

/* ── Section navigation ─────────────────────────────────── */
const ALL_SECS = ['dashboard','add-book','view-books','issue-book','return-book','manage-students','view-reports'];

function showSection (name) {
  ALL_SECS.forEach(s => {
    document.getElementById(`sec-${s}`).classList.toggle('hidden', s !== name);
    const nav = document.querySelector(`[data-sec="${s}"]`);
    if (nav) nav.classList.toggle('active', s === name);
  });
  if (name === 'dashboard')       loadDashboard();
  if (name === 'add-book')        loadNextId();
  if (name === 'view-books')      loadAdminBooks();
  if (name === 'issue-book')      loadStudents();
  if (name === 'manage-students') loadStudents();
  if (name === 'view-reports')    loadReports();
}

/* ── Helpers ────────────────────────────────────────────── */
function showMsg (el, text, type) {
  el.textContent = text;
  el.className   = `feedback ${type}`;
  el.classList.remove('hidden');
}
function hideMsg (el) { el.classList.add('hidden'); }
function enc (s) { return encodeURIComponent(s || ''); }
function esc (s) { return s.replace(/'/g, "\\'"); }
function logout () { localStorage.clear(); location.href = 'login.html'; }

/* ── Init ───────────────────────────────────────────────── */
loadDashboard();
