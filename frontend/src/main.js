// ============================================================
// Bar Cost Calculator — Main Application (i18n enabled)
// ============================================================
import './styles/index.css';
import { t, getLang, setLang, CATEGORY_META, CATEGORY_OPTIONS } from './i18n.js';

const API_BASE = 'http://localhost:3001/api';

// ─── Application State ───────────────────────────────────────
let appData = null;
let calcItems = [];
let currentCategory = 'all';

// ─── Recipe State ────────────────────────────────────────────
let recipeIngredients = [];   // ingredients being built in the editor
let editingRecipeId = null;   // null = new, string = editing existing

const RECIPE_COLORS = [
  '#f5c842', '#f97316', '#ef4444', '#ec4899',
  '#a855f7', '#3b82f6', '#06b6d4', '#22c55e',
];

// ─── Language Switcher ───────────────────────────────────────
window.switchLang = function(lang) {
  setLang(lang);

  // Update toggle button states
  document.querySelectorAll('.lang-btn').forEach(btn => {
    const isActive = btn.id === `lang-${lang}`;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });

  // Re-apply all static translations
  applyTranslations();

  // Re-populate dynamic content
  populateCategorySelects();
  updateQcPlaceholders();

  // Re-render data-driven panels if data is ready
  if (appData?.prices) renderPrices(appData.prices);
  if (appData?.yields) renderYields(appData.yields);
  renderCalcItems();
  updateProductList();
  // Re-populate recipe editor selects
  populateRecipeCategorySelect();
  if (appData?.yields) populateRecipeYieldSelect(appData.yields);
};

/** Apply data-i18n attributes across the entire DOM */
function applyTranslations() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const value = t(key);
    if (typeof value === 'string') {
      // Use innerHTML for keys that contain HTML (tips with <strong>)
      if (value.includes('<')) {
        el.innerHTML = value;
      } else {
        el.textContent = value;
      }
    }
  });

  // Placeholders (need separate attribute)
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    el.placeholder = t(el.getAttribute('data-i18n-ph'));
  });

  // Update <option> elements inside selects that are JS-populated
  const typeSelect = document.getElementById('calc-type');
  if (typeSelect) {
    typeSelect.options[0].text = t('calcTypeAlcohol');
    typeSelect.options[1].text = t('calcTypeYield');
  }

  // Recipe editor type select
  const recIngType = document.getElementById('rec-ing-type');
  if (recIngType) {
    recIngType.options[0].text = t('recipeIngTypeAlcohol');
    recIngType.options[1].text = t('recipeIngTypeYield');
    recIngType.options[2].text = t('recipeIngTypeOther');
  }

  // Tips list (innerHTML with strong tags)
  const tipsList = document.getElementById('tips-list');
  if (tipsList) {
    tipsList.innerHTML = [
      t('manualTip1'), t('manualTip2'), t('manualTip3'), t('manualTip4'),
    ].map(tip => `<li>${tip}</li>`).join('');
  }

  // Manual price / product name placeholders
  const nameInput = document.getElementById('manual-name');
  if (nameInput) nameInput.placeholder = t('manualProductNamePh');
  const priceInput = document.getElementById('manual-price');
  if (priceInput) priceInput.placeholder = t('manualPricePh');
  const yieldPriceInput = document.getElementById('calc-yield-price');
  if (yieldPriceInput) yieldPriceInput.placeholder = t('calcUnitPricePh');
}

function updateQcPlaceholders() {
  const qcPrice = document.getElementById('qc-price');
  if (qcPrice) qcPrice.placeholder = t('manualQcPricePh');
}

/** Populate all category <select> elements with translated options */
function populateCategorySelects() {
  const lang = getLang();
  const opts = CATEGORY_OPTIONS[lang];
  const optHtml = opts.map(o => `<option value="${o.value}">${o.label}</option>`).join('');

  ['calc-category', 'manual-category'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const prev = sel.value;
    sel.innerHTML = optHtml;
    // Restore previous selection if still valid
    if ([...sel.options].some(o => o.value === prev)) sel.value = prev;
  });

  // Also update recipe editor category select
  populateRecipeCategorySelect();
}

// ─── Tab Navigation ──────────────────────────────────────────
window.switchTab = function(tabName) {
  document.querySelectorAll('.tab').forEach(t => {
    t.classList.remove('active');
    t.setAttribute('aria-selected', 'false');
  });
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));

  document.getElementById(`tab-${tabName}`).classList.add('active');
  document.getElementById(`tab-${tabName}`).setAttribute('aria-selected', 'true');
  document.getElementById(`panel-${tabName}`).classList.add('active');

  if (tabName === 'yields' && appData?.yields) {
    renderYields(appData.yields);
  }
  if (tabName === 'recipes') {
    loadRecipes();
  }
};

// ─── Category Filter ─────────────────────────────────────────
window.filterCategory = function(cat) {
  currentCategory = cat;
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.cat === cat);
  });
  if (appData?.prices) renderPrices(appData.prices);
};

// ─── API Functions ───────────────────────────────────────────
async function fetchPrices() {
  const res = await fetch(`${API_BASE}/prices`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

window.triggerRefresh = async function() {
  const btn = document.getElementById('refresh-btn');
  const icon = document.getElementById('refresh-icon');

  btn.disabled = true;
  icon.style.animation = 'spin 0.8s linear infinite';
  icon.style.display = 'inline-block';

  try {
    await fetch(`${API_BASE}/prices/refresh`, { method: 'POST' });
    showToast(t('toastRefreshStarted'), 'info');
    setTimeout(() => loadAndRender(), 30000);
  } catch (err) {
    showToast(t('toastRefreshFailed', err.message), 'error');
  } finally {
    setTimeout(() => {
      btn.disabled = false;
      icon.style.animation = '';
    }, 5000);
  }
};

// ─── Render: Prices ──────────────────────────────────────────
function renderPrices(prices) {
  const grid = document.getElementById('prices-grid');
  const lang = getLang();
  const catMeta = CATEGORY_META[lang];
  const categories = Object.keys(prices);

  let html = '';
  for (const cat of categories) {
    if (currentCategory !== 'all' && currentCategory !== cat) continue;
    const products = prices[cat];
    if (!products || products.length === 0) continue;

    const meta = catMeta[cat] || { emoji: '🍾', label: cat };
    html += `
      <div class="category-header" style="grid-column: 1 / -1;">
        <span class="category-emoji">${meta.emoji}</span>
        <span class="category-name">${meta.label}</span>
        <span class="category-count">${t('products', products.length)}</span>
      </div>
    `;

    products.forEach((product, i) => {
      const isHighest = i === 0;
      const ml = product.ml || (cat === 'bira' ? 500 : 700);
      const pricePerCl = (product.price / (ml / 10)).toFixed(2);
      const sourceCls = `source-${(product.source || 'default').replace(/[^a-z]/g, '')}`;
      const sourceLabel = getSourceLabel(product.source);

      html += `
        <div class="price-card ${isHighest ? 'highest' : ''}" data-cat="${cat}">
          <div class="price-card-name">
            <span>${escapeHtml(product.name)}</span>
            <span class="source-badge ${sourceCls}">${sourceLabel}</span>
          </div>
          <div class="price-row">
            <span class="price-main">₺${formatPrice(product.price)}</span>
            <span class="price-per-cl">₺${pricePerCl}${t('perCl').replace('₺', '')}</span>
          </div>
          <div class="price-ml">${ml} ml</div>
          ${isHighest ? `<div class="highest-badge">${t('highestBadge')}</div>` : ''}
        </div>
      `;
    });
  }

  grid.innerHTML = html || `<div class="loading-spinner" style="grid-column:1/-1"><p>${t('noProducts')}</p></div>`;
}

// ─── Render: Yields ──────────────────────────────────────────
function renderYields(yields) {
  const grid = document.getElementById('yields-grid');
  const MAX_CL = 14;

  let html = '';
  for (const [key, item] of Object.entries(yields)) {
    const barWidth = Math.min((item.avgCl / MAX_CL) * 100, 100);
    html += `
      <div class="yield-card">
        <span class="yield-emoji">${item.emoji}</span>
        <div class="yield-name">${item.name}</div>
        <div class="yield-unit">${getLang() === 'en' ? 'Unit' : 'Birim'}: ${item.unit}</div>
        <div class="yield-bar-container">
          <div class="yield-bar-wrap">
            <div class="yield-bar-fill" style="width: ${barWidth}%"></div>
          </div>
          <div>
            <span class="yield-avg">${item.avgCl}</span>
            <span class="yield-cl"> cl</span>
          </div>
        </div>
        <div class="yield-range">${t('yieldsRange', item.minCl, item.maxCl, item.unit)}</div>
        <div class="yield-notes">${item.notes}</div>
      </div>
    `;
  }

  grid.innerHTML = html;

  // Re-populate yield selector in calculator
  const yieldSelect = document.getElementById('calc-yield-type');
  if (yieldSelect) {
    yieldSelect.innerHTML = Object.entries(yields)
      .map(([k, v]) => `<option value="${k}">${v.emoji} ${v.name} (~${v.avgCl} cl/${v.unit})</option>`)
      .join('');
  }

  // Also populate recipe editor yield select
  populateRecipeYieldSelect(yields);
}

// ─── Update Status UI ────────────────────────────────────────
function updateStatusUI(metadata) {
  if (!metadata) return;

  const badge = document.getElementById('status-badge');
  const statusText = document.getElementById('status-text');
  const lastUpdateText = document.getElementById('last-update-text');
  const cacheStatus = document.getElementById('cache-status');
  const productCount = document.getElementById('product-count');

  const lastUpdated = new Date(metadata.lastUpdated);
  const ageMs = Date.now() - lastUpdated.getTime();
  const ageHours = ageMs / (1000 * 60 * 60);
  const isStale = ageHours > 24;

  badge.className = `status-badge status-${metadata.status === 'live' ? 'live' : 'default'}`;
  statusText.textContent = metadata.status === 'live' ? t('statusLive') : t('statusDefault');

  lastUpdateText.textContent = `${t('lastUpdatePrefix')} ${formatRelativeTime(lastUpdated)}`;
  cacheStatus.textContent = isStale ? t('cacheStale') : t('cacheOk');
  cacheStatus.style.color = isStale ? 'var(--accent-red)' : 'var(--accent-gold)';

  if (appData?.prices) {
    const total = Object.values(appData.prices).reduce((s, arr) => s + arr.length, 0);
    productCount.textContent = t('productCount', total);
  }
}

// ─── Calculator ──────────────────────────────────────────────
window.toggleCalcType = function() {
  const type = document.getElementById('calc-type').value;
  document.getElementById('alcohol-inputs').style.display = type === 'alcohol' ? 'block' : 'none';
  document.getElementById('yield-inputs').style.display = type === 'yield' ? 'block' : 'none';
};

window.updateProductList = function() {
  const cat = document.getElementById('calc-category')?.value;
  const select = document.getElementById('calc-product');
  if (!select || !cat) return;
  const products = appData?.prices?.[cat] || [];

  select.innerHTML = products.length
    ? products.map(p => `<option value="${escapeHtml(p.name)}">${escapeHtml(p.name)} — ₺${formatPrice(p.price)}</option>`).join('')
    : `<option>${t('calcNoProduct')}</option>`;
};

window.addCalcItem = function() {
  const type = document.getElementById('calc-type').value;

  if (type === 'alcohol') {
    const cat = document.getElementById('calc-category').value;
    const productName = document.getElementById('calc-product').value;
    const cl = parseFloat(document.getElementById('calc-cl').value) || 4;

    const products = appData?.prices?.[cat] || [];
    const product = products.find(p => p.name === productName) || products[0];
    if (!product) { showToast(t('toastNoProduct'), 'error'); return; }

    const ml = product.ml || 700;
    const costPerCl = product.price / (ml / 10);
    const lineCost = costPerCl * cl;

    calcItems.push({
      id: Date.now(),
      type: 'alcohol',
      name: product.name,
      category: cat,
      quantity: cl,
      unit: 'cl',
      cost: lineCost,
      detail: `${cl} cl @ ₺${costPerCl.toFixed(2)}/cl`,
    });

  } else {
    const yieldKey = document.getElementById('calc-yield-type').value;
    const qty = parseFloat(document.getElementById('calc-yield-qty').value) || 1;
    const unitPrice = parseFloat(document.getElementById('calc-yield-price').value) || 0;

    if (!appData?.yields?.[yieldKey]) { showToast(t('toastNoIngredient'), 'error'); return; }

    const yi = appData.yields[yieldKey];
    calcItems.push({
      id: Date.now(),
      type: 'yield',
      name: `${yi.emoji} ${yi.name}`,
      quantity: qty,
      unit: yi.unit,
      cost: unitPrice * qty,
      detail: `${qty} ${yi.unit} × ₺${unitPrice.toFixed(2)} | ~${(yi.avgCl * qty).toFixed(1)} cl`,
    });
  }

  renderCalcItems();
  calculateCost();
};

function renderCalcItems() {
  const container = document.getElementById('calc-items');
  const totalBox = document.getElementById('calc-total-box');
  const calcBtn = document.getElementById('calc-btn');

  if (calcItems.length === 0) {
    container.innerHTML = `<div class="empty-state"><span>🍸</span><p>${t('calcEmptyState')}</p></div>`;
    if (totalBox) totalBox.style.display = 'none';
    if (calcBtn) calcBtn.style.display = 'none';
    return;
  }

  container.innerHTML = calcItems.map(item => `
    <div class="calc-item" id="calc-item-${item.id}">
      <div class="calc-item-info">
        <div class="calc-item-name">${escapeHtml(item.name)}</div>
        <div class="calc-item-detail">${item.detail}</div>
      </div>
      <div class="calc-item-cost">₺${item.cost.toFixed(2)}</div>
      <button class="calc-item-remove" onclick="removeCalcItem(${item.id})">✕</button>
    </div>
  `).join('');

  // Re-apply translations on total box text
  const totalLabel = document.querySelector('.total-label');
  const totalNote = document.querySelector('.total-note');
  if (totalLabel) totalLabel.textContent = t('calcTotalLabel');
  if (totalNote) totalNote.textContent = t('calcTotalNote');

  if (totalBox) totalBox.style.display = 'block';
  if (calcBtn) { calcBtn.style.display = 'flex'; calcBtn.textContent = t('calcCalcBtn'); }
}

window.removeCalcItem = function(id) {
  calcItems = calcItems.filter(i => i.id !== id);
  renderCalcItems();
  calculateCost();
};

window.clearCalc = function() {
  calcItems = [];
  renderCalcItems();
  const el = document.getElementById('calc-total-amount');
  if (el) el.textContent = '₺0.00';
};

window.calculateCost = function() {
  const total = calcItems.reduce((sum, item) => sum + item.cost, 0);
  const el = document.getElementById('calc-total-amount');
  if (!el) return;
  el.textContent = `₺${total.toFixed(2)}`;
  el.style.transform = 'scale(1.05)';
  setTimeout(() => { el.style.transform = 'scale(1)'; }, 150);
};

// ─── Manual Price Entry ──────────────────────────────────────
window.addManualPrice = async function() {
  const category = document.getElementById('manual-category').value;
  const name = document.getElementById('manual-name').value.trim();
  const price = document.getElementById('manual-price').value;
  const ml = document.getElementById('manual-ml').value;

  const successEl = document.getElementById('manual-success');
  const errorEl = document.getElementById('manual-error');
  successEl.style.display = 'none';
  errorEl.style.display = 'none';

  if (!name || !price) {
    errorEl.textContent = t('validRequired');
    errorEl.style.display = 'block';
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/prices/manual`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category, name, price: parseFloat(price), ml: parseInt(ml) }),
    });
    const data = await res.json();
    if (data.success) {
      successEl.textContent = t('toastSaveSuccess', name);
      successEl.style.display = 'block';
      document.getElementById('manual-name').value = '';
      document.getElementById('manual-price').value = '';
      await loadAndRender();
      showToast(t('toastSaved', name), 'success');
    } else {
      throw new Error(data.error || 'Unknown error');
    }
  } catch (err) {
    errorEl.textContent = `❌ ${err.message}`;
    errorEl.style.display = 'block';
  }
};

window.quickCalc = function() {
  const price = parseFloat(document.getElementById('qc-price').value) || 0;
  const ml = parseFloat(document.getElementById('qc-ml').value) || 700;
  const result = document.getElementById('qc-result');
  result.textContent = (price > 0 && ml > 0) ? (price / (ml / 10)).toFixed(2) : '—';
};

// ─── Helpers ─────────────────────────────────────────────────
function formatPrice(price) {
  return new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(price);
}

function formatRelativeTime(date) {
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  if (diffMin < 1) return t('lastUpdateJustNow');
  if (diffMin < 60) return t('lastUpdateMinAgo', diffMin);
  if (diffHours < 24) return t('lastUpdateHourAgo', diffHours);
  return date.toLocaleDateString(getLang() === 'en' ? 'en-GB' : 'tr-TR', {
    day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit',
  });
}

function getSourceLabel(source) {
  const map = {
    migros: t('sourceMigros'),
    a101: t('sourceA101'),
    carrefoursa: t('sourceCarrefour'),
    default: t('sourceDefault'),
    manuel: t('sourceManuel'),
  };
  return map[source] || source || t('sourceDefault');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.cssText += 'opacity:0;transform:translateY(8px);transition:all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// ─── RECIPE MODULE ────────────────────────────────────────────

// ─ Helper: populate recipe category select ────────────────────
function populateRecipeCategorySelect() {
  const lang = getLang();
  const opts = CATEGORY_OPTIONS[lang];
  const sel = document.getElementById('rec-category');
  if (!sel) return;
  const prev = sel.value;
  sel.innerHTML = opts.map(o => `<option value="${o.value}">${o.label}</option>`).join('');
  if ([...sel.options].some(o => o.value === prev)) sel.value = prev;
  updateRecipeProductList();
}

function populateRecipeYieldSelect(yields) {
  const sel = document.getElementById('rec-yield-type');
  if (!sel) return;
  sel.innerHTML = Object.entries(yields)
    .map(([k, v]) => `<option value="${k}">${v.emoji} ${v.name} (~${v.avgCl} cl/${v.unit})</option>`)
    .join('');
}

function initColorPresets() {
  const container = document.getElementById('color-presets');
  if (!container) return;
  container.innerHTML = RECIPE_COLORS.map(c =>
    `<div class="color-dot" style="background:${c}" data-color="${c}" onclick="selectColor('${c}')" title="${c}"></div>`
  ).join('');
  // Mark first one as selected by default
  selectColor(RECIPE_COLORS[0]);
}

window.selectColor = function(color) {
  document.getElementById('recipe-color').value = color;
  document.querySelectorAll('.color-dot').forEach(dot => {
    dot.classList.toggle('selected', dot.dataset.color === color);
  });
};

// ─ Toggle ingredient sub-forms ────────────────────────────────
window.toggleRecipeIngType = function() {
  const type = document.getElementById('rec-ing-type').value;
  document.getElementById('rec-alcohol-inputs').style.display = type === 'alcohol' ? 'block' : 'none';
  document.getElementById('rec-yield-inputs').style.display  = type === 'yield'   ? 'block' : 'none';
  document.getElementById('rec-other-inputs').style.display  = type === 'other'   ? 'block' : 'none';
};

window.updateRecipeProductList = function() {
  const cat = document.getElementById('rec-category')?.value;
  const sel = document.getElementById('rec-product');
  if (!sel || !cat) return;
  const products = appData?.prices?.[cat] || [];
  sel.innerHTML = products.length
    ? products.map(p => `<option value="${escapeHtml(p.name)}">${escapeHtml(p.name)} — ₺${formatPrice(p.price)}</option>`).join('')
    : `<option>${t('calcNoProduct')}</option>`;
};

// ─ Add ingredient to editor list ─────────────────────────────
window.addRecipeIngredient = function() {
  const type = document.getElementById('rec-ing-type').value;
  let ing = null;

  if (type === 'alcohol') {
    const cat = document.getElementById('rec-category').value;
    const productName = document.getElementById('rec-product').value;
    const amountCl = parseFloat(document.getElementById('rec-amount-cl').value) || 4;

    const products = appData?.prices?.[cat] || [];
    const product = products.find(p => p.name === productName) || products[0];
    if (!product) { showToast(t('toastNoProduct'), 'error'); return; }

    const ml = product.ml || 700;
    const costPerCl = product.price / (ml / 10);
    ing = {
      id: Date.now(),
      type: 'alcohol',
      category: cat,
      productName: product.name,
      amountCl,
      estimatedCost: costPerCl * amountCl,
    };

  } else if (type === 'yield') {
    const yieldKey = document.getElementById('rec-yield-type').value;
    const qty = parseFloat(document.getElementById('rec-yield-qty').value) || 1;
    const unitPrice = parseFloat(document.getElementById('rec-yield-price').value) || 0;
    const yi = appData?.yields?.[yieldKey];
    if (!yi) { showToast(t('toastNoIngredient'), 'error'); return; }

    ing = {
      id: Date.now(),
      type: 'yield',
      yieldKey,
      yieldName: `${yi.emoji} ${yi.name}`,
      quantity: qty,
      unit: yi.unit,
      unitPrice,
      estimatedCost: qty * unitPrice,
    };

  } else { // other
    const name = document.getElementById('rec-other-name').value.trim();
    const amount = document.getElementById('rec-other-amount').value.trim();
    const cost = parseFloat(document.getElementById('rec-other-cost').value) || 0;
    if (!name) { showToast(t('validRecipeName'), 'error'); return; }

    ing = {
      id: Date.now(),
      type: 'other',
      name,
      amount,
      cost,
      estimatedCost: cost,
    };
    document.getElementById('rec-other-name').value = '';
    document.getElementById('rec-other-amount').value = '';
    document.getElementById('rec-other-cost').value = '';
  }

  recipeIngredients.push(ing);
  renderRecipeIngList();
  updateRecipeLiveCost();
};

window.removeRecipeIngredient = function(id) {
  recipeIngredients = recipeIngredients.filter(i => i.id !== id);
  renderRecipeIngList();
  updateRecipeLiveCost();
};

function renderRecipeIngList() {
  const container = document.getElementById('rec-ing-list');
  const liveCost = document.getElementById('rec-live-cost');
  if (!container) return;

  if (recipeIngredients.length === 0) {
    container.innerHTML = `<div class="empty-state mini"><p>${t('recipeIngListEmpty')}</p></div>`;
    if (liveCost) liveCost.style.display = 'none';
    return;
  }

  const catMeta = CATEGORY_META[getLang()];
  container.innerHTML = recipeIngredients.map(ing => {
    let name = '', amount = '', dotClass = '';
    if (ing.type === 'alcohol') {
      const meta = catMeta[ing.category] || {};
      name = `${meta.emoji || ''} ${ing.productName}`;
      amount = `${ing.amountCl} cl`;
      dotClass = 'type-dot-alcohol';
    } else if (ing.type === 'yield') {
      name = ing.yieldName;
      amount = `${ing.quantity} ${ing.unit}`;
      dotClass = 'type-dot-yield';
    } else {
      name = ing.name;
      amount = ing.amount || '';
      dotClass = 'type-dot-other';
    }
    return `
      <div class="rec-ing-item">
        <div class="rec-ing-type-dot ${dotClass}"></div>
        <div class="rec-ing-name">${escapeHtml(name)}</div>
        <div class="rec-ing-amount">${escapeHtml(amount)}</div>
        <div class="rec-ing-cost">₺${ing.estimatedCost.toFixed(2)}</div>
        <button class="rec-ing-remove" onclick="removeRecipeIngredient(${ing.id})">✕</button>
      </div>
    `;
  }).join('');

  if (liveCost) liveCost.style.display = 'flex';
}

function updateRecipeLiveCost() {
  const total = recipeIngredients.reduce((s, i) => s + i.estimatedCost, 0);
  const el = document.getElementById('rec-live-amount');
  if (el) el.textContent = `₺${total.toFixed(2)}`;
}

// ─ Save Recipe ────────────────────────────────────────────────
window.saveRecipe = async function() {
  const name = document.getElementById('recipe-name').value.trim();
  const description = document.getElementById('recipe-desc').value.trim();
  const color = document.getElementById('recipe-color').value;

  if (!name) { showToast(t('validRecipeName'), 'error'); return; }
  if (recipeIngredients.length === 0) { showToast(t('validRecipeIngredients'), 'error'); return; }

  // Map internal ing structure to API format
  const ingredients = recipeIngredients.map(ing => {
    if (ing.type === 'alcohol') return { type: 'alcohol', category: ing.category, productName: ing.productName, amountCl: ing.amountCl };
    if (ing.type === 'yield')   return { type: 'yield',   yieldKey: ing.yieldKey,  quantity: ing.quantity, unitPrice: ing.unitPrice };
    return                              { type: 'other',   name: ing.name,          amount: ing.amount,     cost: ing.cost };
  });

  try {
    const isEdit = !!editingRecipeId;
    const url = isEdit ? `${API_BASE}/recipes/${editingRecipeId}` : `${API_BASE}/recipes`;
    const method = isEdit ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description, color, ingredients }),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error);

    showToast(isEdit ? t('toastRecipeUpdated', name) : t('toastRecipeSaved', name), 'success');
    resetRecipeEditor();
    loadRecipes();
  } catch (err) {
    showToast(t('toastRecipeError', err.message), 'error');
  }
};

function resetRecipeEditor() {
  editingRecipeId = null;
  recipeIngredients = [];
  document.getElementById('recipe-name').value = '';
  document.getElementById('recipe-desc').value = '';
  selectColor(RECIPE_COLORS[0]);
  renderRecipeIngList();
  updateRecipeLiveCost();

  const titleEl = document.getElementById('editor-title');
  const cancelBtn = document.getElementById('editor-cancel-btn');
  const saveBtn = document.getElementById('recipe-save-btn');
  if (titleEl) titleEl.textContent = t('recipeEditorNewTitle');
  if (cancelBtn) cancelBtn.style.display = 'none';
  if (saveBtn) saveBtn.textContent = t('recipeSaveBtn');
}

window.cancelRecipeEdit = function() { resetRecipeEditor(); };

// ─ Edit Recipe ────────────────────────────────────────────────
window.editRecipe = function(id) {
  const recipes = appData?._cachedRecipes || [];
  const recipe = recipes.find(r => r.id === id);
  if (!recipe) return;

  editingRecipeId = id;
  document.getElementById('recipe-name').value = recipe.name;
  document.getElementById('recipe-desc').value = recipe.description || '';
  document.getElementById('recipe-color').value = recipe.color || RECIPE_COLORS[0];
  document.querySelectorAll('.color-dot').forEach(dot => {
    dot.classList.toggle('selected', dot.dataset.color === recipe.color);
  });

  // Rebuild ingredient list
  recipeIngredients = recipe.ingredients.map((ing, idx) => {
    const base = { id: Date.now() + idx, type: ing.type };
    if (ing.type === 'alcohol') {
      const products = appData.prices[ing.category] || [];
      const product = products.find(p => p.name === ing.productName) || products[0];
      const costPerCl = product ? product.price / ((product.ml || 700) / 10) : 0;
      return { ...base, category: ing.category, productName: ing.productName, amountCl: ing.amountCl, estimatedCost: costPerCl * ing.amountCl };
    }
    if (ing.type === 'yield') {
      const yi = appData.yields?.[ing.yieldKey];
      return { ...base, yieldKey: ing.yieldKey, yieldName: yi ? `${yi.emoji} ${yi.name}` : ing.yieldKey, quantity: ing.quantity, unit: yi?.unit || '', unitPrice: ing.unitPrice, estimatedCost: ing.quantity * ing.unitPrice };
    }
    return { ...base, name: ing.name, amount: ing.amount, cost: ing.cost, estimatedCost: ing.cost };
  });

  renderRecipeIngList();
  updateRecipeLiveCost();

  const titleEl = document.getElementById('editor-title');
  const cancelBtn = document.getElementById('editor-cancel-btn');
  const saveBtn = document.getElementById('recipe-save-btn');
  if (titleEl) titleEl.textContent = t('recipeEditorEditTitle');
  if (cancelBtn) cancelBtn.style.display = 'flex';
  if (saveBtn) saveBtn.textContent = t('recipeUpdateBtn');

  // Scroll editor into view
  document.getElementById('recipe-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

// ─ Delete Recipe ──────────────────────────────────────────────
window.deleteRecipe = async function(id, name) {
  if (!confirm(t('recipesDeleteConfirm', name))) return;
  try {
    const res = await fetch(`${API_BASE}/recipes/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!data.success) throw new Error(data.error);
    showToast(t('toastRecipeDeleted', name), 'info');
    if (editingRecipeId === id) resetRecipeEditor();
    loadRecipes();
  } catch (err) {
    showToast(t('toastRecipeError', err.message), 'error');
  }
};

// ─ Toggle breakdown ───────────────────────────────────────────
window.toggleRecipeBreakdown = function(id) {
  const bd = document.getElementById(`breakdown-${id}`);
  const btn = document.getElementById(`expand-btn-${id}`);
  if (!bd) return;
  const isOpen = bd.classList.toggle('open');
  if (btn) btn.textContent = isOpen ? '▲ ' + t('recipeIngredients') : '▼ ' + t('recipeIngredients');
};

// ─ Load & Render Recipes ──────────────────────────────────────
async function loadRecipes() {
  const container = document.getElementById('recipes-list');
  if (!container) return;

  try {
    const res = await fetch(`${API_BASE}/recipes`);
    const data = await res.json();
    if (!data.success) throw new Error(data.error);

    // Cache for edit mode
    if (appData) appData._cachedRecipes = data.recipes;

    renderRecipeList(data.recipes);
  } catch (err) {
    container.innerHTML = `<div class="recipes-empty"><p style="color:var(--accent-red)">❌ ${err.message}</p></div>`;
  }
}

function renderRecipeList(recipes) {
  const container = document.getElementById('recipes-list');
  if (!container) return;

  if (recipes.length === 0) {
    container.innerHTML = `
      <div class="recipes-empty">
        <div class="recipes-empty-icon">🍹</div>
        <h3>${t('recipesEmptyTitle')}</h3>
        <p>${t('recipesEmptyDesc')}</p>
      </div>`;
    return;
  }

  container.innerHTML = recipes.map(recipe => {
    const cost = recipe.cost;
    const ingCount = recipe.ingredients?.length || 0;
    const color = recipe.color || RECIPE_COLORS[0];

    const breakdownRows = (cost?.breakdown || []).map(row => `
      <div class="recipe-breakdown-row">
        <span class="recipe-breakdown-name">${escapeHtml(row.name)}</span>
        <span class="recipe-breakdown-amount">${row.amount || ''}</span>
        <span class="recipe-breakdown-cost">₺${row.lineCost?.toFixed(2) || '0.00'}</span>
      </div>
    `).join('');

    return `
      <div class="recipe-card" style="--recipe-color: ${color}">
        <div class="recipe-card-header">
          <div>
            <div class="recipe-card-name">${escapeHtml(recipe.name)}</div>
            ${recipe.description ? `<div class="recipe-card-desc">${escapeHtml(recipe.description)}</div>` : ''}
          </div>
          <div class="recipe-card-actions">
            <button class="btn btn-sm btn-ghost" onclick="editRecipe('${recipe.id}')" title="${t('recipesEditBtn')}">
              ✏️
            </button>
            <button class="btn btn-sm btn-danger" onclick="deleteRecipe('${recipe.id}', '${escapeHtml(recipe.name)}')" title="${t('recipesDeleteBtn')}">
              🗑️
            </button>
          </div>
        </div>
        <div class="recipe-card-meta">
          <div class="recipe-cost-badge">
            <span class="recipe-cost-label">${t('recipesCost')}</span>
            <span class="recipe-cost-value">₺${cost?.totalCost?.toFixed(2) || '—'}</span>
          </div>
          <span class="recipe-ing-count">${t('recipesIngCount', ingCount)}</span>
        </div>
        ${breakdownRows ? `
          <button class="recipe-expand-btn" id="expand-btn-${recipe.id}" onclick="toggleRecipeBreakdown('${recipe.id}')">
            ▼ ${t('recipeIngredients')}
          </button>
          <div class="recipe-breakdown" id="breakdown-${recipe.id}">${breakdownRows}</div>
        ` : ''}
      </div>
    `;
  }).join('');
}

// ─── Main Load ───────────────────────────────────────────────
async function loadAndRender() {
  try {
    const data = await fetchPrices();
    appData = data;

    renderPrices(data.prices);
    updateStatusUI(data.metadata);
    updateProductList();
    if (data.yields) renderYields(data.yields);

    showToast(t('toastLoaded'), 'success');
  } catch (err) {
    document.getElementById('status-badge').className = 'status-badge status-error';
    document.getElementById('status-text').textContent = t('statusError');
    document.getElementById('last-update-text').textContent = t('validBackendError');

    document.getElementById('prices-grid').innerHTML = `
      <div class="loading-spinner" style="grid-column:1/-1">
        <p style="color:var(--accent-red)">⚠️ ${t('statusError')}</p>
        <p style="margin-top:8px;font-size:0.75rem;color:var(--text-muted)">${t('validBackendHint')}</p>
      </div>`;
    showToast(t('toastConnectError'), 'error');
  }
}

// ─── Init ────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Apply saved language
  const saved = getLang();
  document.getElementById(`lang-${saved}`)?.classList.add('active');
  document.getElementById(`lang-${saved === 'tr' ? 'en' : 'tr'}`)?.classList.remove('active');
  if (saved === 'en') {
    document.getElementById('lang-en').setAttribute('aria-pressed', 'true');
    document.getElementById('lang-tr').setAttribute('aria-pressed', 'false');
  }

  // Populate dynamic selects + apply translations
  populateCategorySelects();
  populateRecipeCategorySelect();
  applyTranslations();
  updateQcPlaceholders();
  toggleCalcType();
  toggleRecipeIngType();
  initColorPresets();

  loadAndRender();
});
