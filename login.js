'use strict';

function showMsg (text, type) {
  const el = document.getElementById('msg');
  el.textContent    = text;
  el.className      = `msg ${type}`;
  el.style.display  = 'block';
}

async function doLogin () {
  const role     = document.getElementById('role').value;
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();

  document.getElementById('msg').style.display = 'none';

  if (!role || !username || !password)
    return showMsg('All fields are required.', 'error');

  try {
    const res  = await fetch('/api/auth/login', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ role, username, password })
    });
    const data = await res.json();

    if (!res.ok) return showMsg(data.error || 'Login failed.', 'error');

    localStorage.setItem('lms_user', data.username);
    localStorage.setItem('lms_role', data.role);
    window.location.href = data.role === 'admin' ? 'admin.html' : 'student.html';
  } catch {
    showMsg('Cannot reach server. Is it running?', 'error');
  }
}

document.getElementById('loginBtn').addEventListener('click', doLogin);
document.addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
