/* ===== Prize Items (動的管理) ===== */
// 各項目: { id, label, weight, color }
const DEFAULT_ITEMS = [
  { id: 'miss',  label: 'はずれ',  weight: 50, color: '#666680' },
  { id: 'p50',   label: '50pt',   weight: 25, color: '#8ecae6' },
  { id: 'p100',  label: '100pt',  weight: 15, color: '#64b5f6' },
  { id: 'p300',  label: '300pt',  weight: 7,  color: '#ffd54f' },
  { id: 'p500',  label: '500pt',  weight: 2,  color: '#ffb74d' },
  { id: 'p1000', label: '1000pt', weight: 1,  color: '#ff6b6b' }
];

const ITEM_COLORS = [
  '#8ecae6', '#64b5f6', '#ffd54f', '#ffb74d', '#ff6b6b',
  '#81c784', '#ba68c8', '#4dd0e1', '#fff176', '#e57373',
  '#aed581', '#7986cb', '#f06292'
];

let prizeItems = [];
let currentPrize = null;

/* ===== Init ===== */
document.addEventListener('DOMContentLoaded', () => {
  initStarfield();
  loadSettings();
  window.addEventListener('resize', () => initStarfield());
});

/* ===== Settings ===== */
function loadSettings() {
  const saved = localStorage.getItem('bingo_items');
  prizeItems = saved ? JSON.parse(saved) : DEFAULT_ITEMS.map(i => ({ ...i }));
  renderSettingsList();
  updateTotalAndBar();
}

function renderSettingsList() {
  const list = document.getElementById('settings-list');
  list.innerHTML = '';

  prizeItems.forEach((item, i) => {
    const div = document.createElement('div');
    div.classList.add('setting-item');
    div.innerHTML = `
      <div class="setting-label">
        <span class="setting-prize" style="color:${item.color}">${item.label}</span>
      </div>
      <div class="setting-control">
        <button class="setting-btn minus" onclick="adjustWeight(${i}, -1)">−</button>
        <span class="setting-value">${item.weight}</span>
        <button class="setting-btn plus" onclick="adjustWeight(${i}, 1)">＋</button>
        <button class="btn-preset-delete" onclick="removePrizeItem(${i})" title="削除">✕</button>
      </div>
    `;
    list.appendChild(div);
  });
}

function adjustWeight(index, delta) {
  const newVal = prizeItems[index].weight + delta;
  if (newVal < 0) return;
  prizeItems[index].weight = newVal;
  renderSettingsList();
  updateTotalAndBar();
}

function updateTotalAndBar() {
  const total = prizeItems.reduce((a, item) => a + item.weight, 0);
  const totalEl = document.getElementById('total-weight');
  if (totalEl) totalEl.textContent = total;

  const bar = document.getElementById('probability-bar');
  if (!bar) return;
  bar.innerHTML = '';

  if (total === 0) return;

  prizeItems.forEach(item => {
    const pct = (item.weight / total) * 100;
    if (pct > 0) {
      const seg = document.createElement('div');
      seg.classList.add('prob-segment');
      seg.style.width = pct + '%';
      seg.style.background = item.color;
      seg.title = item.label + ': ' + pct.toFixed(1) + '%';
      bar.appendChild(seg);
    }
  });
}

function addPrizeItem() {
  const nameInput = document.getElementById('new-item-name');
  const weightInput = document.getElementById('new-item-weight');
  const name = nameInput.value.trim();
  const weight = parseInt(weightInput.value) || 0;

  if (!name) {
    nameInput.style.borderColor = '#ff6b6b';
    setTimeout(() => { nameInput.style.borderColor = ''; }, 1000);
    return;
  }

  const id = 'custom_' + Date.now();
  const colorIndex = prizeItems.length % ITEM_COLORS.length;
  prizeItems.push({
    id, label: name, weight, color: ITEM_COLORS[colorIndex]
  });

  nameInput.value = '';
  weightInput.value = '10';
  renderSettingsList();
  updateTotalAndBar();
}

function removePrizeItem(index) {
  if (prizeItems.length <= 1) return; // 最低1項目は残す
  prizeItems.splice(index, 1);
  renderSettingsList();
  updateTotalAndBar();
}

function saveSettings() {
  localStorage.setItem('bingo_items', JSON.stringify(prizeItems));
  const btn = document.querySelector('.btn-save');
  btn.textContent = '✅ 適用しました！';
  btn.style.borderColor = '#4CAF50';
  setTimeout(() => {
    btn.textContent = '💾 現在の設定を適用';
    btn.style.borderColor = '';
  }, 1500);
}

function showSettings() {
  try {
    loadSettings();
  } catch(e) {
    console.error('loadSettings error:', e);
  }
  try {
    renderPresets();
  } catch(e) {
    console.error('renderPresets error:', e);
  }
  switchScreen('screen-settings');
}

/* ===== Presets ===== */
function getPresets() {
  return JSON.parse(localStorage.getItem('bingo_presets') || '[]');
}

function savePreset() {
  const nameInput = document.getElementById('preset-name');
  const name = nameInput.value.trim();
  if (!name) {
    nameInput.style.borderColor = '#ff6b6b';
    setTimeout(() => { nameInput.style.borderColor = ''; }, 1000);
    return;
  }

  const presets = getPresets();
  const existing = presets.findIndex(p => p.name === name);
  const preset = { name, items: prizeItems.map(i => ({ ...i })), date: new Date().toISOString() };

  if (existing >= 0) {
    presets[existing] = preset;
  } else {
    presets.unshift(preset);
  }

  localStorage.setItem('bingo_presets', JSON.stringify(presets));
  nameInput.value = '';
  renderPresets();

  const btn = document.querySelector('.btn-preset-save');
  btn.textContent = '✅ 保存！';
  setTimeout(() => { btn.textContent = '保存'; }, 1000);
}

function loadPreset(index) {
  const presets = getPresets();
  if (!presets[index]) return;

  prizeItems = presets[index].items.map(i => ({ ...i }));
  renderSettingsList();
  updateTotalAndBar();

  const items = document.querySelectorAll('#preset-list .preset-item');
  if (items[index]) {
    items[index].style.borderColor = 'rgba(0, 212, 255, 0.5)';
    setTimeout(() => { items[index].style.borderColor = ''; }, 800);
  }
}

function deletePreset(index) {
  const presets = getPresets();
  presets.splice(index, 1);
  localStorage.setItem('bingo_presets', JSON.stringify(presets));
  renderPresets();
}

function renderPresets() {
  const presets = getPresets();
  const listEl = document.getElementById('preset-list');
  listEl.innerHTML = '';

  if (presets.length === 0) {
    listEl.innerHTML = '<p class="preset-empty">保存されたプリセットはありません</p>';
    return;
  }

  presets.forEach((preset, i) => {
    const item = document.createElement('div');
    item.classList.add('preset-item');

    const info = preset.items.map(it => `${it.label}:${it.weight}`).join(' / ');

    item.innerHTML = `
      <div style="flex:1;min-width:0">
        <div class="preset-item-name">${preset.name}</div>
        <div class="preset-item-info">${info}</div>
      </div>
      <button class="btn-preset-load" onclick="loadPreset(${i})">読込</button>
      <button class="btn-preset-delete" onclick="deletePreset(${i})">✕</button>
    `;
    listEl.appendChild(item);
  });
}

/* ===== Prize Draw ===== */
function drawPrize() {
  const total = prizeItems.reduce((a, item) => a + item.weight, 0);
  if (total === 0) return prizeItems[0] || { label: 'はずれ', color: '#666' };

  let rand = Math.random() * total;
  for (const item of prizeItems) {
    rand -= item.weight;
    if (rand <= 0) return item;
  }
  return prizeItems[0];
}

/* ===== Starfield ===== */
function initStarfield() {
  const canvas = document.getElementById('starfield');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const stars = [];
  const STAR_COUNT = 200;

  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 2 + 0.5,
      speed: Math.random() * 0.3 + 0.05,
      opacity: Math.random() * 0.8 + 0.2,
      twinkleSpeed: Math.random() * 0.02 + 0.005,
      twinkleOffset: Math.random() * Math.PI * 2,
      color: Math.random() > 0.8
        ? `hsla(${180 + Math.random() * 40}, 80%, 75%,`
        : Math.random() > 0.9
        ? `hsla(${40 + Math.random() * 20}, 80%, 70%,`
        : `hsla(240, 20%, 90%,`
    });
  }

  let time = 0;

  function drawStars() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const grd = ctx.createRadialGradient(
      canvas.width * 0.5, canvas.height * 0.35, 0,
      canvas.width * 0.5, canvas.height * 0.35, canvas.width * 0.5
    );
    grd.addColorStop(0, 'rgba(20, 10, 60, 0.3)');
    grd.addColorStop(0.5, 'rgba(10, 5, 40, 0.15)');
    grd.addColorStop(1, 'rgba(5, 5, 15, 0)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(canvas.width * 0.5, canvas.height * 0.4);
    ctx.rotate(Math.PI * 0.15);
    const beamGrd = ctx.createLinearGradient(0, -canvas.height, 0, canvas.height);
    beamGrd.addColorStop(0, 'rgba(255, 51, 153, 0)');
    beamGrd.addColorStop(0.4, 'rgba(255, 51, 153, 0.03)');
    beamGrd.addColorStop(0.5, 'rgba(255, 200, 100, 0.06)');
    beamGrd.addColorStop(0.6, 'rgba(255, 51, 153, 0.03)');
    beamGrd.addColorStop(1, 'rgba(255, 51, 153, 0)');
    ctx.fillStyle = beamGrd;
    ctx.fillRect(-15, -canvas.height, 30, canvas.height * 2);
    ctx.restore();

    stars.forEach(star => {
      const twinkle = Math.sin(time * star.twinkleSpeed + star.twinkleOffset);
      const alpha = star.opacity * (0.6 + twinkle * 0.4);
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fillStyle = star.color + alpha + ')';
      ctx.fill();

      if (star.size > 1.5) {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size * 3, 0, Math.PI * 2);
        ctx.fillStyle = star.color + (alpha * 0.15) + ')';
        ctx.fill();
      }

      star.y -= star.speed;
      if (star.y < -5) {
        star.y = canvas.height + 5;
        star.x = Math.random() * canvas.width;
      }
    });

    time++;
    requestAnimationFrame(drawStars);
  }

  drawStars();
}

/* ===== Screen Transition ===== */
function switchScreen(targetId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  setTimeout(() => {
    document.getElementById(targetId).classList.add('active');
  }, 150);
}

/* ===== Draw Flow ===== */
function startDraw() {
  switchScreen('screen-animation');

  setTimeout(() => {
    createSparkles();
    currentPrize = drawPrize();

    setTimeout(() => {
      showResult();
    }, 1500);
  }, 2000);
}

/* ===== Sparkles ===== */
function createSparkles() {
  const container = document.getElementById('sparkles');
  container.innerHTML = '';
  for (let i = 0; i < 24; i++) {
    const sparkle = document.createElement('div');
    sparkle.classList.add('sparkle');
    sparkle.style.left = `calc(50% + ${(Math.random() - 0.5) * 100}px)`;
    sparkle.style.top = `calc(40% + ${(Math.random() - 0.5) * 80}px)`;
    sparkle.style.setProperty('--dx', `${(Math.random() - 0.5) * 140}px`);
    sparkle.style.setProperty('--dy', `${(Math.random() - 0.5) * 140}px`);
    sparkle.style.animationDelay = `${Math.random() * 0.5}s`;
    container.appendChild(sparkle);
  }
}

/* ===== Show Result ===== */
function showResult() {
  const prizeEl = document.getElementById('prize-number');
  const prizeDisplay = document.getElementById('prize-display');
  const prize = currentPrize;

  if (prize.id === 'miss' || prize.label === 'はずれ') {
    prizeEl.textContent = 'はずれ';
    prizeEl.className = 'prize-number prize-miss';
  } else {
    prizeEl.textContent = prize.label;
    // 数値が大きい賞はジャックポット演出
    const numMatch = prize.label.match(/(\d+)/);
    const num = numMatch ? parseInt(numMatch[1]) : 0;
    prizeEl.className = 'prize-number ' + (num >= 500 ? 'prize-jackpot' : 'prize-win');
  }

  prizeDisplay.style.animation = 'none';
  prizeDisplay.offsetHeight;
  prizeDisplay.style.animation = 'cardAppear 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards';

  saveToHistory(prize);
  switchScreen('screen-result');
}

/* ===== History ===== */
function saveToHistory(prize) {
  const history = JSON.parse(localStorage.getItem('bingo_history') || '[]');
  const now = new Date();
  const entry = {
    label: prize.label,
    color: prize.color,
    date: now.toISOString(),
    dateStr: `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  };
  history.unshift(entry);
  if (history.length > 50) history.length = 50;
  localStorage.setItem('bingo_history', JSON.stringify(history));
}

function showHistory() {
  const history = JSON.parse(localStorage.getItem('bingo_history') || '[]');
  const listEl = document.getElementById('history-list');
  const emptyEl = document.getElementById('history-empty');

  listEl.innerHTML = '';

  if (history.length === 0) {
    emptyEl.style.display = 'block';
    listEl.style.display = 'none';
  } else {
    emptyEl.style.display = 'none';
    listEl.style.display = 'flex';

    history.forEach(entry => {
      const item = document.createElement('div');
      item.classList.add('history-item');
      item.innerHTML = `
        <span class="history-prize" style="color:${entry.color || '#aaa'};font-weight:700;min-width:70px">${entry.label}</span>
        <span class="history-date">${entry.dateStr}</span>
      `;
      listEl.appendChild(item);
    });
  }

  switchScreen('screen-history');
}

/* ===== Go Home ===== */
function goHome() {
  switchScreen('screen-home');
}

/* ===== SNS Share ===== */
function getShareText() {
  if (!currentPrize) return '';
  return `【麻雀クエーサー スーパービンゴくじ】\n🎰 結果: ${currentPrize.label}\n\n#麻雀クエーサー #スーパービンゴくじ`;
}

function shareTwitter() {
  const text = encodeURIComponent(getShareText());
  window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank');
}

function shareLine() {
  const text = encodeURIComponent(getShareText());
  window.open(`https://social-plugins.line.me/lineit/share?text=${text}`, '_blank');
}

function copyResult() {
  const text = getShareText();
  navigator.clipboard.writeText(text).then(() => {
    const btn = document.querySelector('.btn-share:last-child');
    const originalColor = btn.style.borderColor;
    btn.style.borderColor = '#4CAF50';
    btn.style.color = '#4CAF50';
    setTimeout(() => {
      btn.style.borderColor = originalColor;
      btn.style.color = '';
    }, 1500);
  });
}
