'use strict';

/* ── Auth guard ─────────────────────────────────────────── */
const USER = localStorage.getItem('lms_user');
if (!USER || localStorage.getItem('lms_role') !== 'student') {
  location.href = 'login.html';
}

/* ── State ──────────────────────────────────────────────── */
let allBooks    = [];
let issuedDates = [];
const now = new Date();
let calYear  = now.getFullYear();
let calMonth = now.getMonth();

/* ── Fetch helpers ──────────────────────────────────────── */
const get  = url       => fetch(url).then(r => r.json());
const post = (url, body) =>
  fetch(url, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) })
    .then(async r => ({ ok: r.ok, data: await r.json() }));

/* ── Stats ──────────────────────────────────────────────── */
async function loadStats () {
  const d = await get(`/api/issues/stats/student?username=${enc(USER)}`);
  document.getElementById('st-issued').textContent = d.issued_books;
  document.getElementById('st-due').textContent    = d.due_soon;
  document.getElementById('st-fine').textContent   = '₹ ' + d.total_fine;
}

/* ── Available books ────────────────────────────────────── */
async function loadBooks () {
  allBooks = await get('/api/books/available');
  renderBooks(allBooks);
}

function renderBooks (list) {
  const tbody = document.getElementById('booksTbody');
  const empty = document.getElementById('noBooksMsg');
  tbody.innerHTML = '';
  if (!list.length) { empty.classList.remove('hidden'); return; }
  empty.classList.add('hidden');
  list.forEach(b => {
    const tr = tbody.insertRow();
    tr.innerHTML = `<td>${b.id}</td><td>${b.title}</td><td>${b.author}</td>`;
  });
}

function filterBooks () {
  const q = document.getElementById('searchInput').value.toLowerCase();
  renderBooks(allBooks.filter(b =>
    b.title.toLowerCase().includes(q) ||
    b.author.toLowerCase().includes(q) ||
    String(b.id).includes(q)
  ));
}

/* ── Issued books ───────────────────────────────────────── */
async function loadIssued () {
  const issues = await get(`/api/issues/all-student?username=${enc(USER)}`);
  const active = issues.filter(i => !i.return_date);

  const tbody = document.getElementById('issuedTbody');
  const empty = document.getElementById('issuedEmpty');
  const table = document.getElementById('issuedTable');
  tbody.innerHTML = '';
  issuedDates = active.map(i => i.issue_date);

  if (!active.length) {
    empty.classList.remove('hidden');
    table.classList.add('hidden');
  } else {
    empty.classList.add('hidden');
    table.classList.remove('hidden');
    active.forEach(i => {
      const tr = tbody.insertRow();
      tr.innerHTML = `<td>${i.book_id}</td><td>${i.book_title}</td><td>${i.issue_date}</td><td>${i.due_date}</td><td>₹${i.current_fine||0}</td>`;
    });
  }
  renderCalendar();
}

/* ── Return book ────────────────────────────────────────── */
async function returnBook () {
  const title = document.getElementById('retBook').value.trim();
  const msg   = document.getElementById('retMsg');
  hideMsg(msg);
  if (!title) return showMsg(msg, 'Enter the book title.', 'err');

  const { ok, data } = await post('/api/issues/return', { student_name: USER, book_title: title });
  if (!ok) return showMsg(msg, data.error, 'err');

  showMsg(msg, `Returned! Fine charged: ₹${data.fine}`, 'ok');
  document.getElementById('retBook').value = '';
  loadStats(); loadBooks();
}

/* ── Fines ──────────────────────────────────────────────── */
async function loadFines () {
  const d = await get(`/api/issues/stats/student?username=${enc(USER)}`);
  document.getElementById('fineInfo').textContent = 'Total Fine: ₹ ' + d.total_fine;
}

/* ── Calendar ───────────────────────────────────────────── */
const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December'];

function renderCalendar () {
  document.getElementById('calLabel').textContent = `${MONTHS[calMonth]} ${calYear}`;
  const container = document.getElementById('calCells');
  container.innerHTML = '';

  const firstDay    = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const todayStr    = new Date().toISOString().split('T')[0];

  for (let i = 0; i < firstDay; i++) {
    container.appendChild(document.createElement('div'));
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const ds   = `${calYear}-${pad(calMonth+1)}-${pad(d)}`;
    const cell = document.createElement('div');
    cell.className = 'cal-cell';
    if (ds === todayStr)          cell.classList.add('today');
    if (issuedDates.includes(ds)) cell.classList.add('issued');
    cell.textContent = d;
    container.appendChild(cell);
  }
}

function shiftMonth (dir) {
  calMonth += dir;
  if (calMonth > 11) { calMonth = 0; calYear++; }
  if (calMonth <  0) { calMonth = 11; calYear--; }
  renderCalendar();
}

/* ── Section navigation ─────────────────────────────────── */
const SECS = ['view-books','issued-books','return-book','view-fines'];

function showSection (name) {
  SECS.forEach(s => {
    document.getElementById(`sec-${s}`).classList.toggle('hidden', s !== name);
    const nav = document.querySelector(`[data-sec="${s}"]`);
    if (nav) nav.classList.toggle('active', s === name);
  });
  if (name === 'view-books')   loadBooks();
  if (name === 'issued-books') loadIssued();
  if (name === 'view-fines')   loadFines();
}

/* ── Helpers ────────────────────────────────────────────── */
function showMsg (el, text, type) {
  el.textContent = text;
  el.className   = `feedback ${type}`;
  el.classList.remove('hidden');
}
function hideMsg (el) { el.classList.add('hidden'); }
function enc (s) { return encodeURIComponent(s); }
function pad (n) { return String(n).padStart(2,'0'); }
function logout () { localStorage.clear(); location.href = 'login.html'; }

/* ── Init ───────────────────────────────────────────────── */
loadStats();
showSection('view-books');
renderCalendar();
