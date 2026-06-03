/* ============================================================
   KartTrack - Main Application Logic
   Version: 1.0.0
   ============================================================ */

'use strict';

// ===== APP VERSION (increment when deploying updates) =====
const APP_VERSION = '1.0.0';

// ===== CREDENTIALS =====
const SPLASH_CREDS = { username: 'admin123', password: '1245' };
const ADMIN_CREDS  = { username: 'admin',    password: '1234' };

// ===== CARD DEFINITIONS =====
const CARDS = [
  {
    id: 'card1',
    name: 'Tələbə Kartı',
    number: '4405 5304 0675 5297',
    expiry: '07/30',
    cvv: '560',
    type: 'debit',
    color: 'linear-gradient(135deg,#1a0533,#0d0d2b,#002244)',
    hasCashback: true,
  },
  {
    id: 'card2',
    name: 'ABB',
    number: '5522 0993 7514 1249',
    expiry: '07/30',
    cvv: '560',
    type: 'credit',
    color: 'linear-gradient(135deg,#0a1628,#00264d,#001a33)',
    hasCashback: true,
  },
  {
    id: 'card3',
    name: 'Bir Bank (BAHAR)',
    number: '4169 7388 7486 8981',
    expiry: '07/30',
    cvv: '560',
    type: 'debit',
    color: 'linear-gradient(135deg,#0d1f0d,#1a3a1a,#0d2600)',
    hasCashback: true,
  },
  {
    id: 'card4',
    name: 'PAŞA',
    number: '5402 6919 5083 3409',
    expiry: '07/30',
    cvv: '560',
    type: 'credit',
    color: 'linear-gradient(135deg,#1a1000,#2d1f00,#1a0d00)',
    hasCashback: true,
  },
  {
    id: 'card5',
    name: 'Bir Bank Yeni',
    number: '4169 7388 8713 4223',
    expiry: '07/30',
    cvv: '560',
    type: 'debit',
    color: 'linear-gradient(135deg,#001a2e,#003355,#001a2e)',
    hasCashback: true,
  },
  {
    id: 'card6',
    name: 'Bir Bank Yeni 2',
    number: '4169 7388 0404 9231',
    expiry: '07/30',
    cvv: '560',
    type: 'debit',
    color: 'linear-gradient(135deg,#1a001a,#2d0033,#1a001a)',
    hasCashback: true,
  },
  {
    id: 'card7',
    name: 'Bir Bank Premium',
    number: '4169 7388 6879 8897',
    expiry: '07/30',
    cvv: '560',
    type: 'debit',
    color: 'linear-gradient(135deg,#1a0a00,#3d1e00,#1a0a00)',
    hasCashback: true,
  },
  {
    id: 'card8',
    name: 'Bakı Kart',
    number: '06019-57648-6',
    expiry: '—',
    cvv: '—',
    type: 'debit',
    color: 'linear-gradient(135deg,#0d1a1a,#0d2222,#0d1a1a)',
    hasCashback: false,
  },
];

const OTHER_ACCOUNTS = [
  {
    id: 'acc_sv',
    name: 'Şəxsiyyət Vəsiqəsi',
    number: 'AA4780000',
    extra: 'FİN: XXXXXXX',
    adminNote: 'Admin məlumatı: FİN-XXXXXXX',
  },
  {
    id: 'acc_oxu1',
    name: 'Oxu Kart - Nurxan',
    number: '0011918276 | 181,56260',
    extra: 'Kod: 10379',
    adminNote: 'Kod: 10379 - Nurxan',
  },
  {
    id: 'acc_oxu2',
    name: 'Oxu Kart - Vüsal',
    number: '0011918279 | 181,56263',
    extra: 'Kod: 10378',
    adminNote: 'Kod: 10378 - Vüsal',
  },
  {
    id: 'acc_araz',
    name: 'Araz Müştəri',
    number: '2015 0000 0374 8438',
    extra: '—',
    adminNote: '—',
  },
];

// ===== STATE =====
let currentCardId = null;
let state = {};

// ===== STORAGE HELPERS =====
function saveState() {
  try {
    localStorage.setItem('karttrack_state_v1', JSON.stringify(state));
  } catch(e) { console.error('Save error:', e); }
}

function loadState() {
  try {
    const raw = localStorage.getItem('karttrack_state_v1');
    if (raw) {
      state = JSON.parse(raw);
    }
  } catch(e) {
    state = {};
  }
  // Ensure all card states exist
  [...CARDS].forEach(card => {
    if (!state[card.id]) {
      state[card.id] = {
        balance: 0,
        transactions: [],
        cashback: [],
      };
    }
    if (!state[card.id].cashback) state[card.id].cashback = [];
  });
}

function getCardState(cardId) {
  return state[cardId];
}

// ===== SCREEN NAVIGATION =====
function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');
  window.scrollTo(0, 0);
}

// ===== SPLASH LOGIN =====
function splashLogin() {
  const u = document.getElementById('splashUsername').value.trim();
  const p = document.getElementById('splashPassword').value.trim();
  const err = document.getElementById('splashError');
  if (u === SPLASH_CREDS.username && p === SPLASH_CREDS.password) {
    err.classList.add('hidden');
    renderHome();
    showScreen('homeScreen');
  } else {
    err.classList.remove('hidden');
  }
}

// Allow Enter key on splash
document.addEventListener('DOMContentLoaded', () => {
  ['splashUsername','splashPassword'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('keydown', e => { if (e.key === 'Enter') splashLogin(); });
  });
  ['adminUsername','adminPassword'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('keydown', e => { if (e.key === 'Enter') adminLogin(); });
  });
  loadState();
  initPWA();
});

// ===== HOME =====
function goHome() {
  renderHome();
  showScreen('homeScreen');
}

function renderHome() {
  renderCardsGrid();
  renderOtherAccounts();
  updateTotalBalance();
}

function renderCardsGrid() {
  const grid = document.getElementById('cardsGrid');
  if (!grid) return;
  grid.innerHTML = '';
  CARDS.forEach(card => {
    const cs = getCardState(card.id);
    const bal = cs ? cs.balance.toFixed(2) : '0.00';
    const cashbackTotal = cs ? getCashbackTotal(card.id) : 0;

    const tile = document.createElement('div');
    tile.className = 'card-tile';
    tile.onclick = () => openCard(card.id);

    const numberDisplay = card.number.replace(/(\d{4})/g, '$1 ').trim();
    const lastFour = card.number.replace(/\D/g, '').slice(-4);
    const maskedNumber = card.number.includes('-')
      ? card.number
      : `**** **** **** ${lastFour}`;

    tile.innerHTML = `
      <div class="card-tile-header">
        <div class="card-tile-name">${card.name}</div>
        <span class="card-tile-badge badge-${card.type}">${card.type === 'credit' ? 'KREDİT' : 'DEBİT'}</span>
      </div>
      <div class="card-tile-number">${maskedNumber}</div>
      <div class="card-tile-balance">${bal} ₼</div>
      ${card.hasCashback ? `
      <div class="card-tile-footer">
        <span class="lbl">Keşbek:</span>
        <span class="cashback-val">${cashbackTotal.toFixed(2)} ₼</span>
      </div>` : ''}
    `;
    grid.appendChild(tile);
  });
}

function renderOtherAccounts() {
  const grid = document.getElementById('otherAccountsGrid');
  if (!grid) return;
  grid.innerHTML = '';
  OTHER_ACCOUNTS.forEach(acc => {
    const tile = document.createElement('div');
    tile.className = 'other-tile';
    tile.innerHTML = `
      <div class="other-tile-name">${acc.name}</div>
      <div class="other-tile-number">${acc.number}</div>
      ${acc.extra !== '—' ? `<div style="font-size:0.75rem;color:#55556a;">${acc.extra}</div>` : ''}
    `;
    grid.appendChild(tile);
  });
}

function updateTotalBalance() {
  let total = 0;
  CARDS.forEach(card => {
    const cs = getCardState(card.id);
    if (cs) total += cs.balance;
  });
  const el = document.getElementById('totalBalanceTop');
  if (el) el.textContent = total.toFixed(2) + ' ₼';
}

// ===== CARD DETAIL =====
function openCard(cardId) {
  currentCardId = cardId;
  const card = CARDS.find(c => c.id === cardId);
  const cs = getCardState(cardId);

  document.getElementById('cardDetailTitle').textContent = card.name;

  const numEl = document.getElementById('dvCardNumber');
  const balEl = document.getElementById('dvCardBalance');
  const nameEl = document.getElementById('dvCardName');
  const cardVisual = document.getElementById('cardVisual');

  numEl.textContent = card.number;
  balEl.textContent = cs.balance.toFixed(2) + ' ₼';
  nameEl.textContent = card.name;
  cardVisual.style.background = card.color;

  renderTodayTransactions();
  renderHistory();
  showScreen('cardDetailScreen');
}

function setBalance() {
  const val = parseFloat(document.getElementById('setBalanceInput').value);
  if (isNaN(val)) return alert('Düzgün məbləğ daxil edin!');
  const cs = getCardState(currentCardId);
  cs.balance = val;
  document.getElementById('setBalanceInput').value = '';
  updateCardDisplay();
  saveState();
  renderHome();
}

function addMoney() {
  const amount = parseFloat(document.getElementById('addMoneyAmount').value);
  const reason = document.getElementById('addMoneyReason').value.trim() || 'Giriş';
  if (isNaN(amount) || amount <= 0) return alert('Düzgün məbləğ daxil edin!');

  const cs = getCardState(currentCardId);
  cs.balance += amount;
  cs.transactions.push({
    type: 'income',
    amount: amount,
    reason: reason,
    time: nowStr(),
    date: todayStr(),
    dayEnd: false,
  });

  document.getElementById('addMoneyAmount').value = '';
  document.getElementById('addMoneyReason').value = '';
  updateCardDisplay();
  renderTodayTransactions();
  saveState();
  renderHome();
}

function spendMoney() {
  const amount = parseFloat(document.getElementById('spendAmount').value);
  const reason = document.getElementById('spendReason').value.trim() || 'Xərc';
  if (isNaN(amount) || amount <= 0) return alert('Düzgün məbləğ daxil edin!');

  const cs = getCardState(currentCardId);
  cs.balance -= amount;
  cs.transactions.push({
    type: 'expense',
    amount: amount,
    reason: reason,
    time: nowStr(),
    date: todayStr(),
    dayEnd: false,
  });

  document.getElementById('spendAmount').value = '';
  document.getElementById('spendReason').value = '';
  updateCardDisplay();
  renderTodayTransactions();
  saveState();
  renderHome();
}

function endDay() {
  const cs = getCardState(currentCardId);
  const today = todayStr();

  // Mark all today's pending transactions as day-ended
  const todayTxs = cs.transactions.filter(t => t.date === today && !t.dayEnd);
  if (todayTxs.length === 0) {
    alert('Bu gün üçün əməliyyat yoxdur!');
    return;
  }

  // Calculate day summary
  let income = 0, expense = 0;
  todayTxs.forEach(t => {
    t.dayEnd = true;
    if (t.type === 'income') income += t.amount;
    else expense += t.amount;
  });

  // Add a day-end summary record
  cs.transactions.push({
    type: 'dayend',
    amount: cs.balance,
    reason: `📅 Gün Sonu: +${income.toFixed(2)}₼ / -${expense.toFixed(2)}₼ | Balans: ${cs.balance.toFixed(2)}₼`,
    time: nowStr(),
    date: today,
    dayEnd: true,
    isSummary: true,
  });

  renderTodayTransactions();
  renderHistory();
  saveState();
  alert(`Gün Bitdi! Balans: ${cs.balance.toFixed(2)} ₼`);
}

function deleteTx(index) {
  const cs = getCardState(currentCardId);
  const tx = cs.transactions[index];
  if (!tx) return;
  if (!confirm('Silmək istədiyinizə əminsinizmi?')) return;

  // Reverse the balance effect if not a summary
  if (!tx.isSummary) {
    if (tx.type === 'income') cs.balance -= tx.amount;
    else if (tx.type === 'expense') cs.balance += tx.amount;
  }
  cs.transactions.splice(index, 1);
  updateCardDisplay();
  renderTodayTransactions();
  renderHistory();
  saveState();
  renderHome();
}

function updateCardDisplay() {
  const cs = getCardState(currentCardId);
  const balEl = document.getElementById('dvCardBalance');
  if (balEl) balEl.textContent = cs.balance.toFixed(2) + ' ₼';
}

function renderTodayTransactions() {
  const cs = getCardState(currentCardId);
  const today = todayStr();
  const list = document.getElementById('todayTransactions');
  if (!list) return;

  const todayTxs = cs.transactions
    .map((t, i) => ({ ...t, _idx: i }))
    .filter(t => t.date === today && !t.isSummary);

  if (todayTxs.length === 0) {
    list.innerHTML = '<div style="color:#55556a;font-size:0.85rem;padding:8px 0;">Bu gün üçün əməliyyat yoxdur.</div>';
    return;
  }

  list.innerHTML = todayTxs.map(t => `
    <div class="tx-item ${t.type === 'income' ? 'income' : 'expense'}">
      <div class="tx-left">
        <span class="tx-reason">${escHtml(t.reason)}</span>
        <span class="tx-time">${t.time}</span>
      </div>
      <span class="tx-amount">${t.type === 'income' ? '+' : '-'}${t.amount.toFixed(2)} ₼</span>
      <button class="tx-del" onclick="deleteTx(${t._idx})">✕</button>
    </div>
  `).join('');
}

function renderHistory() {
  const cs = getCardState(currentCardId);
  const list = document.getElementById('historyList');
  if (!list) return;

  const sorted = cs.transactions
    .map((t, i) => ({ ...t, _idx: i }))
    .reverse();

  if (sorted.length === 0) {
    list.innerHTML = '<div style="color:#55556a;font-size:0.85rem;padding:8px 0;">Tarixçə boşdur.</div>';
    return;
  }

  let lastDate = '';
  let html = '';
  sorted.forEach(t => {
    if (t.date !== lastDate) {
      html += `<div class="day-header">📅 ${t.date}</div>`;
      lastDate = t.date;
    }
    const cls = t.isSummary ? 'day-end' : (t.type === 'income' ? 'income' : 'expense');
    const sign = t.isSummary ? '' : (t.type === 'income' ? '+' : '-');
    const amtTxt = t.isSummary
      ? cs.balance.toFixed(2) + ' ₼'
      : sign + t.amount.toFixed(2) + ' ₼';
    html += `
      <div class="tx-item ${cls}">
        <div class="tx-left">
          <span class="tx-reason">${escHtml(t.reason)}</span>
          <span class="tx-time">${t.time}</span>
        </div>
        <span class="tx-amount">${amtTxt}</span>
        ${!t.isSummary ? `<button class="tx-del" onclick="deleteTx(${t._idx})">✕</button>` : ''}
      </div>
    `;
  });
  list.innerHTML = html;
}

// ===== ADMIN =====
function goAdmin() {
  document.getElementById('adminUsername').value = '';
  document.getElementById('adminPassword').value = '';
  document.getElementById('adminError').classList.add('hidden');
  showScreen('adminLoginScreen');
}

function adminLogin() {
  const u = document.getElementById('adminUsername').value.trim();
  const p = document.getElementById('adminPassword').value.trim();
  const err = document.getElementById('adminError');
  if (u === ADMIN_CREDS.username && p === ADMIN_CREDS.password) {
    err.classList.add('hidden');
    renderAdminPanel();
    showScreen('adminPanelScreen');
  } else {
    err.classList.remove('hidden');
  }
}

function renderAdminPanel() {
  renderAdminCardDetails();
  renderCashbackSection();
  renderAdminOtherDetails();
}

function renderAdminCardDetails() {
  const container = document.getElementById('adminCardDetails');
  if (!container) return;
  container.innerHTML = CARDS.map(card => {
    const cs = getCardState(card.id);
    return `
      <div class="admin-card-row">
        <h4>${card.name}</h4>
        <div class="admin-card-info">
          <div class="admin-info-item">
            <span class="lbl">Kart Nömrəsi</span>
            <span class="val">${card.number}</span>
          </div>
          <div class="admin-info-item">
            <span class="lbl">Son İstifadə Tarixi</span>
            <span class="val">${card.expiry}</span>
          </div>
          <div class="admin-info-item">
            <span class="lbl">CVV</span>
            <span class="val">${card.cvv}</span>
          </div>
          <div class="admin-info-item">
            <span class="lbl">Cari Balans</span>
            <span class="val" style="color:#00ff88;">${cs ? cs.balance.toFixed(2) : '0.00'} ₼</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// ===== CASHBACK =====
function getCashbackTotal(cardId) {
  const cs = getCardState(cardId);
  if (!cs || !cs.cashback) return 0;
  let total = 0;
  cs.cashback.forEach(c => {
    if (c.type === 'in') total += c.amount;
    else total -= c.amount;
  });
  return total;
}

function renderCashbackSection() {
  const container = document.getElementById('cashbackList');
  if (!container) return;

  const cashbackCards = CARDS.filter(c => c.hasCashback);
  container.innerHTML = cashbackCards.map(card => {
    const cs = getCardState(card.id);
    const txs = cs.cashback || [];
    const total = getCashbackTotal(card.id);

    const txHtml = txs.length === 0
      ? '<div style="color:#55556a;font-size:0.82rem;padding:6px 0;">Keşbek yoxdur.</div>'
      : txs.map((t, i) => `
        <div class="cashback-tx">
          <span class="${t.type === 'in' ? 'type-in' : 'type-out'}">${t.type === 'in' ? '+' : '-'}${t.amount.toFixed(2)} ₼</span>
          <span style="color:#8888aa;font-size:0.78rem;">${t.date}</span>
          <button class="tx-del" onclick="deleteCashback('${card.id}',${i})">✕</button>
        </div>
      `).join('');

    return `
      <div class="cashback-card-row">
        <h4>${card.name}</h4>
        ${txHtml}
        <div class="cashback-total">
          <span class="lbl">Cəmi Keşbek:</span>
          <span class="val">${total.toFixed(2)} ₼</span>
        </div>
        <div class="cashback-add-row">
          <input type="number" id="cb_amount_${card.id}" placeholder="Məbləğ (₼)" class="inp flex1" />
          <select id="cb_type_${card.id}" style="background:#16161e;border:1px solid #222235;color:#f0f0ff;padding:10px;border-radius:10px;font-size:0.9rem;">
            <option value="in">+ Giriş</option>
            <option value="out">- Çıxış</option>
          </select>
          <button class="btn-accent btn-sm" onclick="addCashback('${card.id}')">Əlavə Et</button>
        </div>
      </div>
    `;
  }).join('');
}

function addCashback(cardId) {
  const amtEl = document.getElementById(`cb_amount_${cardId}`);
  const typeEl = document.getElementById(`cb_type_${cardId}`);
  const amount = parseFloat(amtEl.value);
  const type = typeEl.value;
  if (isNaN(amount) || amount <= 0) return alert('Düzgün məbləğ daxil edin!');

  const cs = getCardState(cardId);
  if (!cs.cashback) cs.cashback = [];
  cs.cashback.push({ type, amount, date: todayStr() });
  amtEl.value = '';
  saveState();
  renderCashbackSection();
  renderCardsGrid(); // update cashback display on home
}

function deleteCashback(cardId, index) {
  if (!confirm('Silinsin?')) return;
  const cs = getCardState(cardId);
  cs.cashback.splice(index, 1);
  saveState();
  renderCashbackSection();
  renderCardsGrid();
}

function renderAdminOtherDetails() {
  const container = document.getElementById('adminOtherDetails');
  if (!container) return;
  container.innerHTML = OTHER_ACCOUNTS.map(acc => `
    <div class="admin-card-row">
      <h4>${acc.name}</h4>
      <div class="admin-card-info">
        <div class="admin-info-item">
          <span class="lbl">Nömrə / Məlumat</span>
          <span class="val">${acc.number}</span>
        </div>
        <div class="admin-info-item">
          <span class="lbl">Admin Notu</span>
          <span class="val" style="color:#ffe44d;">${acc.adminNote}</span>
        </div>
      </div>
    </div>
  `).join('');
}

// ===== UTILITIES =====
function todayStr() {
  const d = new Date();
  return `${d.getDate().toString().padStart(2,'0')}.${(d.getMonth()+1).toString().padStart(2,'0')}.${d.getFullYear()}`;
}

function nowStr() {
  const d = new Date();
  return `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}

// ===== PWA INSTALL =====
let deferredPrompt = null;

function initPWA() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    const banner = document.getElementById('installBanner');
    if (banner) banner.classList.remove('hidden');
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js')
      .then(reg => console.log('SW registered:', reg.scope))
      .catch(err => console.warn('SW error:', err));
  }
}

function installPWA() {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then(() => {
      deferredPrompt = null;
      dismissInstall();
    });
  }
}

function dismissInstall() {
  const banner = document.getElementById('installBanner');
  if (banner) banner.classList.add('hidden');
}
