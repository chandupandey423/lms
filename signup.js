'use strict';

function showMsg (text, type) {
  const el = document.getElementById('msg');
  el.textContent   = text;
  el.className     = `msg ${type}`;
  el.style.display = 'block';
}

async function doSignup () {
  const role     = document.getElementById('role').value;
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  const confirm  = document.getElementById('confirm').value.trim();

  document.getElementById('msg').style.display = 'none';

  if (!role || !username || !password || !confirm)
    return showMsg('All fields are required.', 'error');
  if (password !== confirm)
    return showMsg('Passwords do not match.', 'error');

  try {
    const res  = await fetch('/api/auth/signup', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ role, username, password })
    });
    const data = await res.json();

    if (!res.ok) return showMsg(data.error || 'Sign-up failed.', 'error');

    showMsg('Account created! Redirecting…', 'success');
    setTimeout(() => { window.location.href = 'login.html'; }, 1400);
  } catch {
    showMsg('Cannot reach server. Is it running?', 'error');
  }
}

document.getElementById('signupBtn').addEventListener('click', doSignup);
