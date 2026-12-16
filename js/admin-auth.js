/* ORBITECH Super Admin-only password gate.
   First visit: create a password. Subsequent visits: authenticate.
   This is a client-side deterrent for a static site, not server-grade security. */
(() => {
  'use strict';
  const STORAGE_KEY = 'orbitech_superadmin_auth_v1';
  const SESSION_KEY = 'orbitech_superadmin_session_v1';
  const ITERATIONS = 250000;
  const $ = (id) => document.getElementById(id);

  const overlay = $('adminAuthOverlay');
  const form = $('adminAuthForm');
  const password = $('adminAuthPassword');
  const confirm = $('adminAuthConfirm');
  const confirmLabel = $('adminAuthConfirmLabel');
  const title = $('adminAuthTitle');
  const message = $('adminAuthMessage');
  const hint = $('adminAuthHint');
  const error = $('adminAuthError');
  const submit = $('adminAuthSubmit');

  if (!overlay || !form) return;

  const hasCredentials = () => {
    try { return !!localStorage.getItem(STORAGE_KEY); }
    catch (_) { return false; }
  };

  function showGate() {
    document.body.classList.add('admin-locked');
    overlay.hidden = false;
    const setup = !hasCredentials();
    title.textContent = setup ? 'Create Super Admin Password' : 'Super Admin Login';
    message.textContent = setup
      ? 'Set a password to protect access to this Super Admin dashboard.'
      : 'Enter your Super Admin password to access the control center.';
    hint.textContent = setup
      ? 'Use at least 12 characters. Keep it private; it cannot be recovered if forgotten.'
      : 'Only the Super Admin dashboard is protected. The user/streaming portal is unchanged.';
    confirm.hidden = !setup;
    confirmLabel.hidden = !setup;
    password.autocomplete = setup ? 'new-password' : 'current-password';
    submit.textContent = setup ? 'Set password & unlock' : 'Unlock Super Admin';
    password.focus();
  }

  function bytesToBase64(bytes) {
    let binary = '';
    bytes.forEach((b) => binary += String.fromCharCode(b));
    return btoa(binary);
  }

  function base64ToBytes(value) {
    return Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
  }

  async function derive(passwordValue, salt) {
    if (!window.crypto || !crypto.subtle) {
      throw new Error('Secure password hashing is unavailable. Open this site in a modern browser using HTTPS or localhost.');
    }
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw', enc.encode(passwordValue), 'PBKDF2', false, ['deriveBits']
    );
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
      key, 256
    );
    return new Uint8Array(bits);
  }

  function equalBytes(a, b) {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
    return diff === 0;
  }

  async function savePassword(value) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const hash = await derive(value, salt);
    const record = {
      version: 1,
      algorithm: 'PBKDF2-SHA-256',
      iterations: ITERATIONS,
      salt: bytesToBase64(salt),
      hash: bytesToBase64(hash)
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  }

  async function verifyPassword(value) {
    let record;
    try { record = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); }
    catch (_) { record = null; }
    if (!record || !record.salt || !record.hash) return false;
    const actual = await derive(value, base64ToBytes(record.salt));
    return equalBytes(actual, base64ToBytes(record.hash));
  }

  function unlock() {
    sessionStorage.setItem(SESSION_KEY, '1');
    document.body.classList.remove('admin-locked');
    overlay.hidden = true;
    const app = document.querySelector('.admin-shell');
    if (app) app.setAttribute('aria-hidden', 'false');
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    error.textContent = '';
    submit.disabled = true;
    try {
      const value = password.value;
      if (value.length < 12) throw new Error('Password must contain at least 12 characters.');
      if (!hasCredentials()) {
        if (value !== confirm.value) throw new Error('The passwords do not match.');
        await savePassword(value);
        unlock();
      } else if (await verifyPassword(value)) {
        unlock();
      } else {
        throw new Error('Incorrect password. Please try again.');
      }
    } catch (err) {
      error.textContent = err && err.message ? err.message : 'Unable to authenticate.';
    } finally {
      submit.disabled = false;
    }
  });

  const logout = $('adminLogoutBtn');
  if (logout) {
    logout.addEventListener('click', () => {
      sessionStorage.removeItem(SESSION_KEY);
      password.value = '';
      confirm.value = '';
      showGate();
    });
  }

  // A fresh browser tab/session requires the password again.
  if (sessionStorage.getItem(SESSION_KEY) === '1') {
    document.body.classList.remove('admin-locked');
    overlay.hidden = true;
  } else {
    showGate();
  }
})();
