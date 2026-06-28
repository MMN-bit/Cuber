
const API = 'http://localhost:5500/api';
const PAGE = window.AUTH_PAGE || 'en'; 
const isEN = PAGE === 'en';


window.learnedAlgorithms = new Set();

/* ── token helpers ───────────────────────────────────────────── */
function getToken() { return localStorage.getItem('av_token'); }
function setToken(t) { localStorage.setItem('av_token', t); }
function clearToken() { localStorage.removeItem('av_token'); }

/* ── HTTP helpers ────────────────────────────────────────────── */
async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers['Authorization'] = 'Bearer ' + token;
  const res = await fetch(API + path, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

/* ── Auth actions ────────────────────────────────────────────── */
async function register(email, password) {
  return apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

async function login(email, password) {
  const data = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setToken(data.token);
  return data;
}

function logout() {
  clearToken();
  window.learnedAlgorithms.clear();
  showAuthPanel();
}

/* ── Learned algorithm actions ───────────────────────────────── */
async function fetchLearnedKeys() {
  const keys = await apiFetch('/learned');
  window.learnedAlgorithms = new Set(keys);
  return window.learnedAlgorithms;
}

async function markLearned(algorithmKey) {
  await apiFetch('/learned', {
    method: 'POST',
    body: JSON.stringify({ algorithm_key: algorithmKey }),
  });
  window.learnedAlgorithms.add(algorithmKey);
}

async function unmarkLearned(algorithmKey) {
  await apiFetch('/learned/' + encodeURIComponent(algorithmKey), { method: 'DELETE' });
  window.learnedAlgorithms.delete(algorithmKey);
}

/* ── Dropdown tick helpers ───────────────────────────────────── */
function applyTickToOption(key, learned) {
  // Update both dropdowns (one will be empty on the other page — no-op)
  ['#algorithmSelect', '#algorithmSelectBG'].forEach(function(sel) {
    var $opt = $(sel + ' option[value="' + key + '"]');
    if (!$opt.length) return;
    var current = $opt.text();
    if (learned && !current.startsWith('✓ ')) {
      $opt.text('✓ ' + key);
    } else if (!learned && current.startsWith('✓ ')) {
      $opt.text(key);
    }
  });
}

function applyAllTicks() {
  window.learnedAlgorithms.forEach(function(key) {
    applyTickToOption(key, true);
  });
}

function getSelectedAlgorithmKey() {
  var $sel = $('#algorithmSelect').length ? $('#algorithmSelect') : $('#algorithmSelectBG');
  return $sel.val() || '';
}

function updateLearnButton() {
  var key = getSelectedAlgorithmKey();
  var $btn = $('#learnBtn');
  if (!key) {
    $btn.prop('disabled', true).text(isEN ? 'Mark as Learned' : 'Маркирай като научен');
    return;
  }
  $btn.prop('disabled', false);
  if (window.learnedAlgorithms.has(key)) {
    $btn.text(isEN ? '✓ Learned — Unmark' : '✓ Научен — Премахни');
    $btn.css('background', '#3a7d3a');
  } else {
    $btn.text(isEN ? 'Mark as Learned' : 'Маркирай като научен');
    $btn.css('background', '');
  }
}

function showAuthPanel() {
  document.getElementById('authOverlay').style.display = 'flex';
  document.getElementById('sidePanel').style.display = 'none';
}

function showAppPanel() {
  document.getElementById('authOverlay').style.display = 'none';
  document.getElementById('sidePanel').style.display = '';
}

function showAuthError(msg) {
  var el = document.getElementById('authError');
  if (el) { el.textContent = msg; el.style.display = 'block'; }
}

document.addEventListener('DOMContentLoaded', function() {

  var overlay = document.createElement('div');
  overlay.id = 'authOverlay';
  overlay.style.cssText = 'display:none;position:fixed;inset:0;background:#1a1a1a;z-index:9999;align-items:center;justify-content:center;';
  overlay.innerHTML =
    '<div style="background:#2a2a2a;padding:2rem;border-radius:8px;width:320px;color:#fff;font-family:sans-serif;">' +
      '<h2 style="margin:0 0 1.2rem">' + (isEN ? 'Login' : 'Вход') + '</h2>' +
      '<input id="authEmail" type="email" placeholder="' + (isEN ? 'Email' : 'Имейл') + '"' +
        ' style="width:100%;padding:.6rem;margin-bottom:.8rem;border-radius:4px;border:none;box-sizing:border-box;" />' +
      '<input id="authPassword" type="password" placeholder="' + (isEN ? 'Password' : 'Парола') + '"' +
        ' style="width:100%;padding:.6rem;margin-bottom:.4rem;border-radius:4px;border:none;box-sizing:border-box;" />' +
      '<p id="authError" style="display:none;color:#f66;font-size:.85rem;margin:.4rem 0;"></p>' +
      '<div style="display:flex;gap:.6rem;margin-top:.8rem;">' +
        '<button id="loginBtn" style="flex:1;padding:.6rem;border-radius:4px;border:none;background:#4a90e2;color:#fff;cursor:pointer;">' +
          (isEN ? 'Login' : 'Вход') +
        '</button>' +
        '<button id="registerBtn" style="flex:1;padding:.6rem;border-radius:4px;border:none;background:#555;color:#fff;cursor:pointer;">' +
          (isEN ? 'Register' : 'Регистрация') +
        '</button>' +
      '</div>' +
      '<div style="margin-top:.8rem;text-align:center;">' +
        '<a href="' + (isEN ? 'index.html' : 'indexbg.html') + '" style="color:#aaa;font-size:.85rem;text-decoration:none;">' +
          '← ' + (isEN ? 'Back to main page' : 'Назад към началната страница') +
        '</a>' +
      '</div>' +
    '</div>';
  document.body.appendChild(overlay);

  var learnRow = document.createElement('div');
  learnRow.className = 'panelRow';
  learnRow.innerHTML =
    '<button id="learnBtn" type="button" disabled style="width:100%;">' +
      (isEN ? 'Mark as Learned' : 'Маркирай като научен') +
    '</button>';
  var runBtn = document.getElementById('runAlgorithmButton');
  if (runBtn && runBtn.parentNode) {
    runBtn.parentNode.insertAdjacentElement('afterend', learnRow);
  }

  var logoutRow = document.createElement('div');
  logoutRow.className = 'panelRow';
  logoutRow.innerHTML =
    '<button id="logoutBtn" type="button">' + (isEN ? 'Logout' : 'Изход') + '</button>';
  document.getElementById('sidePanelInner').appendChild(logoutRow);

  document.getElementById('loginBtn').addEventListener('click', async function() {
    var email = document.getElementById('authEmail').value.trim();
    var password = document.getElementById('authPassword').value;
    try {
      await login(email, password);
      await fetchLearnedKeys();
      applyAllTicks();
      updateLearnButton();
      showAppPanel();
    } catch (err) {
      showAuthError(err.message);
    }
  });

  document.getElementById('registerBtn').addEventListener('click', async function() {
    var email = document.getElementById('authEmail').value.trim();
    var password = document.getElementById('authPassword').value;
    try {
      await register(email, password);
      await login(email, password);
      await fetchLearnedKeys();
      applyAllTicks();
      updateLearnButton();
      showAppPanel();
    } catch (err) {
      showAuthError(err.message);
    }
  });

  document.getElementById('logoutBtn').addEventListener('click', logout);

  document.getElementById('learnBtn').addEventListener('click', async function() {
    var key = getSelectedAlgorithmKey();
    if (!key) return;
    try {
      if (window.learnedAlgorithms.has(key)) {
        await unmarkLearned(key);
        applyTickToOption(key, false);
      } else {
        await markLearned(key);
        applyTickToOption(key, true);
      }
      updateLearnButton();
    } catch (err) {
      console.error('Failed to toggle learned:', err.message);
    }
  });

  $(document).on('change', '#algorithmSelect, #algorithmSelectBG', function() {
    updateLearnButton();
  });
  
  if (getToken()) {
    fetchLearnedKeys().then(function() {
      applyAllTicks();
      updateLearnButton();
      showAppPanel();
    }).catch(function() {
      // Token expired or invalid
      clearToken();
      showAuthPanel();
    });
  } else {
    showAuthPanel();
  }
});
