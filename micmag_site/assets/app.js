(function () {
  'use strict';

  const DATA = window.MICMAG_DATA || {};
  const SHADE_DATA = window.MICMAG_SHADES || { shades: [], families: [] };
  const ROOT = document.documentElement.dataset.root || '';
  const BRANCHES = DATA.branches || [];
  const PRODUCTS = DATA.products || [];
  const SLIDES = DATA.slides || [];
  const SELECTOR_TREE = DATA.selectorTree || {};
  const ALL_SHADES = SHADE_DATA.shades || [];
  const DEFAULT_WA = (DATA.meta && DATA.meta.whatsappDigits) || '2347052940445';

  function assetUrl(rel) {
    if (!rel) return '';
    if (/^(https?:|data:|blob:|\/)/.test(rel)) return rel;
    return ROOT + rel;
  }

  function routeUrl(rel) {
    if (location.protocol !== 'file:') {
      if (!rel || rel === './' || rel === 'index.html') return ROOT || './';
      return ROOT + rel;
    }
    const raw = String(rel || '');
    const hashIdx = raw.indexOf('#');
    const pathPart = hashIdx >= 0 ? raw.slice(0, hashIdx) : raw;
    const hashPart = hashIdx >= 0 ? raw.slice(hashIdx) : '';
    let target = (!pathPart || pathPart === './' || pathPart === 'index.html')
      ? (ROOT + 'index.html')
      : (ROOT + pathPart);
    if (target.endsWith('/')) target += 'index.html';
    return target + hashPart;
  }

  if (location.protocol === 'file:') {
    document.addEventListener('click', ev => {
      if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      const a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
      if (!a) return;
      const targetAttr = (a.getAttribute('target') || '').trim().toLowerCase();
      if (targetAttr === '_blank' || a.hasAttribute('download')) return;
      const rawHref = (a.getAttribute('href') || '').trim();
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('/')) return;
      if (/^(https?:|mailto:|tel:|data:|javascript:|blob:)/i.test(rawHref)) return;
      const hashIdx = rawHref.indexOf('#');
      const pathPart = hashIdx >= 0 ? rawHref.slice(0, hashIdx) : rawHref;
      const hashPart = hashIdx >= 0 ? rawHref.slice(hashIdx) : '';
      if (!pathPart) return;
      if (pathPart === '.' || pathPart === './') {
        ev.preventDefault();
        location.href = 'index.html' + hashPart;
      } else if (pathPart === '..' || pathPart.endsWith('/')) {
        ev.preventDefault();
        const prefix = pathPart === '..' ? '../' : pathPart;
        location.href = prefix + 'index.html' + hashPart;
      }
    });
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getProduct(id) {
    return PRODUCTS.find(p => p.id === id) || null;
  }

  function getBranch(id) {
    return BRANCHES.find(b => b.id === id) || BRANCHES[0] || null;
  }

  function getShade(code) {
    return ALL_SHADES.find(s => s.code === code) || null;
  }

  /* ==========================================================================
     1. COMPOSITE QUOTE CART STATE (micmag_quote_v2) + v1 MIGRATION
     ========================================================================== */
  const STORAGE_KEY_V2 = 'micmag_quote_v2';
  const STORAGE_KEY_V1 = 'micmag_quote_v1';

  function makeLineKey(id, packSize, shadeCode) {
    return `${id}::${packSize || 'Unit'}::${shadeCode || 'STD'}`;
  }

  let state = {
    cart: [],
    calcLogs: [],
    branchId: 'oworonshoki',
    notes: ''
  };

  (function loadState() {
    try {
      const rawV2 = localStorage.getItem(STORAGE_KEY_V2);
      if (rawV2) {
        const p = JSON.parse(rawV2);
        if (p && typeof p === 'object') {
          if (Array.isArray(p.cart)) {
            state.cart = p.cart
              .filter(x => x && x.id && getProduct(x.id) && Number(x.qty) > 0)
              .map(x => {
                const packSize = String(x.packSize || getProduct(x.id).packs?.[0] || 'Unit');
                const shadeCode = String(x.shadeCode || 'STD');
                return {
                  lineKey: makeLineKey(x.id, packSize, shadeCode),
                  id: x.id,
                  qty: Math.max(1, Math.floor(Number(x.qty))),
                  packSize,
                  shadeCode,
                  shadeName: String(x.shadeName || (shadeCode === 'STD' ? 'Standard White' : shadeCode)),
                  shadeHex: String(x.shadeHex || '#f8fafc'),
                  note: String(x.note || '')
                };
              });
          }
          if (Array.isArray(p.calcLogs)) state.calcLogs = p.calcLogs.filter(x => typeof x === 'string');
          if (p.branchId && getBranch(p.branchId)) state.branchId = p.branchId;
          if (typeof p.notes === 'string') state.notes = p.notes;
          return;
        }
      }
      const rawV1 = localStorage.getItem(STORAGE_KEY_V1);
      if (rawV1) {
        const p = JSON.parse(rawV1);
        if (p && typeof p === 'object' && Array.isArray(p.cart)) {
          state.cart = p.cart
            .filter(x => x && x.id && getProduct(x.id) && Number(x.qty) > 0)
            .map(x => {
              const prod = getProduct(x.id);
              const packSize = prod.packs?.[0] || 'Unit';
              return {
                lineKey: makeLineKey(x.id, packSize, 'STD'),
                id: x.id,
                qty: Math.max(1, Math.floor(Number(x.qty))),
                packSize,
                shadeCode: prod.supportsTint ? 'STD' : '',
                shadeName: prod.supportsTint ? 'Standard Brilliant White' : '',
                shadeHex: prod.supportsTint ? '#f8fafc' : '',
                note: String(x.packNote || '')
              };
            });
          if (Array.isArray(p.calcLogs)) state.calcLogs = p.calcLogs.filter(x => typeof x === 'string');
          if (p.branchId && getBranch(p.branchId)) state.branchId = p.branchId;
          if (typeof p.notes === 'string') state.notes = p.notes;
          saveState();
        }
      }
    } catch { /* ignore storage restrictions */ }
  })();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(state));
    } catch { /* ignore */ }
  }

  function totalCartCount() {
    return state.cart.reduce((acc, item) => acc + item.qty, 0);
  }

  const quoteCountEl = document.getElementById('quote-count');
  const quotePillBtn = document.getElementById('quote-pill');

  function updateQuoteBadge() {
    if (quoteCountEl) quoteCountEl.textContent = String(totalCartCount());
  }

  function triggerPillSquish() {
    if (!quotePillBtn || typeof quotePillBtn.animate !== 'function') return;
    quotePillBtn.animate([
      { transform: 'scale(1, 1)' },
      { transform: 'scale(1.14, 0.86)', offset: 0.28 },
      { transform: 'scale(0.95, 1.07)', offset: 0.58 },
      { transform: 'scale(1.02, 0.98)', offset: 0.80 },
      { transform: 'scale(1, 1)' }
    ], { duration: 540, easing: 'ease-out' });
  }

  function addCompositeLine(opts) {
    const prod = getProduct(opts.id);
    if (!prod) return null;
    const qty = Math.floor(Number(opts.qty) || 0);
    if (qty < 1) return null;
    const packSize = String(opts.packSize || prod.packs?.[0] || 'Unit');
    const supportsTint = Boolean(prod.supportsTint);
    const shadeCode = supportsTint ? String(opts.shadeCode || 'STD') : '';
    const shadeName = supportsTint
      ? String(opts.shadeName || (shadeCode === 'STD' ? 'Standard Brilliant White' : shadeCode))
      : '';
    const shadeHex = supportsTint ? String(opts.shadeHex || '#f8fafc') : '';
    const note = String(opts.note || '');
    const lineKey = makeLineKey(prod.id, packSize, shadeCode);

    if (opts.replaceLineKey && opts.replaceLineKey !== lineKey) {
      state.cart = state.cart.filter(x => x.lineKey !== opts.replaceLineKey);
    }

    const existing = state.cart.find(x => x.lineKey === lineKey);
    if (existing) {
      if (opts.replaceLineKey === lineKey) {
        existing.qty = qty;
        existing.note = note;
      } else {
        existing.qty += qty;
        if (note) existing.note = existing.note ? `${existing.note} | ${note}` : note;
      }
    } else {
      state.cart.push({
        lineKey,
        id: prod.id,
        qty,
        packSize,
        shadeCode,
        shadeName,
        shadeHex,
        note
      });
    }
    saveState();
    /* Subpage Flow Studio Video Controls */
  const subReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.studio-video-card').forEach(card => {
    const vid = card.querySelector('video');
    const btn = card.querySelector('[data-video-toggle]');
    if (!vid || !btn) return;
    const syncBtn = () => {
      btn.textContent = vid.paused ? 'Play' : 'Pause';
      btn.setAttribute('aria-label', vid.paused ? 'Play studio video' : 'Pause studio video');
    };
    if (subReduced) {
      try { vid.pause(); } catch {}
    }
    syncBtn();
    btn.addEventListener('click', () => {
      if (vid.paused) {
        const p = vid.play();
        if (p && p.catch) p.catch(() => {});
      } else {
        vid.pause();
      }
    });
    vid.addEventListener('play', syncBtn);
    vid.addEventListener('pause', syncBtn);
  });

  updateQuoteBadge();
    renderDrawer();
    return lineKey;
  }

  function addToCart(skuId, addQty = 1, packNote = '') {
    const prod = getProduct(skuId);
    if (!prod) return;
    addCompositeLine({
      id: skuId,
      qty: addQty,
      packSize: prod.packs?.[0] || 'Unit',
      shadeCode: prod.supportsTint ? 'STD' : '',
      shadeName: prod.supportsTint ? 'Standard Brilliant White' : '',
      shadeHex: prod.supportsTint ? '#f8fafc' : '',
      note: packNote
    });
  }

  function setLineQty(lineKey, delta) {
    const idx = state.cart.findIndex(item => item.lineKey === lineKey);
    if (idx === -1) return;
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
    saveState();
    /* Subpage Flow Studio Video Controls */
  const subReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.studio-video-card').forEach(card => {
    const vid = card.querySelector('video');
    const btn = card.querySelector('[data-video-toggle]');
    if (!vid || !btn) return;
    const syncBtn = () => {
      btn.textContent = vid.paused ? 'Play' : 'Pause';
      btn.setAttribute('aria-label', vid.paused ? 'Play studio video' : 'Pause studio video');
    };
    if (subReduced) {
      try { vid.pause(); } catch {}
    }
    syncBtn();
    btn.addEventListener('click', () => {
      if (vid.paused) {
        const p = vid.play();
        if (p && p.catch) p.catch(() => {});
      } else {
        vid.pause();
      }
    });
    vid.addEventListener('play', syncBtn);
    vid.addEventListener('pause', syncBtn);
  });

  updateQuoteBadge();
    renderDrawer();
  }

  function removeLine(lineKey) {
    state.cart = state.cart.filter(item => item.lineKey !== lineKey);
    saveState();
    /* Subpage Flow Studio Video Controls */
  const subReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.studio-video-card').forEach(card => {
    const vid = card.querySelector('video');
    const btn = card.querySelector('[data-video-toggle]');
    if (!vid || !btn) return;
    const syncBtn = () => {
      btn.textContent = vid.paused ? 'Play' : 'Pause';
      btn.setAttribute('aria-label', vid.paused ? 'Play studio video' : 'Pause studio video');
    };
    if (subReduced) {
      try { vid.pause(); } catch {}
    }
    syncBtn();
    btn.addEventListener('click', () => {
      if (vid.paused) {
        const p = vid.play();
        if (p && p.catch) p.catch(() => {});
      } else {
        vid.pause();
      }
    });
    vid.addEventListener('play', syncBtn);
    vid.addEventListener('pause', syncBtn);
  });

  updateQuoteBadge();
    renderDrawer();
  }

  /* ==========================================================================
     2. SHARED UI SHELL: MOBILE MENU, QUOTE DRAWER, TDS MODAL, FLY ANIMATION
     ========================================================================== */
  const menuToggleBtn = document.getElementById('nav-menu-toggle');
  const mobileNavPanel = document.getElementById('mobile-nav-panel');
  if (menuToggleBtn && mobileNavPanel) {
    menuToggleBtn.addEventListener('click', () => {
      const open = mobileNavPanel.classList.toggle('open');
      menuToggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mobileNavPanel.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        mobileNavPanel.classList.remove('open');
        menuToggleBtn.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('click', ev => {
      if (mobileNavPanel.classList.contains('open') && !mobileNavPanel.contains(ev.target) && !menuToggleBtn.contains(ev.target)) {
        mobileNavPanel.classList.remove('open');
        menuToggleBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  const navSearchBtn = document.getElementById('nav-search-btn');
  if (navSearchBtn) {
    navSearchBtn.addEventListener('click', () => {
      const catSearch = document.getElementById('catalog-search');
      const shadeSearch = document.getElementById('studio-shade-search');
      if (catSearch) {
        catSearch.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => catSearch.focus(), 350);
      } else if (shadeSearch) {
        shadeSearch.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => shadeSearch.focus(), 350);
      } else {
        window.location.href = routeUrl('sandtex/colours/');
      }
    });
  }

  function flyToQuotePill(sourceEl, tintHex, onLand) {
    const target = quotePillBtn;
    if (!target || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !sourceEl) {
      onLand();
      triggerPillSquish();
      return;
    }
    const sRect = sourceEl.getBoundingClientRect();
    const tRect = target.getBoundingClientRect();
    const sx = sRect.left + sRect.width / 2;
    const sy = sRect.top + sRect.height / 2;
    const ex = tRect.left + tRect.width / 2;
    const ey = tRect.top + tRect.height / 2;
    const cx = (sx + ex) / 2;
    const cy = Math.min(sy, ey) - Math.max(90, Math.abs(ex - sx) * 0.22);

    const isImg = sourceEl.tagName === 'IMG';
    const clone = isImg ? document.createElement('img') : document.createElement('div');
    clone.className = 'fly-clone';
    if (isImg) {
      clone.src = sourceEl.currentSrc || sourceEl.src;
      clone.alt = '';
    } else {
      clone.style.background = tintHex || '#cd9f6e';
      clone.style.borderRadius = '14px';
      clone.style.border = '2px solid rgba(255,255,255,0.6)';
      clone.style.boxShadow = '0 10px 26px rgba(0,0,0,0.45)';
    }
    document.body.appendChild(clone);

    const duration = 950;
    const t0 = performance.now();
    const easeInOutCubic = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

    function step(now) {
      const raw = (now - t0) / duration;
      const t = raw >= 1 ? 1 : raw;
      const e = easeInOutCubic(t);
      const x = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * cx + e * e * ex;
      const y = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * cy + e * e * ey;
      const scale = t <= 0.14 ? 1 + 0.06 * (t / 0.14) : 1.06 - 0.84 * ((t - 0.14) / 0.86);
      const rot = 14 * Math.sin(Math.PI * t);
      const opacity = t < 0.90 ? 1 : Math.max(0, 1 - (t - 0.90) / 0.10);

      clone.style.opacity = String(opacity);
      clone.style.transform = `translate3d(${(x - 42).toFixed(1)}px, ${(y - 32).toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(2)}deg)`;

      if (t < 1) requestAnimationFrame(step);
      else {
        clone.remove();
        onLand();
        triggerPillSquish();
      }
    }
    requestAnimationFrame(step);
  }

  /* Quote Drawer Wiring */
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const drawerEl = document.getElementById('quote-drawer');
  const closeDrawerBtn = document.getElementById('close-drawer-btn');
  const quoteBranchSelect = document.getElementById('quote-branch');
  const drawerBranchPreview = document.getElementById('drawer-branch-preview');
  const cartItemsContainer = document.getElementById('cart-items-container');
  const calcLogContainer = document.getElementById('calc-log-container');
  const calcLogList = document.getElementById('calc-log-list');
  const quoteNotesInput = document.getElementById('quote-notes');
  const whatsappSubmitLink = document.getElementById('whatsapp-submit-link');
  const drawerCallLink = document.getElementById('drawer-call-link');
  const clearCartBtn = document.getElementById('clear-cart-btn');

  if (quoteBranchSelect && BRANCHES.length) {
    quoteBranchSelect.innerHTML = '';
    BRANCHES.forEach(b => {
      const opt = document.createElement('option');
      opt.value = b.id;
      opt.textContent = b.name;
      quoteBranchSelect.appendChild(opt);
    });
    quoteBranchSelect.value = state.branchId;
    quoteBranchSelect.addEventListener('change', () => {
      state.branchId = quoteBranchSelect.value;
      saveState();
      renderDrawer();
    });
  }

  if (quoteNotesInput) {
    quoteNotesInput.value = state.notes;
    quoteNotesInput.addEventListener('input', () => {
      state.notes = quoteNotesInput.value;
      saveState();
      updateWhatsAppHref();
    });
  }

  if (clearCartBtn) {
    clearCartBtn.addEventListener('click', () => {
      state.cart = [];
      state.calcLogs = [];
      saveState();
      /* Subpage Flow Studio Video Controls */
  const subReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.studio-video-card').forEach(card => {
    const vid = card.querySelector('video');
    const btn = card.querySelector('[data-video-toggle]');
    if (!vid || !btn) return;
    const syncBtn = () => {
      btn.textContent = vid.paused ? 'Play' : 'Pause';
      btn.setAttribute('aria-label', vid.paused ? 'Play studio video' : 'Pause studio video');
    };
    if (subReduced) {
      try { vid.pause(); } catch {}
    }
    syncBtn();
    btn.addEventListener('click', () => {
      if (vid.paused) {
        const p = vid.play();
        if (p && p.catch) p.catch(() => {});
      } else {
        vid.pause();
      }
    });
    vid.addEventListener('play', syncBtn);
    vid.addEventListener('pause', syncBtn);
  });

  updateQuoteBadge();
      renderDrawer();
    });
  }

  function trackLeadEvent(eventName, params = {}, adsLabelKey = '') {
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, params);
        const label = adsLabelKey && DATA.meta?.conversions?.[adsLabelKey];
        if (label && DATA.meta?.gtagId) {
          window.gtag('event', 'conversion', { send_to: `${DATA.meta.gtagId}/${label}` });
        }
      }
    } catch {}
  }

  function buildBoqLines() {
    const branch = getBranch(state.branchId);
    const lines = [];
    const isFestiveActive = document.documentElement.getAttribute('data-season') === 'festive';
    lines.push(isFestiveActive ? "Season's Greetings MicMag Homes & Fittings Desk," : 'Hello MicMag Homes & Fittings Desk,');
    lines.push('Please share pricing & Lagos stock availability for my Quote List:');
    lines.push('');
    if (state.cart.length === 0) {
      lines.push('(No specific SKUs attached yet — I would like product guidance.)');
    } else {
      state.cart.forEach((item, i) => {
        const p = getProduct(item.id);
        if (!p) return;
        const packLabel = item.packSize ? `${item.packSize} ` : '';
        const shadeLabel = item.shadeName
          ? (item.shadeCode && item.shadeCode !== 'STD'
            ? ` — Shade: ${item.shadeName} (${item.shadeCode})`
            : ` — ${item.shadeName}`)
          : '';
        const noteStr = item.note ? ` [${item.note}]` : '';
        lines.push(`${i + 1}. ${p.name} — Qty: ${item.qty} × ${packLabel.trim()}${shadeLabel}${noteStr}`);
      });
    }
    if (state.calcLogs.length) {
      lines.push('');
      lines.push('Estimator Notes:');
      state.calcLogs.forEach(log => lines.push(`- ${log}`));
    }
    lines.push('');
    if (branch) {
      lines.push(`Preferred Lagos Showroom: ${branch.name}`);
    }
    if (state.notes.trim()) {
      lines.push(`Delivery / Project Details: ${state.notes.trim()}`);
    }
    return lines;
  }

  function updateWhatsAppHref() {
    if (!whatsappSubmitLink) return;
    const branch = getBranch(state.branchId);
    const lines = buildBoqLines();
    whatsappSubmitLink.href = `https://wa.me/${DEFAULT_WA}?text=${encodeURIComponent(lines.join('\n'))}`;
    if (drawerCallLink && branch) {
      drawerCallLink.href = `tel:${branch.primaryTel}`;
      drawerCallLink.textContent = `Call Branch (${branch.phones[0]})`;
    }
  }

  if (whatsappSubmitLink) {
    whatsappSubmitLink.addEventListener('click', () => {
      const totalQty = state.cart.reduce((s, it) => s + Number(it.qty || 0), 0);
      trackLeadEvent('contact_whatsapp', { branch_id: state.branchId, item_count: totalQty }, 'whatsappSendLabel');
    });
  }

  const copyBoqBtn = document.getElementById('copy-boq-btn');
  if (copyBoqBtn) {
    copyBoqBtn.addEventListener('click', async () => {
      const text = buildBoqLines().join('\n');
      let copied = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
          copied = true;
        }
      } catch {}
      if (!copied) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        try { copied = document.execCommand('copy'); } catch {}
        document.body.removeChild(ta);
      }
      const totalQty = state.cart.reduce((s, it) => s + Number(it.qty || 0), 0);
      trackLeadEvent('boq_copy', { branch_id: state.branchId, item_count: totalQty });
      const orig = copyBoqBtn.dataset.origLabel || copyBoqBtn.textContent;
      copyBoqBtn.dataset.origLabel = orig;
      copyBoqBtn.textContent = copied ? 'Copied ✓' : 'Select & Copy';
      setTimeout(() => { copyBoqBtn.textContent = orig; }, 2000);
    });
  }

  const printBoqBtn = document.getElementById('print-boq-btn');
  if (printBoqBtn) {
    printBoqBtn.addEventListener('click', () => {
      const sheet = document.getElementById('boq-print-sheet');
      const branch = getBranch(state.branchId);
      const today = new Date().toLocaleDateString('en-NG', { year: 'numeric', month: 'short', day: 'numeric' });
      const rows = state.cart.map((item, idx) => {
        const p = getProduct(item.id);
        if (!p) return '';
        const shade = item.shadeName
          ? `${item.shadeName}${item.shadeCode && item.shadeCode !== 'STD' ? ` (${item.shadeCode})` : ''}`
          : 'Standard / Factory';
        return `<tr><td>${idx + 1}</td><td>${esc(p.name)}</td><td>${esc(item.packSize || 'Unit')}</td><td>${esc(shade)}</td><td style="text-align:center">${esc(item.qty)}</td><td>${esc(item.note || '—')}</td></tr>`;
      }).join('');
      if (sheet) {
        sheet.innerHTML = `
          <div class="print-head">
            <div>
              <h1>MicMag Homes &amp; Fittings</h1>
              <p>Official CAP Plc Dealer (Sandtex &amp; Caplux) • Curated Roca Sanitary Ware • Lagos, Nigeria</p>
            </div>
            <div class="print-meta">
              <strong>Project BOQ Sheet</strong><br>
              Date: ${esc(today)}<br>
              Desk: ${esc(DATA.meta?.centralPhoneDisplay || '+234 705 294 0445')}
            </div>
          </div>
          ${branch ? `<p class="print-branch"><strong>Preferred Showroom:</strong> ${esc(branch.name)} — ${esc(branch.address)} (${esc(branch.phones[0])})</p>` : ''}
          <table class="print-table">
            <thead><tr><th>#</th><th>Product</th><th>Pack</th><th>Shade / Code</th><th style="text-align:center">Qty</th><th>Notes</th></tr></thead>
            <tbody>${rows || '<tr><td colspan="6">No SKUs attached yet — please advise on stock &amp; pricing.</td></tr>'}</tbody>
          </table>
          ${state.calcLogs.length ? `<div class="print-notes"><strong>Estimator Notes:</strong><ul>${state.calcLogs.map(l => `<li>${esc(l)}</li>`).join('')}</ul></div>` : ''}
          ${state.notes.trim() ? `<div class="print-notes"><strong>Delivery / Site Details:</strong> ${esc(state.notes.trim())}</div>` : ''}
          <p class="print-foot">Generated from www.micmaghomes.com • Confirm live pricing &amp; stock via WhatsApp +234 705 294 0445 or ${esc(DATA.meta?.email || 'micmaghomesfittings@gmail.com')}</p>
        `;
      }
      const totalQty = state.cart.reduce((s, it) => s + Number(it.qty || 0), 0);
      trackLeadEvent('boq_print', { branch_id: state.branchId, item_count: totalQty });
      try { window.print(); } catch {}
    });
  }

  document.addEventListener('click', ev => {
    const tel = ev.target && ev.target.closest ? ev.target.closest('a[href^="tel:"]') : null;
    if (tel) {
      trackLeadEvent('contact_phone', { phone: tel.getAttribute('href') || '' }, 'phoneCallLabel');
      return;
    }
    const pdf = ev.target && ev.target.closest ? ev.target.closest('a[href*="Sandtex_Colour_Chart.pdf"]') : null;
    if (pdf) {
      trackLeadEvent('download_chart_pdf', { route: location.pathname });
    }
  });

  function renderDrawer() {
    if (!cartItemsContainer) return;
    const branch = getBranch(state.branchId);
    if (drawerBranchPreview && branch) {
      drawerBranchPreview.innerHTML = `<strong>${esc(branch.name)}</strong><br>${esc(branch.address)}<br>Hours: ${esc(branch.hours)}`;
    }
    if (!state.cart.length) {
      cartItemsContainer.innerHTML = `<div class="drawer-empty">Your quote list is empty. Choose Sandtex shades, Caplux prep primers, or Roca bathroom fittings from the catalog to generate a coded Lagos BOQ.</div>`;
    } else {
      cartItemsContainer.innerHTML = state.cart.map(item => {
        const p = getProduct(item.id);
        if (!p) return '';
        const shadeBlock = p.supportsTint
          ? `<div class="drawer-shade-row">
              <span class="drawer-shade-pill">
                <span class="drawer-shade-dot" style="background:${esc(item.shadeHex || '#f8fafc')}"></span>
                <span>${esc(item.shadeName || 'Standard Brilliant White')}${item.shadeCode && item.shadeCode !== 'STD' ? ` (${esc(item.shadeCode)})` : ''}</span>
              </span>
              <button type="button" class="drawer-edit-btn" data-edit-line="${esc(item.lineKey)}">Change Shade / Pack</button>
            </div>`
          : (p.packs && p.packs.length > 1
            ? `<div class="drawer-shade-row"><button type="button" class="drawer-edit-btn" data-edit-line="${esc(item.lineKey)}">Pack: ${esc(item.packSize)} (Change)</button></div>`
            : '');
        return `
          <div class="drawer-item">
            <img class="drawer-thumb" src="${esc(assetUrl(p.img))}" alt="${esc(p.name)}" />
            <div>
              <h4 class="drawer-item-title">${esc(p.name)}</h4>
              <div class="drawer-item-role">${esc(item.packSize)} • ${esc(p.catLabel)}${item.note ? ` • ${esc(item.note)}` : ''}</div>
              ${shadeBlock}
              <div class="qty-row">
                <button type="button" class="qty-btn" aria-label="Decrease quantity" data-qty-line="${esc(item.lineKey)}" data-delta="-1">−</button>
                <span class="qty-val">${item.qty}</span>
                <button type="button" class="qty-btn" aria-label="Increase quantity" data-qty-line="${esc(item.lineKey)}" data-delta="1">+</button>
                <button type="button" class="remove-btn" data-rm-line="${esc(item.lineKey)}">Remove</button>
              </div>
            </div>
          </div>
        `;
      }).join('');

      cartItemsContainer.querySelectorAll('[data-qty-line]').forEach(btn => {
        btn.addEventListener('click', () => {
          setLineQty(btn.getAttribute('data-qty-line'), Number(btn.getAttribute('data-delta')));
        });
      });
      cartItemsContainer.querySelectorAll('[data-rm-line]').forEach(btn => {
        btn.addEventListener('click', () => removeLine(btn.getAttribute('data-rm-line')));
      });
      cartItemsContainer.querySelectorAll('[data-edit-line]').forEach(btn => {
        btn.addEventListener('click', () => {
          const line = state.cart.find(x => x.lineKey === btn.getAttribute('data-edit-line'));
          if (line) {
            openConfigModal({
              id: line.id,
              packSize: line.packSize,
              qty: line.qty,
              shadeCode: line.shadeCode,
              shadeName: line.shadeName,
              shadeHex: line.shadeHex,
              replaceLineKey: line.lineKey
            });
          }
        });
      });
    }

    if (calcLogContainer && calcLogList) {
      if (state.calcLogs.length) {
        calcLogContainer.hidden = false;
        calcLogList.innerHTML = state.calcLogs.map(log => `<div>• ${esc(log)}</div>`).join('');
      } else {
        calcLogContainer.hidden = true;
      }
    }
    updateWhatsAppHref();
  }

  function openDrawer() {
    if (!drawerEl || !drawerBackdrop) return;
    drawerEl.classList.add('open');
    drawerBackdrop.classList.add('open');
    drawerEl.setAttribute('aria-hidden', 'false');
    renderDrawer();
  }

  function closeDrawer() {
    if (!drawerEl || !drawerBackdrop) return;
    drawerEl.classList.remove('open');
    drawerBackdrop.classList.remove('open');
    drawerEl.setAttribute('aria-hidden', 'true');
  }

  if (quotePillBtn) quotePillBtn.addEventListener('click', openDrawer);
  if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', closeDrawer);
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeDrawer);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (drawerEl && drawerEl.classList.contains('open')) closeDrawer();
      if (mobileNavPanel && mobileNavPanel.classList.contains('open')) {
        mobileNavPanel.classList.remove('open');
        if (menuToggleBtn) menuToggleBtn.setAttribute('aria-expanded', 'false');
      }
    }
  });

  /* ==========================================================================
     3. TDS SPECIFICATION MODAL
     ========================================================================== */
  const tdsModal = document.getElementById('tds-modal');
  const tdsTitle = document.getElementById('tds-title');
  const tdsSubtitle = document.getElementById('tds-subtitle');
  const tdsList = document.getElementById('tds-list');
  const tdsCloseBtn = document.getElementById('tds-close-btn');
  const tdsCloseFooter = document.getElementById('tds-close-footer');
  const tdsAddQuoteBtn = document.getElementById('tds-add-quote-btn');
  let activeTdsSkuId = null;

  function openTdsModal(skuId) {
    const p = getProduct(skuId);
    if (!p || !tdsModal) return;
    activeTdsSkuId = skuId;
    if (tdsTitle) tdsTitle.textContent = p.name;
    if (tdsSubtitle) tdsSubtitle.textContent = p.role;
    if (tdsList) {
      tdsList.innerHTML = Object.entries(p.tds || {}).map(([k, v]) => `
        <div class="tds-row">
          <dt>${esc(k)}</dt>
          <dd>${esc(v)}</dd>
        </div>
      `).join('');
    }
    if (tdsAddQuoteBtn) {
      tdsAddQuoteBtn.textContent = p.supportsTint ? 'Choose Shade & Qty' : 'Set Qty & Quote';
    }
    tdsModal.showModal();
  }

  if (tdsCloseBtn) tdsCloseBtn.addEventListener('click', () => tdsModal.close());
  if (tdsCloseFooter) tdsCloseFooter.addEventListener('click', () => tdsModal.close());
  if (tdsModal) {
    tdsModal.addEventListener('click', ev => { if (ev.target === tdsModal) tdsModal.close(); });
  }
  if (tdsAddQuoteBtn) {
    tdsAddQuoteBtn.addEventListener('click', () => {
      if (!activeTdsSkuId) return;
      tdsModal.close();
      openConfigModal({ id: activeTdsSkuId });
    });
  }

  /* ==========================================================================
     4. CONFIGURATOR MODAL (#config-modal) FOR 120 SANDTEX SHADES & PACK SIZES
     ========================================================================== */
  const cfgModal = document.getElementById('config-modal');
  let cfgState = {
    id: 'sandtex-satin',
    packSize: '20L',
    qty: 0,
    shadeCode: 'STD',
    shadeName: 'Standard Brilliant White',
    shadeHex: '#f8fafc',
    family: 'all',
    query: '',
    allowProductSwitch: false,
    replaceLineKey: null,
    triggerEl: null,
    note: '',
    extraPacks: [],
    pendingCalcLog: null,
    onConfirm: null
  };

  function getTintableProducts() {
    return PRODUCTS.filter(p => p.supportsTint);
  }

  function filterShades(family, q) {
    const query = (q || '').trim().toLowerCase();
    return ALL_SHADES.filter(s => {
      if (family === 'popular' && !s.popular) return false;
      if (family !== 'all' && family !== 'popular' && s.family !== family) return false;
      if (!query) return true;
      const hay = [s.name, s.code, s.familyLabel, s.hex, ...(s.aliases || [])].join(' ').toLowerCase();
      return hay.includes(query);
    });
  }

  function renderConfigModal() {
    if (!cfgModal) return;
    const prod = getProduct(cfgState.id) || getProduct('sandtex-satin');
    const eyebrowEl = document.getElementById('cfg-eyebrow');
    const titleEl = document.getElementById('cfg-title');
    const subEl = document.getElementById('cfg-sub');
    const prodSelectWrap = document.getElementById('cfg-prod-wrap');
    const prodSelect = document.getElementById('cfg-prod-select');
    const packRow = document.getElementById('cfg-pack-row');
    const shadeSection = document.getElementById('cfg-shade-section');
    const qtyInput = document.getElementById('cfg-qty');
    const submitBtn = document.getElementById('cfg-confirm-btn');

    if (eyebrowEl) eyebrowEl.textContent = prod.supportsTint ? 'Oworonshoki 120+ Tinting Configurator' : 'MicMag Quote Quantity';
    if (titleEl) titleEl.textContent = cfgState.replaceLineKey ? `Update: ${prod.name}` : `Configure: ${prod.name}`;
    if (subEl) subEl.textContent = prod.role;
    if (submitBtn) submitBtn.textContent = cfgState.replaceLineKey ? 'Save Changes to Quote' : '+ Add to Quote BOQ';

    if (prodSelectWrap && prodSelect) {
      if (cfgState.allowProductSwitch) {
        prodSelectWrap.hidden = false;
        prodSelect.innerHTML = getTintableProducts().map(tp =>
          `<option value="${esc(tp.id)}">${esc(tp.name)} (${esc((tp.packs || []).join(' / '))})</option>`
        ).join('');
        prodSelect.value = prod.id;
      } else {
        prodSelectWrap.hidden = true;
      }
    }

    const packs = prod.packs || ['Unit'];
    if (!packs.includes(cfgState.packSize)) cfgState.packSize = packs[0];
    if (packRow) {
      packRow.innerHTML = packs.map(pk =>
        `<button type="button" class="cfg-pack-btn ${pk === cfgState.packSize ? 'active' : ''}" data-cfg-pack="${esc(pk)}">${esc(pk)}</button>`
      ).join('');
      packRow.querySelectorAll('[data-cfg-pack]').forEach(btn => {
        btn.addEventListener('click', () => {
          cfgState.packSize = btn.getAttribute('data-cfg-pack');
          renderConfigModal();
        });
      });
    }
    if (qtyInput) qtyInput.value = String(cfgState.qty);
    const qtyFb = document.getElementById('cfg-qty-feedback');
    if (qtyFb && cfgState.qty >= 1) qtyFb.hidden = true;

    const extraNoteEl = document.getElementById('cfg-extra-note');
    if (extraNoteEl) {
      if (cfgState.extraPacks && cfgState.extraPacks.length) {
        extraNoteEl.hidden = false;
        extraNoteEl.textContent = `+ ${cfgState.extraPacks.map(ep => `${ep.qty} × ${ep.packSize}`).join(', ')} remainder pack(s) will also be added in the same chosen shade.`;
      } else {
        extraNoteEl.hidden = true;
      }
    }

    if (shadeSection) {
      shadeSection.hidden = !prod.supportsTint;
      if (prod.supportsTint) {
        const prevChip = document.getElementById('cfg-preview-chip');
        const prevTitle = document.getElementById('cfg-preview-title');
        const prevCode = document.getElementById('cfg-preview-code');
        if (prevChip) prevChip.style.background = cfgState.shadeHex || '#f8fafc';
        if (prevTitle) prevTitle.textContent = cfgState.shadeName || 'Standard Brilliant White';
        if (prevCode) prevCode.textContent = cfgState.shadeCode === 'STD'
          ? 'Un-tinted Factory Base'
          : (cfgState.shadeCode === 'CUSTOM'
            ? 'Custom Sample Match at MicMag Oworonshoki Tinting Centre'
            : `${cfgState.shadeCode} • ${String(cfgState.shadeHex || '').toUpperCase()}`);

        const familyPills = document.getElementById('cfg-family-pills');
        if (familyPills) {
          const tabs = [
            { k: 'all', l: `All (${ALL_SHADES.length})` },
            { k: 'popular', l: 'Popular (12)' },
            { k: 'blues', l: 'Blues (20)' },
            { k: 'greens', l: 'Greens (20)' },
            { k: 'neutrals', l: 'Neutral (20)' },
            { k: 'oranges', l: 'Oranges (20)' },
            { k: 'reds', l: 'Reds (20)' },
            { k: 'yellows', l: 'Yellows (20)' }
          ];
          familyPills.innerHTML = tabs.map(t =>
            `<button type="button" class="cfg-pill ${cfgState.family === t.k ? 'active' : ''}" data-cfg-fam="${esc(t.k)}">${esc(t.l)}</button>`
          ).join('');
          familyPills.querySelectorAll('[data-cfg-fam]').forEach(btn => {
            btn.addEventListener('click', () => {
              cfgState.family = btn.getAttribute('data-cfg-fam');
              renderConfigModal();
            });
          });
        }

        const grid = document.getElementById('cfg-swatch-grid');
        if (grid) {
          const matches = filterShades(cfgState.family, cfgState.query);
          const specials = (!cfgState.query && (cfgState.family === 'all' || cfgState.family === 'popular'))
            ? [
                { code: 'STD', name: 'Standard Brilliant White', hex: '#f8fafc', label: 'Factory Base' },
                { code: 'CUSTOM', name: 'Custom Sample Match', hex: 'linear-gradient(135deg,#cf9e61,#1d4ed8,#15803d)', label: 'Oworonshoki Tint' }
              ]
            : [];
          grid.innerHTML = [
            ...specials.map(sp => `
              <button type="button" class="cfg-swatch-card ${cfgState.shadeCode === sp.code ? 'active' : ''}"
                data-pick-code="${esc(sp.code)}" data-pick-name="${esc(sp.name)}" data-pick-hex="${esc(sp.code === 'CUSTOM' ? '#cd9f6e' : sp.hex)}">
                <div class="cfg-swatch-color" style="background:${sp.hex}"></div>
                <div class="cfg-swatch-name">${esc(sp.name)}</div>
                <div class="cfg-swatch-code">${esc(sp.label)}</div>
              </button>
            `),
            ...matches.map(sh => `
              <button type="button" class="cfg-swatch-card ${cfgState.shadeCode === sh.code ? 'active' : ''}"
                data-pick-code="${esc(sh.code)}" data-pick-name="${esc(sh.name)}" data-pick-hex="${esc(sh.hex)}">
                <div class="cfg-swatch-color" style="background:${esc(sh.hex)}"></div>
                <div class="cfg-swatch-name">${esc(sh.name)}</div>
                <div class="cfg-swatch-code">${esc(sh.code)} • ${esc(sh.hex.toUpperCase())}</div>
              </button>
            `)
          ].join('') || `<div class="muted" style="grid-column:1/-1;padding:18px;font-size:13px">No matching shades for "${esc(cfgState.query)}".</div>`;

          grid.querySelectorAll('[data-pick-code]').forEach(btn => {
            btn.addEventListener('click', () => {
              cfgState.shadeCode = btn.getAttribute('data-pick-code');
              cfgState.shadeName = btn.getAttribute('data-pick-name');
              cfgState.shadeHex = btn.getAttribute('data-pick-hex');
              renderConfigModal();
            });
          });
        }
      }
    }
  }

  function openConfigModal(opts = {}) {
    if (!cfgModal) {
      if (Number(opts.qty) > 0) addToCart(opts.id, opts.qty, opts.note || '');
      return;
    }
    const prod = getProduct(opts.id) || getProduct('sandtex-satin');
    const shadeObj = opts.shade || (opts.shadeCode ? getShade(opts.shadeCode) : null);
    cfgState = {
      id: prod.id,
      packSize: opts.packSize || prod.packs?.[0] || 'Unit',
      qty: (opts.qty !== undefined && Number(opts.qty) > 0) ? Math.floor(Number(opts.qty)) : 0,
      shadeCode: shadeObj ? shadeObj.code : (opts.shadeCode || 'STD'),
      shadeName: shadeObj ? shadeObj.name : (opts.shadeName || 'Standard Brilliant White'),
      shadeHex: shadeObj ? shadeObj.hex : (opts.shadeHex || '#f8fafc'),
      family: shadeObj ? shadeObj.family : 'all',
      query: '',
      allowProductSwitch: Boolean(opts.allowProductSwitch),
      replaceLineKey: opts.replaceLineKey || null,
      triggerEl: opts.triggerEl || null,
      note: opts.note || '',
      extraPacks: Array.isArray(opts.extraPacks) ? opts.extraPacks : [],
      pendingCalcLog: opts.pendingCalcLog || null,
      onConfirm: typeof opts.onConfirm === 'function' ? opts.onConfirm : null
    };
    const searchEl = document.getElementById('cfg-search');
    if (searchEl) searchEl.value = '';
    const fbEl = document.getElementById('cfg-qty-feedback');
    if (fbEl) fbEl.hidden = true;
    renderConfigModal();
    if (!cfgModal.open) cfgModal.showModal();
  }

  if (cfgModal) {
    const closeCfg = document.getElementById('cfg-close-btn');
    const cancelCfg = document.getElementById('cfg-cancel-btn');
    const confirmCfg = document.getElementById('cfg-confirm-btn');
    const qtyEl = document.getElementById('cfg-qty');
    const searchEl = document.getElementById('cfg-search');
    const prodSel = document.getElementById('cfg-prod-select');

    if (closeCfg) closeCfg.addEventListener('click', () => cfgModal.close());
    if (cancelCfg) cancelCfg.addEventListener('click', () => cfgModal.close());
    cfgModal.addEventListener('click', ev => { if (ev.target === cfgModal) cfgModal.close(); });
    if (qtyEl) qtyEl.addEventListener('input', () => {
      const parsed = parseInt(qtyEl.value, 10);
      cfgState.qty = Number.isFinite(parsed) && parsed > 0 ? Math.min(500, parsed) : 0;
      const fb = document.getElementById('cfg-qty-feedback');
      if (fb && cfgState.qty >= 1) fb.hidden = true;
    });
    if (searchEl) searchEl.addEventListener('input', () => { cfgState.query = searchEl.value; renderConfigModal(); });
    if (prodSel) prodSel.addEventListener('change', () => { cfgState.id = prodSel.value; cfgState.packSize = getProduct(cfgState.id)?.packs?.[0] || '20L'; renderConfigModal(); });
    if (confirmCfg) {
      confirmCfg.addEventListener('click', () => {
        const parsedQty = qtyEl ? parseInt(qtyEl.value, 10) : cfgState.qty;
        cfgState.qty = Number.isFinite(parsedQty) && parsedQty > 0 ? Math.min(500, parsedQty) : 0;
        const fb = document.getElementById('cfg-qty-feedback');
        if (cfgState.qty < 1) {
          if (fb) {
            fb.textContent = 'Please enter a quantity of 1 or more before adding to your quote.';
            fb.hidden = false;
          }
          if (qtyEl) { qtyEl.focus(); qtyEl.select(); }
          return;
        }
        if (fb) fb.hidden = true;
        const snap = {
          id: cfgState.id,
          qty: cfgState.qty,
          packSize: cfgState.packSize,
          shadeCode: cfgState.shadeCode,
          shadeName: cfgState.shadeName,
          shadeHex: cfgState.shadeHex,
          note: cfgState.note,
          replaceLineKey: cfgState.replaceLineKey,
          extraPacks: Array.isArray(cfgState.extraPacks) ? cfgState.extraPacks.slice() : [],
          pendingCalcLog: cfgState.pendingCalcLog,
          onConfirm: cfgState.onConfirm,
          triggerEl: cfgState.triggerEl
        };
        const origin = snap.triggerEl || document.getElementById('cfg-preview-chip');
        cfgModal.close();

        if (snap.pendingCalcLog) {
          state.calcLogs.push(snap.pendingCalcLog);
        }
        addCompositeLine({
          id: snap.id,
          qty: snap.qty,
          packSize: snap.packSize,
          shadeCode: snap.shadeCode,
          shadeName: snap.shadeName,
          shadeHex: snap.shadeHex,
          note: snap.note,
          replaceLineKey: snap.replaceLineKey
        });
        snap.extraPacks.forEach(ep => {
          addCompositeLine({
            id: snap.id,
            qty: ep.qty,
            packSize: ep.packSize,
            shadeCode: snap.shadeCode,
            shadeName: snap.shadeName,
            shadeHex: snap.shadeHex,
            note: snap.note
          });
        });
        if (snap.onConfirm) snap.onConfirm(snap);
        if (snap.replaceLineKey) openDrawer();
        flyToQuotePill(origin, snap.shadeHex, () => {});
      });
    }
  }

  /* ==========================================================================
     5. REUSABLE PRODUCT CARD GRID RENDERER (Home / Sandtex / Caplux / Roca)
     ========================================================================== */
  function renderCatalogCards(containerEl, list) {
    if (!containerEl) return;
    if (!list.length) {
      containerEl.innerHTML = `<div class="empty-catalog"><p style="margin:0 0 12px;font-weight:700;color:#fff">No matching items found.</p><button type="button" class="btn-outline-gold" data-reset-catalog>Reset Filters &amp; Show All</button></div>`;
      return;
    }
    containerEl.innerHTML = list.map(p => {
      const hasDetailPage = p.category === 'sandtex' && p.slug;
      const detailHref = hasDetailPage ? routeUrl(`sandtex/paints/${p.slug}/`) : '#';
      const titleHtml = hasDetailPage
        ? `<a class="card-title-link" href="${esc(detailHref)}">${esc(p.name)}</a>`
        : esc(p.name);
      const addBtnLabel = p.supportsTint ? 'Choose Shade & Quote' : (p.packs && p.packs.length > 1 ? 'Pack Size & Quote' : 'Set Qty & Quote');
      const specHtml = hasDetailPage
        ? `<a class="btn-tds" style="text-align:center;text-decoration:none" href="${esc(detailHref)}">Full Spec</a>`
        : `<button type="button" class="btn-tds" data-tds="${esc(p.id)}">Full Spec</button>`;
      return `
        <article class="product-card" data-sku="${esc(p.id)}">
          <div class="card-media ${p.lightBg ? 'is-light-bg' : ''} ${p.fitMode === 'contain' ? 'is-contain' : ''}">
            <span class="card-badge">${esc(p.catLabel)}</span>
            <img src="${esc(assetUrl(p.img))}" alt="${esc(p.name)}" width="640" height="480" decoding="async" loading="eager" />
          </div>
          <div class="card-body">
            <div class="card-role">${esc(p.role)}</div>
            <h3 class="card-title">${titleHtml}</h3>
            <p class="card-summary">${esc(p.summary)}</p>
            <div class="card-meta-chips">
              ${(p.chips || []).map(c => `<span class="meta-chip">${esc(c)}</span>`).join('')}
            </div>
            <div class="card-actions">
              ${specHtml}
              <button type="button" class="btn-add-quote" data-add="${esc(p.id)}">${esc(addBtnLabel)}</button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  /* Global Delegated Actions for Pre-Rendered & Dynamic Product Cards */
  document.addEventListener('click', ev => {
    const tdsBtn = ev.target.closest('[data-tds]');
    if (tdsBtn) {
      openTdsModal(tdsBtn.getAttribute('data-tds'));
      return;
    }
    const addBtn = ev.target.closest('[data-add]');
    if (addBtn) {
      const sku = addBtn.getAttribute('data-add');
      const card = addBtn.closest('.product-card');
      const imgEl = card ? card.querySelector('.card-media img') : null;
      openConfigModal({ id: sku, triggerEl: imgEl });
    }
  });

  /* Filterable Home Catalog (#catalog-grid) */
  const homeCatGrid = document.getElementById('catalog-grid');
  if (homeCatGrid) {
    let activeCat = 'all';
    let catQuery = '';
    const catCountEl = document.getElementById('catalog-count');
    const catSearchEl = document.getElementById('catalog-search');
    const tabBtns = document.querySelectorAll('.tab-btn[data-cat]');

    function applyHomeCatalog() {
      const q = catQuery.trim().toLowerCase();
      const filtered = PRODUCTS.filter(p => {
        if (activeCat !== 'all' && p.category !== activeCat) return false;
        if (!q) return true;
        return `${p.name} ${p.role} ${p.summary} ${(p.chips || []).join(' ')}`.toLowerCase().includes(q);
      });
      if (catCountEl) catCountEl.textContent = `Showing ${filtered.length} of ${PRODUCTS.length} verified items`;
      renderCatalogCards(homeCatGrid, filtered);
    }

    homeCatGrid.addEventListener('click', ev => {
      if (ev.target.closest('[data-reset-catalog]')) {
        activeCat = 'all';
        catQuery = '';
        if (catSearchEl) catSearchEl.value = '';
        tabBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-cat') === 'all'));
        applyHomeCatalog();
      }
    });

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        activeCat = btn.getAttribute('data-cat');
        tabBtns.forEach(b => b.classList.toggle('active', b === btn));
        applyHomeCatalog();
      });
    });
    if (catSearchEl) {
      catSearchEl.addEventListener('input', () => { catQuery = catSearchEl.value; applyHomeCatalog(); });
    }
    if (!homeCatGrid.querySelector('.product-card')) {
      applyHomeCatalog();
    }
  }

  /* Subpage Catalog Grids (Sandtex / Caplux / Roca) */
  document.querySelectorAll('[data-static-catalog]').forEach(el => {
    if (el.querySelector('.product-card')) return;
    const cat = el.getAttribute('data-static-catalog');
    const items = PRODUCTS.filter(p => cat === 'all' || p.category === cat);
    renderCatalogCards(el, items);
  });

  /* Signature Sandtex Shades Bar (#sig-shades-grid) */
  const sigGrid = document.getElementById('sig-shades-grid');
  if (sigGrid && ALL_SHADES.length) {
    const sigShades = ALL_SHADES.filter(s => s.popular).slice(0, 12);
    sigGrid.innerHTML = sigShades.map(sh => `
      <button type="button" class="sig-swatch-btn" data-sig-code="${esc(sh.code)}">
        <span class="sig-swatch-chip" style="background:${esc(sh.hex)}"></span>
        <span class="sig-swatch-meta">
          <strong>${esc(sh.name)}</strong>
          <span>${esc(sh.code)}</span>
        </span>
      </button>
    `).join('');
    sigGrid.querySelectorAll('[data-sig-code]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sh = getShade(btn.getAttribute('data-sig-code'));
        openConfigModal({ id: 'sandtex-satin', shade: sh, allowProductSwitch: true, triggerEl: btn });
      });
    });
  }

  /* ==========================================================================
     6. NOCTURNE HERO ENGINE (Home Page #hero)
     ========================================================================== */
  const heroEl = document.getElementById('hero');
  if (heroEl && SLIDES.length) {
    const slidesMount = document.getElementById('slides-mount');
    const headerEl = document.getElementById('top-nav');
    const dashesEl = document.getElementById('dashes');
    const prevBtn = document.getElementById('prev');
    const nextBtn = document.getElementById('next');

    slidesMount.innerHTML = SLIDES.map((s, idx) => `
      <section class="slide ${idx === 0 ? 'is-active' : ''}" data-slide="${s.id}"
        style="--slide-stage:${s.stage}; --slide-ink:${s.onLight ? '#0f1f44' : '#ffffff'}; --slide-pill:${s.pillColor}; --vy:${s.vy}; --vs:${s.vs};">
        <div class="art">
          <div class="art-frame">
            <img class="p" src="${esc(assetUrl(s.img))}" alt="${esc(s.alt)}" loading="eager" ${idx === 0 ? 'fetchpriority="high"' : ''} />
            <i class="mir l" aria-hidden="true" style="background-image:url('${esc(assetUrl(s.img))}')"></i>
            <i class="mir r" aria-hidden="true" style="background-image:url('${esc(assetUrl(s.img))}')"></i>
            <div class="vid" aria-hidden="true">
              <img class="pre" src="${esc(assetUrl(s.beforeImg || s.img))}" alt="" />
              <video muted playsinline disablepictureinpicture ${location.protocol !== 'file:' ? 'crossorigin="anonymous" ' : ''}preload="${idx === 0 ? 'auto' : 'metadata'}"></video>
            </div>
            <i class="seam" aria-hidden="true" style="background-image:url('${esc(assetUrl(s.img))}')"></i>
          </div>
        </div>
        <div class="copy">
          <div class="copy-main">
            <span class="pill">${esc(s.pillText)}</span>
            ${idx === 0 ? `<h1 class="t"><span>${esc(s.line1)}</span><span>${esc(s.line2)}</span></h1>` : `<h2 class="t"><span>${esc(s.line1)}</span><span>${esc(s.line2)}</span></h2>`}
            <p class="sub"><span>${esc(s.sub1)}</span><span>${esc(s.sub2)}</span></p>
            <div class="cta-row">
              <a href="#catalog" class="hero-btn-primary" data-hero-quote="${esc(s.quoteSku)}">Request a Quote</a>
              <a href="${esc(routeUrl(s.exploreHref || 'sandtex/'))}" class="hero-btn-secondary">Explore Range</a>
            </div>
          </div>
        </div>
      </section>
    `).join('');

    dashesEl.innerHTML = SLIDES.map((s, idx) =>
      `<button class="dash ${idx === 0 ? 'active' : ''}" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}" aria-label="Slide ${idx + 1}: ${esc(s.line1)} ${esc(s.line2)}" data-idx="${idx}"></button>`
    ).join('');

    const slideEls = Array.from(slidesMount.querySelectorAll('.slide'));
    const dashEls = Array.from(dashesEl.querySelectorAll('.dash'));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let currentU = 1;
    function fit() {
      const W = heroEl.clientWidth || window.innerWidth;
      const H = heroEl.clientHeight || window.innerHeight;
      const isSmall = W <= 820 || H > W;
      let u, ox, oy, nu;
      if (!isSmall) {
        const contain = Math.min(W / 1440, H / 900);
        const cover = Math.max(W / 1440, H / 900);
        nu = Math.min(W / 1440, Math.max(H / 900, 0.8));
        u = Math.min(cover, contain * 1.12, (H - 68 * nu) / 790);
        ox = (W - 1440 * u) / 2;
        oy = Math.min((H - 900 * u) / 2, H - 870 * u);
      } else {
        const tallestCopy = Math.max(240, ...slideEls.map(s => s.querySelector('.copy').offsetHeight || 240));
        const navH = 64, dashH = 64;
        u = Math.min(W / 600, (H - navH - dashH - tallestCopy - 8) / 425);
        u = Math.max(0.32, u);
        ox = W / 2 - 728 * u;
        oy = navH + Math.max(0, (H - navH - dashH - (425 * u + tallestCopy)) / 2) - 80 * u;
        nu = Math.max(0.62, Math.min(W / 760, 1));
      }
      currentU = u;
      document.documentElement.style.setProperty('--u', `${u}px`);
      document.documentElement.style.setProperty('--ox', `${ox}px`);
      document.documentElement.style.setProperty('--oy', `${oy}px`);
      document.documentElement.style.setProperty('--nu', String(nu));
      slideEls.forEach(s => {
        const art = s.querySelector('.art');
        if (art) {
          art.classList.toggle('gx', ox > 0.5);
          art.classList.toggle('gy', oy > 0.5);
        }
      });
      heroEl.classList.toggle('sm', isSmall);
    }

    fit();
    window.addEventListener('resize', fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

    function updateNavScrollState() {
      const scrolled = window.scrollY > Math.max(80, heroEl.offsetHeight * 0.25);
      headerEl.classList.toggle('scrolled', scrolled);
    }
    window.addEventListener('scroll', updateNavScrollState, { passive: true });
    updateNavScrollState();

    const availableVideos = {};
    SLIDES.forEach((s, i) => { if (s.video) availableVideos[i] = s.video; });
    let warmed = false;
    let autoplayTimer = null;
    let curIdx = 0;
    let switchRaf = 0;
    let switchActive = false;
    let lastInX = 0;

    function playEntrance(idx) {
      if (reducedMotion) return;
      const slide = slideEls[idx];
      const vidWrap = slide.querySelector('.vid');
      const vid = slide.querySelector('video');
      if (!vidWrap) return;
      vidWrap.classList.add('on');
      if (availableVideos[idx] && vid) {
        vid.classList.remove('on');
        const targetSrc = assetUrl(availableVideos[idx]);
        if (vid.getAttribute('src') !== targetSrc) {
          vid.setAttribute('src', targetSrc);
        }
        if (vid.readyState === 0) {
          try { vid.load(); } catch {}
        }
        let revealed = false;
        const revealVideo = () => {
          if (revealed) return;
          revealed = true;
          vid.classList.add('on');
        };
        if (vid.readyState >= 2) {
          revealVideo();
        } else {
          if (typeof vid.requestVideoFrameCallback === 'function') vid.requestVideoFrameCallback(revealVideo);
          vid.addEventListener('playing', revealVideo, { once: true });
          vid.addEventListener('canplay', revealVideo, { once: true });
        }
        try {
          vid.currentTime = 0;
          vid.playbackRate = 1.6;
          vid.defaultPlaybackRate = 1.6;
          const pr = vid.play();
          if (pr && pr.catch) pr.catch(() => {});
        } catch {}
        if (!warmed) {
          warmed = true;
          setTimeout(() => warmOtherDecoders(idx), 450);
        }
      } else {
        setTimeout(() => { if (slide.classList.contains('is-active')) vidWrap.classList.remove('on'); }, 900);
      }
    }

    function stopEntrance(idx) {
      const slide = slideEls[idx];
      const vidWrap = slide.querySelector('.vid');
      const vid = slide.querySelector('video');
      if (vidWrap) vidWrap.classList.remove('on');
      if (vid) {
        vid.classList.remove('on');
        try { vid.pause(); } catch {}
      }
    }

    function warmOtherDecoders(activeIdx) {
      SLIDES.forEach((s, idx) => {
        if (idx === activeIdx || !availableVideos[idx]) return;
        const vid = slideEls[idx].querySelector('video');
        if (!vid || vid.getAttribute('src')) return;
        vid.setAttribute('src', assetUrl(availableVideos[idx]));
        const pr = vid.play();
        if (pr && pr.then) {
          pr.then(() => {
            setTimeout(() => {
              try { vid.pause(); vid.currentTime = 0; } catch {}
            }, 120);
          }).catch(() => {});
        }
      });
    }

    if (location.protocol !== 'file:') {
      fetch(assetUrl('assets/hero/manifest.json'))
        .then(r => (r.ok ? r.json() : null))
        .then(m => {
          if (m && Array.isArray(m.videos)) {
            m.videos.forEach((v, i) => { if (v) availableVideos[i] = v; });
          }
        })
        .catch(() => {});
    }
    const p0 = slideEls[0]?.querySelector('img.p');
    const dec0 = p0 && p0.decode ? p0.decode().catch(() => {}) : Promise.resolve();
    Promise.race([dec0, new Promise(r => setTimeout(r, 400))]).then(() => {
      playEntrance(curIdx);
      if (!autoplayTimer) restartAutoplay();
    });

    function syncUIForSlide(idx) {
      const s = SLIDES[idx];
      document.documentElement.style.setProperty('--stage', s.stage);
      document.documentElement.style.setProperty('--navInk', s.navInk);
      headerEl.classList.toggle('on-light', Boolean(s.onLight));
      heroEl.classList.toggle('on-light', Boolean(s.onLight));
      dashEls.forEach((d, i) => {
        d.classList.toggle('active', i === idx);
        d.setAttribute('aria-selected', i === idx ? 'true' : 'false');
      });
    }
    syncUIForSlide(0);

    function createGhosts() {
      return { artGhosts: [], copyGhosts: [] };
    }

    function clearGhosts(list) {
      list.forEach(el => el.remove());
    }

    const smoothstep = x => {
      const c = Math.max(0, Math.min(1, x));
      return c * c * (3 - 2 * c);
    };

    function go(nextTarget, explicitDir) {
      const N = SLIDES.length;
      const toIdx = ((nextTarget % N) + N) % N;
      if (toIdx === curIdx) return;

      const prevIdx = curIdx;
      const d = explicitDir !== undefined ? explicitDir : (toIdx > prevIdx ? 1 : -1);
      curIdx = toIdx;
      restartAutoplay();

      if (reducedMotion) {
        if (switchRaf) cancelAnimationFrame(switchRaf);
        slideEls.forEach((el, i) => {
          el.classList.toggle('is-active', i === toIdx);
          el.style.opacity = '';
          el.style.zIndex = '';
          el.style.visibility = '';
        });
        syncUIForSlide(toIdx);
        return;
      }

      if (switchRaf) cancelAnimationFrame(switchRaf);
      document.querySelectorAll('#slides-mount .ghost').forEach(g => g.remove());

      const carry = switchActive ? lastInX : 0;
      switchActive = true;
      const outEl = slideEls[prevIdx];
      const inEl = slideEls[toIdx];

      slideEls.forEach((el, i) => {
        if (i !== prevIdx && i !== toIdx) {
          el.classList.remove('is-active');
          el.style.visibility = 'hidden';
          el.style.opacity = '';
          el.style.zIndex = '';
          stopEntrance(i);
        }
      });

      outEl.style.visibility = 'visible';
      outEl.style.opacity = '1';
      outEl.style.zIndex = '1';
      inEl.classList.add('is-active');
      inEl.style.visibility = 'visible';
      inEl.style.opacity = '0.001';
      inEl.style.zIndex = '2';

      playEntrance(toIdx);

      const outMv = outEl.querySelector('.art-frame');
      const outCopy = outEl.querySelector('.copy-main');
      const inMv = inEl.querySelector('.art-frame');
      const inCopy = inEl.querySelector('.copy-main');
      const outGhosts = createGhosts(outEl);
      const inGhosts = createGhosts(inEl);

      const K = 2302, P = 2.4, oldCopyMult = 1.13;
      const A = 214, T0 = 0.533, TAU = 0.197, CAP = 900, inArtMult = 0.47;
      const F0 = 0.12, F1 = 0.72, END = 1.25;

      const startTime = performance.now();
      let navSwapped = false;

      function applySmear(mainEl, _ghosts, baseXDesign, _speedDesign, _isArt, fadeOpacity) {
        const u = currentU;
        mainEl.style.transform = `translate3d(${(baseXDesign * u).toFixed(2)}px, 0, 0)`;
        mainEl.style.opacity = fadeOpacity !== undefined ? String(fadeOpacity) : '';
      }

      function frame(now) {
        const t = (now - startTime) / 1000;
        if (t >= END) {
          [outMv, outCopy, inMv, inCopy].forEach(el => {
            el.style.transform = '';
            el.style.opacity = '';
          });
          clearGhosts([...outGhosts.artGhosts, ...outGhosts.copyGhosts, ...inGhosts.artGhosts, ...inGhosts.copyGhosts]);
          outEl.classList.remove('is-active');
          outEl.style.visibility = 'hidden';
          outEl.style.opacity = '';
          outEl.style.zIndex = '';
          inEl.style.opacity = '1';
          inEl.style.zIndex = '';
          stopEntrance(prevIdx);
          syncUIForSlide(toIdx);
          switchActive = false;
          lastInX = 0;
          return;
        }

        const f = smoothstep((t - F0) / (F1 - F0));
        inEl.style.opacity = String(Math.max(f, 0.001));
        if (!navSwapped && f >= 0.5) {
          navSwapped = true;
          syncUIForSlide(toIdx);
        }

        if (f < 1) {
          const baseOut = d * (-K * Math.pow(t, P));
          const speedOut = K * P * Math.pow(t, P - 1);
          const outOp = Math.max(0, 1 - f);
          applySmear(outMv, outGhosts.artGhosts, baseOut + carry * inArtMult, speedOut, true, outOp);
          applySmear(outCopy, outGhosts.copyGhosts, baseOut * oldCopyMult + carry, speedOut * oldCopyMult, false, outOp);
        } else {
          outEl.style.visibility = 'hidden';
        }

        const rawIx = A * Math.exp(-(t - T0) / TAU);
        const ixMag = Math.min(CAP, rawIx);
        const ixSigned = d * ixMag;
        const speedInCopy = rawIx > CAP ? 0 : rawIx / TAU;
        lastInX = ixSigned;

        applySmear(inCopy, inGhosts.copyGhosts, ixSigned, speedInCopy, false);
        applySmear(inMv, inGhosts.artGhosts, ixSigned * inArtMult, speedInCopy * inArtMult, true);

        switchRaf = requestAnimationFrame(frame);
      }
      switchRaf = requestAnimationFrame(frame);
    }

    function hasOpenOverlay() {
      return Boolean(
        (drawerEl && drawerEl.classList.contains('open')) ||
        (mobileNavPanel && mobileNavPanel.classList.contains('open')) ||
        (cfgModal && cfgModal.open) ||
        (tdsModal && tdsModal.open)
      );
    }
    function restartAutoplay() {
      if (autoplayTimer) clearInterval(autoplayTimer);
      if (reducedMotion || document.hidden) return;
      autoplayTimer = setInterval(() => {
        if (!hasOpenOverlay()) go(curIdx + 1, 1);
      }, 7000);
    }

    document.addEventListener('visibilitychange', () => {
      const vid = slideEls[curIdx].querySelector('video');
      if (document.hidden) {
        if (autoplayTimer) clearInterval(autoplayTimer);
        if (vid) try { vid.pause(); } catch {}
      } else {
        restartAutoplay();
        if (availableVideos[curIdx] && vid && !vid.ended && slideEls[curIdx].querySelector('.vid.on')) {
          const pr = vid.play();
          if (pr && pr.catch) pr.catch(() => {});
        }
      }
    });

    if (prevBtn) prevBtn.addEventListener('click', () => go(curIdx - 1, -1));
    if (nextBtn) nextBtn.addEventListener('click', () => go(curIdx + 1, 1));
    dashEls.forEach(d => {
      d.addEventListener('click', () => {
        const idx = Number(d.getAttribute('data-idx'));
        if (idx === curIdx && !switchActive) {
          playEntrance(curIdx);
          restartAutoplay();
        } else {
          go(idx, idx < curIdx ? -1 : 1);
        }
      });
    });

    /* Hero Request Quote button: flies plate + opens Configurator for Sandtex or adds Roca */
    slidesMount.querySelectorAll('[data-hero-quote]').forEach(btn => {
      btn.addEventListener('click', ev => {
        ev.preventDefault();
        restartAutoplay();
        const sku = btn.getAttribute('data-hero-quote');
        const prod = getProduct(sku);
        const slideEl = btn.closest('.slide');
        const plateEl = slideEl ? slideEl.querySelector('img.p') : null;
        openConfigModal({
          id: sku,
          triggerEl: plateEl,
          note: prod && prod.supportsTint ? '' : 'Featured Hero Selection'
        });
      });
    });

    let touchStartX = 0, touchStartY = 0;
    heroEl.addEventListener('touchstart', e => {
      if (e.touches.length) { touchStartX = e.touches[0].clientX; touchStartY = e.touches[0].clientY; }
    }, { passive: true });
    heroEl.addEventListener('touchend', e => {
      if (!e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0 && curIdx < SLIDES.length - 1) go(curIdx + 1, 1);
        else if (dx > 0 && curIdx > 0) go(curIdx - 1, -1);
      }
    }, { passive: true });

    document.addEventListener('keydown', e => {
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (/INPUT|TEXTAREA|SELECT/.test(tag) || (drawerEl && drawerEl.classList.contains('open')) || (cfgModal && cfgModal.open) || (tdsModal && tdsModal.open)) return;
      if (window.scrollY > heroEl.offsetHeight * 0.4) return;
      if (e.key === 'ArrowRight' && curIdx < SLIDES.length - 1) { e.preventDefault(); go(curIdx + 1, 1); }
      else if (e.key === 'ArrowLeft' && curIdx > 0) { e.preventDefault(); go(curIdx - 1, -1); }
    });
  }

  /* ==========================================================================
     7. GUIDED SYSTEM SELECTOR
     ========================================================================== */
  const selectorRoot = document.getElementById('guided-selector');
  if (selectorRoot && Object.keys(SELECTOR_TREE).length) {
    const selBtns = {
      1: document.getElementById('sel-step-1'),
      2: document.getElementById('sel-step-2'),
      3: document.getElementById('sel-step-3')
    };
    const selRecipeEl = document.getElementById('sel-recipe');
    let selState = {
      1: Object.keys(SELECTOR_TREE)[0],
      2: SELECTOR_TREE[Object.keys(SELECTOR_TREE)[0]].step2[0],
      3: SELECTOR_TREE[Object.keys(SELECTOR_TREE)[0]].step3[0]
    };

    function getRecipeSkus() {
      const [s1, s2, s3] = [selState[1], selState[2], selState[3]];
      if (s1 === 'Interior Living / Bedrooms') {
        const list = ['caplux-screeding-filler'];
        list.push(s2.includes('Damp-Prone') ? 'caplux-dampshield' : 'caplux-plaster-primer');
        list.push(s3.includes('Satin') ? 'sandtex-satin' : 'sandtex-vme');
        return { title: 'Recommended Interior Architectural System', skus: list };
      }
      if (s1 === 'Coastal / Exterior Facade') {
        const list = [];
        if (s2.includes('Algae')) list.push('caplux-biocidal-wash', 'caplux-stabilizing');
        else list.push('caplux-alkali-primer');
        list.push('sandtex-finebuild');
        list.push(s3.includes('Trade Smooth') ? 'sandtex-trade-smooth' : 'sandtex-matt');
        return { title: 'Coastal / Exterior Protection System', skus: list };
      }
      if (s1 === 'Steel Gates, Trims & Damp Prep') {
        if (s2.includes('Metal')) return { title: 'Steel Gates & Security Grill Protection', skus: ['caplux-red-oxide', 'sandtex-gloss'] };
        if (s2.includes('Damp')) return { title: 'Rising Damp & Salt Barrier Remediation', skus: ['caplux-biocidal-wash', 'caplux-dampshield', 'sandtex-matt'] };
        return { title: 'Wood & Trim High-Opacity Finish', skus: ['caplux-undercoat', 'sandtex-gloss'] };
      }
      if (s2.includes('Floating')) return { title: 'Modern Wall-Hung Roca Suite', skus: ['roca-wall-hung-wc', 'roca-concealed-cistern', 'roca-countertop-basin', 'roca-taps-mixers'] };
      if (s2.includes('Classic')) return { title: 'Classic Guest & Family Roca Suite', skus: ['roca-close-coupled-wc', 'roca-pedestal-basin', 'roca-taps-mixers', 'roca-accessories'] };
      return { title: 'Boutique Powder Room / Vanity Suite', skus: ['roca-vessel-basin', 'roca-taps-mixers', 'roca-accessories'] };
    }

    function renderSelector() {
      const cfg = SELECTOR_TREE[selState[1]];
      if (!cfg.step2.includes(selState[2])) selState[2] = cfg.step2[0];
      if (!cfg.step3.includes(selState[3])) selState[3] = cfg.step3[0];

      if (selBtns[1]) selBtns[1].innerHTML = Object.keys(SELECTOR_TREE).map(o => `<button type="button" class="opt-pill ${selState[1] === o ? 'active' : ''}" data-s="1" data-v="${esc(o)}">${esc(o)}</button>`).join('');
      if (selBtns[2]) selBtns[2].innerHTML = cfg.step2.map(o => `<button type="button" class="opt-pill ${selState[2] === o ? 'active' : ''}" data-s="2" data-v="${esc(o)}">${esc(o)}</button>`).join('');
      if (selBtns[3]) selBtns[3].innerHTML = cfg.step3.map(o => `<button type="button" class="opt-pill ${selState[3] === o ? 'active' : ''}" data-s="3" data-v="${esc(o)}">${esc(o)}</button>`).join('');

      const recipe = getRecipeSkus();
      const itemsHtml = recipe.skus.map(id => {
        const p = getProduct(id);
        return p ? `
          <div class="recipe-item">
            <span>${esc(p.name)}</span>
            <span class="recipe-item-right">
              <span class="badge-cat">${esc(p.catLabel)}</span>
              <input type="number" min="0" max="500" value="0" class="cfg-qty-input recipe-qty-input" data-recipe-sku="${esc(id)}" aria-label="Quantity for ${esc(p.name)}" />
            </span>
          </div>` : '';
      }).join('');

      if (selRecipeEl) {
        selRecipeEl.innerHTML = `
          <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--gold);margin-bottom:4px">${esc(recipe.title)}</div>
          <div class="recipe-items">${itemsHtml}</div>
          <button type="button" class="btn-add-quote" id="sel-add-all-btn" style="width:100%;padding:12px">+ Add Recommended System to Quote</button>
          <div id="sel-qty-feedback" role="status" style="font-size:13px;color:#fca5a5;margin-top:8px" hidden></div>
        `;
        const selFb = document.getElementById('sel-qty-feedback');
        selRecipeEl.querySelectorAll('.recipe-qty-input').forEach(inp => {
          inp.addEventListener('input', () => {
            if (selFb && (parseInt(inp.value, 10) || 0) >= 1) selFb.hidden = true;
          });
        });
        document.getElementById('sel-add-all-btn').addEventListener('click', () => {
          let totalAdded = 0;
          selRecipeEl.querySelectorAll('[data-recipe-sku]').forEach(inp => {
            const q = Math.floor(Number(inp.value) || 0);
            if (q > 0) {
              addToCart(inp.getAttribute('data-recipe-sku'), q, 'Guided System');
              totalAdded += q;
            }
          });
          if (totalAdded > 0) {
            if (selFb) selFb.hidden = true;
            openDrawer();
          } else if (selFb) {
            selFb.textContent = 'Please enter a quantity of 1 or more for at least one recommended product.';
            selFb.hidden = false;
          }
        });
      }
      selectorRoot.querySelectorAll('.opt-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          selState[Number(btn.getAttribute('data-s'))] = btn.getAttribute('data-v');
          renderSelector();
        });
      });
    }
    renderSelector();
  }

  /* ==========================================================================
     8. COVERAGE / DUPLEX CALCULATOR + CAP PLC YIELD MODELER
     ========================================================================== */
  const calcTool = document.getElementById('calc-tool');
  if (calcTool) {
    const prodSel = document.getElementById('calc-product');
    const lenEl = document.getElementById('calc-length');
    const hEl = document.getElementById('calc-height');
    const coatsEl = document.getElementById('calc-coats');
    const dedEl = document.getElementById('calc-deductions');
    const wasteEl = document.getElementById('calc-wastage');
    const resEl = document.getElementById('calc-results');
    const sendBtn = document.getElementById('calc-send-btn');

    const estProds = PRODUCTS.filter(p => p.est);
    if (prodSel) {
      prodSel.innerHTML = estProds.map(p => `<option value="${esc(p.id)}">${esc(p.est.label)}</option>`).join('');
    }
    let lastCompute = null;

    function computeCalc() {
      if (!prodSel) return;
      const p = getProduct(prodSel.value) || estProds[0];
      const L = Math.max(0.5, Number(lenEl?.value) || 0);
      const H = Math.max(0.5, Number(hEl?.value) || 0);
      const coats = Math.max(1, Number(coatsEl?.value) || 2);
      const ded = Math.max(0, Number(dedEl?.value) || 0);
      const waste = wasteEl && wasteEl.checked ? 1.1 : 1.0;

      const netArea = Math.max(1, (L * H) - ded);
      const totalCoatArea = netArea * coats * waste;
      const litLow = Math.ceil(totalCoatArea / p.est.max);
      const litHigh = Math.ceil(totalCoatArea / p.est.min);

      let recText = '';
      let qty20 = 0;
      let qty4 = 0;
      if (p.est.packType === '20') {
        qty20 = Math.max(1, Math.ceil(litHigh / 20));
        recText = `${qty20} × 20L Drum${qty20 > 1 ? 's' : ''}`;
      } else if (p.est.packType === '4') {
        qty4 = Math.max(1, Math.ceil(litHigh / 4));
        recText = `${qty4} × 4L Gallon${qty4 > 1 ? 's' : ''}`;
      } else {
        qty20 = Math.floor(litHigh / 20);
        const rem = litHigh % 20;
        qty4 = rem > 0 ? Math.ceil(rem / 4) : 0;
        if (qty4 === 5) { qty20 += 1; qty4 = 0; }
        const pts = [];
        if (qty20 > 0) pts.push(`${qty20} × 20L Drum${qty20 > 1 ? 's' : ''}`);
        if (qty4 > 0) pts.push(`${qty4} × 4L Gallon${qty4 > 1 ? 's' : ''}`);
        recText = pts.join(' + ') || '1 × 4L Gallon';
      }

      lastCompute = { prod: p, netArea: netArea.toFixed(1), coats, litLow, litHigh, recText, qty20, qty4, wastePct: waste > 1 ? '+10%' : '0%' };
      if (resEl) {
        resEl.innerHTML = `
          <div class="calc-result-row">
            <span>Net Surface Area (${coats} coat${coats > 1 ? 's' : ''}, ${lastCompute.wastePct} buffer)</span>
            <strong>${netArea.toFixed(1)} m²</strong>
          </div>
          <div class="calc-result-row">
            <span>Theoretical Litres Required</span>
            <strong>${litLow === litHigh ? `${litLow} L` : `${litLow}–${litHigh} L`}</strong>
          </div>
          <div class="calc-result-row">
            <span>Recommended CAP Pack Split</span>
            <strong style="color:var(--gold)">${esc(recText)}</strong>
          </div>
        `;
      }
    }

    [prodSel, lenEl, hEl, coatsEl, dedEl, wasteEl].forEach(el => {
      if (el) el.addEventListener('input', computeCalc);
      if (el) el.addEventListener('change', computeCalc);
    });
    computeCalc();

    if (sendBtn) {
      sendBtn.addEventListener('click', () => {
        if (!lastCompute) return;
        const { prod, qty20, qty4, recText, netArea, coats } = lastCompute;
        trackLeadEvent('estimate_paint', { source: 'calculator', sku: prod.id, sqm: Math.round(netArea) });
        const logMsg = `${prod.name}: ${netArea} m² (${coats} coats) -> ${recText}`;
        if (prod.supportsTint) {
          const primaryPack = qty20 > 0 ? '20L' : '4L';
          const primaryQty = qty20 > 0 ? qty20 : Math.max(1, qty4);
          const extraPacks = (qty20 > 0 && qty4 > 0) ? [{ packSize: '4L', qty: qty4 }] : [];
          openConfigModal({
            id: prod.id,
            packSize: primaryPack,
            qty: primaryQty,
            extraPacks,
            pendingCalcLog: logMsg,
            note: `Estimator (${netArea} m², ${coats} coats)`
          });
        } else {
          state.calcLogs.push(logMsg);
          saveState();
          if (qty20 > 0) addCompositeLine({ id: prod.id, qty: qty20, packSize: '20L', note: `Calc (${netArea} m²)` });
          if (qty4 > 0) addCompositeLine({ id: prod.id, qty: qty4, packSize: '4L', note: `Calc (${netArea} m²)` });
          openDrawer();
        }
      });
    }
  }

  /* CAP Specifications Yield Slider (/sandtex/calculator/) */
  const yieldSlider = document.getElementById('cap-yield-slider');
  const yieldOutVal = document.getElementById('cap-yield-sqm-val');
  const yieldTableBody = document.getElementById('cap-yield-tbody');
  if (yieldSlider && yieldTableBody) {
    function renderYieldTable() {
      const sqm = Number(yieldSlider.value) || 120;
      if (yieldOutVal) yieldOutVal.textContent = `${sqm} m²`;
      yieldTableBody.innerHTML = PRODUCTS.filter(p => p.est).map(p => {
        const lMin = (sqm * 2 / p.est.max).toFixed(1);
        const lMax = (sqm * 2 / p.est.min).toFixed(1);
        const litStr = lMin === lMax ? `${lMin} L` : `${lMin} – ${lMax} L`;
        const drums = p.est.packType === '4'
          ? `${Math.ceil(Number(lMax) / 4)} × 4L`
          : `${Math.ceil(Number(lMax) / 20)} × 20L`;
        return `
          <tr>
            <td><strong>${esc(p.name)}</strong></td>
            <td>${p.est.min === p.est.max ? p.est.min : `${p.est.min}–${p.est.max}`} ${esc(p.est.unit)}</td>
            <td>${esc(litStr)} <span class="muted">(2 coats)</span></td>
            <td style="color:var(--gold);font-weight:700">${esc(drums)}</td>
          </tr>
        `;
      }).join('');
    }
    yieldSlider.addEventListener('input', renderYieldTable);
    renderYieldTable();
  }

  /* ==========================================================================
     9. 120-SHADE COLOUR STUDIO PAGE (/sandtex/colours/)
     ========================================================================== */
  const studioGrid = document.getElementById('studio-chart-grid');
  if (studioGrid && ALL_SHADES.length) {
    let stFamily = 'all';
    let stQuery = '';
    let mainShade = getShade('STX-NT08') || ALL_SHADES[0];
    let accentShade = getShade('STX-BL09') || ALL_SHADES[1];
    let editingTarget = 'main';
    let lightingMode = 'day';

    const wallMainSvg = document.getElementById('room-wall-main');
    const wallAccentSvg = document.getElementById('room-wall-accent');
    const mockupBox = document.getElementById('room-mockup-box');
    const countLabel = document.getElementById('studio-count-label');
    const mainChipBtn = document.getElementById('target-main-btn');
    const accentChipBtn = document.getElementById('target-accent-btn');
    const activeSwatchInfo = document.getElementById('studio-active-info');
    const finishSelect = document.getElementById('studio-finish-select');
    const studioSearch = document.getElementById('studio-shade-search');

    if (finishSelect) {
      finishSelect.innerHTML = getTintableProducts().map(tp =>
        `<option value="${esc(tp.id)}">${esc(tp.name)} (${esc((tp.packs || []).join(' / '))})</option>`
      ).join('');
    }

    function syncRoomMockup() {
      if (wallMainSvg) wallMainSvg.setAttribute('fill', mainShade.hex);
      if (wallAccentSvg) wallAccentSvg.setAttribute('fill', accentShade.hex);
      if (mainChipBtn) {
        mainChipBtn.classList.toggle('active', editingTarget === 'main');
        mainChipBtn.querySelector('.role-dot').style.background = mainShade.hex;
        mainChipBtn.querySelector('.role-name').textContent = `${mainShade.name} (${mainShade.code})`;
      }
      if (accentChipBtn) {
        accentChipBtn.classList.toggle('active', editingTarget === 'accent');
        accentChipBtn.querySelector('.role-dot').style.background = accentShade.hex;
        accentChipBtn.querySelector('.role-name').textContent = `${accentShade.name} (${accentShade.code})`;
      }
      const focusShade = editingTarget === 'main' ? mainShade : accentShade;
      if (activeSwatchInfo) {
        activeSwatchInfo.innerHTML = `
          <div style="display:flex;align-items:center;gap:12px">
            <span style="width:42px;height:42px;border-radius:8px;background:${esc(focusShade.hex)};border:1px solid rgba(255,255,255,.25);flex-shrink:0"></span>
            <div>
              <strong style="display:block;font-size:15px">${esc(focusShade.name)}</strong>
              <span style="font-size:12px;color:var(--text-muted)">${esc(focusShade.code)} • ${esc(focusShade.familyLabel)} • ${esc(focusShade.hex.toUpperCase())}</span>
            </div>
          </div>
        `;
      }
      if (mockupBox) {
        mockupBox.classList.remove('light-day', 'light-warm', 'light-cool');
        mockupBox.classList.add(`light-${lightingMode}`);
      }
    }

    function renderStudioGrid() {
      const list = filterShades(stFamily, stQuery);
      if (countLabel) countLabel.textContent = `Showing ${list.length} of ${ALL_SHADES.length} Official Sandtex Shades`;
      studioGrid.innerHTML = list.map(sh => {
        const badgeInk = sh.light ? '#0f1f44' : '#ffffff';
        const badgeBg = sh.light ? 'rgba(255,255,255,0.72)' : 'rgba(7,11,20,0.58)';
        return `
          <article class="swatch-tile" data-shade-code="${esc(sh.code)}">
            <div class="swatch-tile-fill" style="background:${esc(sh.hex)}">
              <span class="swatch-tile-code" style="color:${badgeInk};background:${badgeBg}">${esc(sh.code)}</span>
            </div>
            <div class="swatch-tile-body">
              <h3 class="swatch-tile-name">${esc(sh.name)}</h3>
              <div class="swatch-tile-hex">${esc(sh.hex.toUpperCase())} • ${esc(sh.familyLabel)}</div>
              <div class="swatch-tile-actions">
                <button type="button" class="swatch-mini-btn" data-preview-shade="${esc(sh.code)}">Preview Wall</button>
                <button type="button" class="swatch-mini-btn primary" data-quote-shade="${esc(sh.code)}">Quote</button>
              </div>
            </div>
          </article>
        `;
      }).join('') || `<div class="empty-catalog"><p style="margin:0">No Sandtex shades match "${esc(stQuery)}".</p></div>`;

      studioGrid.querySelectorAll('[data-preview-shade]').forEach(btn => {
        btn.addEventListener('click', () => {
          const sh = getShade(btn.getAttribute('data-preview-shade'));
          if (!sh) return;
          if (editingTarget === 'main') mainShade = sh; else accentShade = sh;
          syncRoomMockup();
        });
      });
      studioGrid.querySelectorAll('[data-quote-shade]').forEach(btn => {
        btn.addEventListener('click', () => {
          const sh = getShade(btn.getAttribute('data-quote-shade'));
          const paintId = finishSelect ? finishSelect.value : 'sandtex-satin';
          openConfigModal({ id: paintId, shade: sh, allowProductSwitch: true, triggerEl: btn });
        });
      });
    }

    document.querySelectorAll('[data-studio-family]').forEach(btn => {
      btn.addEventListener('click', () => {
        stFamily = btn.getAttribute('data-studio-family');
        document.querySelectorAll('[data-studio-family]').forEach(b => b.classList.toggle('active', b === btn));
        renderStudioGrid();
      });
    });
    document.querySelectorAll('[data-lighting]').forEach(btn => {
      btn.addEventListener('click', () => {
        lightingMode = btn.getAttribute('data-lighting');
        document.querySelectorAll('[data-lighting]').forEach(b => b.classList.toggle('active', b === btn));
        syncRoomMockup();
      });
    });
    if (mainChipBtn) mainChipBtn.addEventListener('click', () => { editingTarget = 'main'; syncRoomMockup(); });
    if (accentChipBtn) accentChipBtn.addEventListener('click', () => { editingTarget = 'accent'; syncRoomMockup(); });
    if (studioSearch) studioSearch.addEventListener('input', () => { stQuery = studioSearch.value; renderStudioGrid(); });

    const quoteMainBtn = document.getElementById('studio-quote-active-btn');
    if (quoteMainBtn) {
      quoteMainBtn.addEventListener('click', () => {
        const focusShade = editingTarget === 'main' ? mainShade : accentShade;
        const paintId = finishSelect ? finishSelect.value : 'sandtex-satin';
        openConfigModal({ id: paintId, shade: focusShade, allowProductSwitch: true, triggerEl: quoteMainBtn });
      });
    }
    syncRoomMockup();
    renderStudioGrid();
  }

  /* ==========================================================================
     10. PRODUCT DETAIL PAGE INLINE CONFIGURATOR (/sandtex/paints/<slug>/)
     ========================================================================== */
  const pdpConfig = document.getElementById('pdp-inline-config');
  if (pdpConfig) {
    const sku = pdpConfig.getAttribute('data-sku');
    const prod = getProduct(sku);
    if (prod) {
      let pPack = prod.packs?.[0] || '20L';
      let pShade = getShade('STX-NT08') || ALL_SHADES[0];
      const packBtns = pdpConfig.querySelectorAll('[data-pdp-pack]');
      const shadeDisp = document.getElementById('pdp-shade-display');
      const qtyInput = document.getElementById('pdp-qty-input');
      const pickShadeBtn = document.getElementById('pdp-pick-shade-btn');
      const addBtn = document.getElementById('pdp-add-quote-btn');

      packBtns.forEach(b => {
        b.addEventListener('click', () => {
          pPack = b.getAttribute('data-pdp-pack');
          packBtns.forEach(x => x.classList.toggle('active', x === b));
        });
      });
      function updatePdpShadeDisplay() {
        if (shadeDisp && pShade) {
          const prefix = pShade.code === 'STX-NT08' ? 'Default' : 'Selected';
          const codeLabel = pShade.code === 'STD' ? 'Factory Base' : pShade.code;
          shadeDisp.innerHTML = `<span class="drawer-shade-dot" style="background:${esc(pShade.hex)}"></span><span>${prefix}: ${esc(pShade.name)} (${esc(codeLabel)})</span>`;
        }
      }

      const qtyFb = document.getElementById('pdp-qty-feedback');
      if (qtyInput) {
        qtyInput.addEventListener('input', () => {
          if (qtyFb && (parseInt(qtyInput.value, 10) || 0) >= 1) qtyFb.hidden = true;
        });
      }

      if (pickShadeBtn) {
        pickShadeBtn.addEventListener('click', () => {
          openConfigModal({
            id: sku,
            packSize: pPack,
            qty: Math.max(0, parseInt(qtyInput?.value, 10) || 0),
            shadeCode: pShade.code,
            shadeName: pShade.name,
            shadeHex: pShade.hex,
            triggerEl: pickShadeBtn,
            onConfirm: picked => {
              pShade = { code: picked.shadeCode, name: picked.shadeName, hex: picked.shadeHex };
              pPack = picked.packSize;
              packBtns.forEach(x => x.classList.toggle('active', x.getAttribute('data-pdp-pack') === pPack));
              if (qtyInput) qtyInput.value = String(picked.qty);
              if (qtyFb && picked.qty >= 1) qtyFb.hidden = true;
              updatePdpShadeDisplay();
            }
          });
        });
      }
      if (addBtn) {
        addBtn.addEventListener('click', () => {
          const q = Math.max(0, parseInt(qtyInput?.value, 10) || 0);
          if (q < 1) {
            if (qtyFb) {
              qtyFb.textContent = 'Please enter a quantity of 1 or more before adding to your quote.';
              qtyFb.hidden = false;
            }
            if (qtyInput) { qtyInput.focus(); qtyInput.select(); }
            return;
          }
          if (qtyFb) qtyFb.hidden = true;
          addCompositeLine({
            id: sku,
            qty: q,
            packSize: pPack,
            shadeCode: pShade ? pShade.code : 'STD',
            shadeName: pShade ? pShade.name : 'Standard Brilliant White',
            shadeHex: pShade ? pShade.hex : '#f8fafc'
          });
          flyToQuotePill(addBtn, pShade?.hex || '#f8fafc', () => {});
        });
      }
      updatePdpShadeDisplay();
    }
  }

  /* ==========================================================================
     11. ROCA 10-LINE BATHROOM SCHEDULE BUILDER (/roca/)
     ========================================================================== */
  const rocaScheduleBtn = document.getElementById('roca-push-schedule-btn');
  const rocaSchedFeedback = document.getElementById('roca-sched-feedback');
  if (rocaScheduleBtn) {
    rocaScheduleBtn.addEventListener('click', () => {
      let added = 0;
      document.querySelectorAll('[data-roca-sched-id]').forEach(inp => {
        const q = Math.floor(Number(inp.value) || 0);
        if (q > 0) {
          addCompositeLine({
            id: inp.getAttribute('data-roca-sched-id'),
            qty: q,
            packSize: inp.getAttribute('data-roca-unit') || 'Unit',
            note: 'Bathroom Schedule BOQ'
          });
          added += q;
        }
      });
      if (added > 0) {
        if (rocaSchedFeedback) rocaSchedFeedback.hidden = true;
        openDrawer();
      } else if (rocaSchedFeedback) {
        rocaSchedFeedback.textContent = 'Please enter a quantity of 1 or more on at least one Roca category.';
        rocaSchedFeedback.hidden = false;
      }
    });
  }

  /* ==========================================================================
     12. SHOWROOMS FILTER (All / Island / Mainland) + CONTACT INQUIRY FORM
     ========================================================================== */
  const showroomsGrid = document.getElementById('showrooms-grid');
  if (showroomsGrid && BRANCHES.length) {
    let regionFilter = 'all';
    function renderBranches() {
      const list = BRANCHES.filter(b => regionFilter === 'all' || b.region === regionFilter);
      showroomsGrid.innerHTML = list.map(b => `
        <article class="branch-card">
          <span class="branch-tag">${esc(b.tag)}</span>
          <h3 class="branch-name">${esc(b.name)}</h3>
          <p class="branch-address">${esc(b.address)}</p>
          <div class="branch-meta">
            <div><strong>Tel:</strong> ${esc(b.phones.join(' • '))}</div>
            <div><strong>Hours:</strong> ${esc(b.hours)}</div>
          </div>
          <div class="branch-actions">
            <a class="branch-btn" href="tel:${esc(b.primaryTel)}">Call Branch</a>
            <a class="branch-btn" href="${esc(b.mapsUrl)}" target="_blank" rel="noopener noreferrer">Open Maps</a>
            <button type="button" class="branch-btn primary" data-set-branch="${esc(b.id)}">Set Pickup</button>
          </div>
        </article>
      `).join('');

      showroomsGrid.querySelectorAll('[data-set-branch]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.branchId = btn.getAttribute('data-set-branch');
          if (quoteBranchSelect) quoteBranchSelect.value = state.branchId;
          saveState();
          openDrawer();
        });
      });
    }
    document.querySelectorAll('[data-region-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        regionFilter = btn.getAttribute('data-region-filter');
        document.querySelectorAll('[data-region-filter]').forEach(b => b.classList.toggle('active', b === btn));
        renderBranches();
      });
    });
    renderBranches();
  }

  const contactForm = document.getElementById('contact-inquiry-form');
  if (contactForm) {
    contactForm.addEventListener('submit', ev => {
      ev.preventDefault();
      const name = document.getElementById('ci-name')?.value.trim() || 'Lagos Client';
      const phone = document.getElementById('ci-phone')?.value.trim() || '';
      const area = document.getElementById('ci-area')?.value.trim() || 'Oworonshoki';
      const scope = document.getElementById('ci-scope')?.value || 'Sandtex Paints + Tinting';
      const msg = document.getElementById('ci-message')?.value.trim() || '';
      const ref = 'MIC-' + String(Date.now()).slice(-6);
      trackLeadEvent('generate_lead', { area, scope, ref }, 'projectFormLabel');
      const waText = [
        `Hello MicMag Desk (${ref}),`,
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Preferred Showroom/Area: ${area}`,
        `Scope: ${scope}`,
        msg ? `Project Notes: ${msg}` : ''
      ].filter(Boolean).join('\n');

      const box = document.getElementById('contact-confirmation');
      if (box) {
        box.hidden = false;
        box.innerHTML = `
          <strong>Inquiry Logged (${esc(ref)})</strong> — Ready for immediate branch response.<br>
          <span style="display:block;margin-top:6px">Click below to send your formatted inquiry straight to MicMag Lagos WhatsApp Desk (${esc(DATA.meta?.centralPhoneDisplay || '+234 705 294 0445')}):</span>
          <a class="btn-fill-gold" style="margin-top:10px" target="_blank" rel="noopener noreferrer" href="https://wa.me/${DEFAULT_WA}?text=${encodeURIComponent(waText)}">Send ${esc(ref)} on WhatsApp</a>
        `;
      }
    });
  }

  /* Duplex Quick Presets (/sandtex/calculator/) */
  const duplexBtns = document.querySelectorAll('[data-duplex-preset]');
  const duplexSummaryBox = document.getElementById('duplex-preset-summary');
  if (duplexBtns.length) {
    const DUPLEX_PRESETS = {
      '3bed': {
        label: '3-Bedroom Apartment / Flat',
        wallLength: 110, wallHeight: 3.0, coats: 2, ded: 32,
        items: [
          { id: 'caplux-screeding-filler', qty: 6, packSize: '20L', note: '3-Bed Prep' },
          { id: 'caplux-plaster-primer', qty: 2, packSize: '20L', note: '3-Bed Sealer' },
          { id: 'sandtex-satin', qty: 4, packSize: '20L', shadeCode: 'STX-NT08', shadeName: 'Bone White', shadeHex: '#fffdec', note: '3-Bed Interior' },
          { id: 'sandtex-vme', qty: 2, packSize: '20L', shadeCode: 'STX-NT01', shadeName: 'Off White', shadeHex: '#e2cbaa', note: '3-Bed Ceilings/Bedrooms' }
        ]
      },
      '4bed-duplex': {
        label: '4-Bedroom Semi-Detached Duplex',
        wallLength: 210, wallHeight: 3.1, coats: 2, ded: 58,
        items: [
          { id: 'caplux-screeding-filler', qty: 12, packSize: '20L', note: '4-Bed Duplex Prep' },
          { id: 'caplux-alkali-primer', qty: 4, packSize: '4L', note: '4-Bed Exterior Alkali Barrier' },
          { id: 'sandtex-satin', qty: 7, packSize: '20L', shadeCode: 'STX-NT08', shadeName: 'Bone White', shadeHex: '#fffdec', note: '4-Bed Interior Main' },
          { id: 'sandtex-matt', qty: 5, packSize: '20L', shadeCode: 'STX-NT11', shadeName: 'Dove Grey', shadeHex: '#9b9691', note: '4-Bed Coastal Exterior' },
          { id: 'sandtex-gloss', qty: 2, packSize: '4L', shadeCode: 'STD', shadeName: 'Standard Brilliant White', shadeHex: '#f8fafc', note: 'Doors & Security Gates' }
        ]
      },
      '5bed-villa': {
        label: '5-Bedroom Detached Villa',
        wallLength: 310, wallHeight: 3.2, coats: 2, ded: 84,
        items: [
          { id: 'caplux-biocidal-wash', qty: 4, packSize: '4L', note: '5-Bed Facade Wash' },
          { id: 'caplux-alkali-primer', qty: 6, packSize: '4L', note: '5-Bed Coastal Barrier' },
          { id: 'sandtex-finebuild', qty: 6, packSize: '20L', shadeCode: 'STX-NT08', shadeName: 'Bone White', shadeHex: '#fffdec', note: '5-Bed Textured Base' },
          { id: 'sandtex-satin', qty: 10, packSize: '20L', shadeCode: 'STX-NT08', shadeName: 'Bone White', shadeHex: '#fffdec', note: '5-Bed Interior Silk' },
          { id: 'sandtex-matt', qty: 8, packSize: '20L', shadeCode: 'STX-OR09', shadeName: 'Cream 3040', shadeHex: '#fdd3a1', note: '5-Bed Exterior Weather Shield' },
          { id: 'caplux-red-oxide', qty: 2, packSize: '4L', note: 'Gates & Railings' },
          { id: 'sandtex-gloss', qty: 3, packSize: '4L', shadeCode: 'STD', shadeName: 'Standard Brilliant White', shadeHex: '#f8fafc', note: 'Gates & Woodwork' }
        ]
      }
    };

    duplexBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-duplex-preset');
        const preset = DUPLEX_PRESETS[key];
        if (!preset) return;
        duplexBtns.forEach(b => b.classList.toggle('active', b === btn));
        const lenEl = document.getElementById('calc-length');
        const hEl = document.getElementById('calc-height');
        const coatsEl = document.getElementById('calc-coats');
        const dedEl = document.getElementById('calc-deductions');
        if (lenEl) lenEl.value = String(preset.wallLength);
        if (hEl) hEl.value = String(preset.wallHeight);
        if (coatsEl) coatsEl.value = String(preset.coats);
        if (dedEl) dedEl.value = String(preset.ded);
        if (lenEl) lenEl.dispatchEvent(new Event('input'));

        if (duplexSummaryBox) {
          duplexSummaryBox.hidden = false;
          duplexSummaryBox.innerHTML = `
            <div style="font-size:13px;font-weight:750;color:var(--gold);margin-bottom:8px">${esc(preset.label)} — Recommended System Schedule</div>
            <div style="display:grid;gap:6px;font-size:13px;margin-bottom:12px">
              ${preset.items.map(it => {
                const p = getProduct(it.id);
                const sh = it.shadeName ? ` — ${it.shadeName} (${it.shadeCode})` : '';
                return `<div>• <strong>${it.qty} × ${esc(it.packSize)}</strong> ${esc(p ? p.name : it.id)}${esc(sh)}</div>`;
              }).join('')}
            </div>
            <button type="button" class="btn-fill-gold" id="push-duplex-boq-btn">Push ${esc(preset.label)} BOQ to Quote</button>
          `;
          document.getElementById('push-duplex-boq-btn').addEventListener('click', () => {
            state.calcLogs.push(`Duplex Preset Loaded: ${preset.label}`);
            preset.items.forEach(it => addCompositeLine(it));
            openDrawer();
          });
        }
      });
    });
  }

  /* Subpage Flow Studio Video Controls */
  const subReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.studio-video-card').forEach(card => {
    const vid = card.querySelector('video');
    const btn = card.querySelector('[data-video-toggle]');
    if (!vid || !btn) return;
    const syncBtn = () => {
      btn.textContent = vid.paused ? 'Play' : 'Pause';
      btn.setAttribute('aria-label', vid.paused ? 'Play studio video' : 'Pause studio video');
    };
    if (subReduced) {
      try { vid.pause(); } catch {}
    }
    syncBtn();
    btn.addEventListener('click', () => {
      if (vid.paused) {
        const p = vid.play();
        if (p && p.catch) p.catch(() => {});
      } else {
        vid.pause();
      }
    });
    vid.addEventListener('play', syncBtn);
    vid.addEventListener('pause', syncBtn);
  });

  /* Christmas & New Year 2027 Festive Engine + Home-Only Champagne Starlight Canvas */
  function initFestiveTheme() {
    const festive = DATA.meta?.festive;
    if (!festive || !festive.enabled) {
      document.documentElement.removeAttribute('data-season');
      return;
    }
    const now = new Date();
    const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    if (festive.seasonEnd && todayIso > festive.seasonEnd) {
      document.documentElement.removeAttribute('data-season');
      updateWhatsAppHref();
      return;
    }
    document.documentElement.setAttribute('data-season', 'festive');

    const isNewYearPhase = Boolean(festive.christmasEnd && todayIso > festive.christmasEnd);
    const msgEl = document.getElementById('festive-msg-text');
    if (msgEl) {
      msgEl.textContent = isNewYearPhase ? festive.newYearMessage : festive.christmasMessage;
    }
    document.querySelectorAll('.festive-season-badge').forEach(b => {
      b.textContent = isNewYearPhase ? '✦ Happy New Year 2027' : '✦ Christmas & New Year 2027';
    });

    document.querySelectorAll('[data-festive-shade]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sh = getShade(btn.getAttribute('data-festive-shade'));
        openConfigModal({ id: 'sandtex-satin', shade: sh, allowProductSwitch: true, triggerEl: btn });
      });
    });

    const canvas = document.getElementById('festive-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const fxBtn = document.getElementById('festive-fx-toggle');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let fxPaused = reduced || localStorage.getItem('micmag_festive_fx') === 'paused';
    let rafId = 0;
    let lastDraw = 0;
    let cw = 0;
    let ch = 0;
    let particles = [];

    function syncFxBtn() {
      if (!fxBtn) return;
      fxBtn.textContent = fxPaused ? 'Resume FX' : 'Pause FX';
      fxBtn.setAttribute('aria-pressed', fxPaused ? 'true' : 'false');
    }

    function createParticles() {
      const count = window.innerWidth >= 820 ? 26 : 12;
      particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * cw,
        y: Math.random() * ch,
        r: 1.2 + Math.random() * 1.8,
        vy: 0.25 + Math.random() * 0.48,
        phase: Math.random() * Math.PI * 2,
        freq: 0.008 + Math.random() * 0.012,
        alpha: 0.35 + Math.random() * 0.4,
        star: i % 3 === 0
      }));
    }

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cw = window.innerWidth;
      ch = window.innerHeight;
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!particles.length || Math.abs(particles.length - (cw >= 820 ? 26 : 12)) > 4) {
        createParticles();
      }
    }

    function drawStar(x, y, r, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = `rgba(246, 220, 178, ${alpha.toFixed(2)})`;
      const arm = r * 2.3;
      const thin = r * 0.48;
      ctx.beginPath();
      ctx.moveTo(0, -arm);
      ctx.quadraticCurveTo(thin, -thin, arm, 0);
      ctx.quadraticCurveTo(thin, thin, 0, arm);
      ctx.quadraticCurveTo(-thin, thin, -arm, 0);
      ctx.quadraticCurveTo(-thin, -thin, 0, -arm);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function tick(nowTs) {
      if (fxPaused || document.hidden) {
        rafId = 0;
        return;
      }
      if (nowTs - lastDraw >= 32) {
        lastDraw = nowTs;
        ctx.clearRect(0, 0, cw, ch);
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.phase += p.freq;
          p.y += p.vy;
          p.x += Math.sin(p.phase) * 0.35;
          if (p.y > ch + 10) {
            p.y = -10;
            p.x = Math.random() * cw;
          }
          if (p.x > cw + 10) p.x = -10;
          else if (p.x < -10) p.x = cw + 10;

          if (p.star) {
            drawStar(p.x, p.y, p.r, p.alpha);
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 250, 240, ${(p.alpha * 0.78).toFixed(2)})`;
            ctx.fill();
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    }

    function startLoop() {
      if (fxPaused || document.hidden) {
        ctx.clearRect(0, 0, cw, ch);
        return;
      }
      if (!rafId) rafId = requestAnimationFrame(tick);
    }

    resizeCanvas();
    syncFxBtn();
    startLoop();
    window.addEventListener('resize', resizeCanvas);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !fxPaused) startLoop();
    });
    if (fxBtn) {
      fxBtn.addEventListener('click', () => {
        fxPaused = !fxPaused;
        try { localStorage.setItem('micmag_festive_fx', fxPaused ? 'paused' : 'on'); } catch {}
        syncFxBtn();
        if (fxPaused) {
          if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
          ctx.clearRect(0, 0, cw, ch);
        } else {
          startLoop();
        }
      });
    }
  }

  /* Zero-Prompt-Injection Intent-Router Hybrid Assistant ("Ask MicMag") */
  function initMicMagAssistant() {
    const asstCfg = DATA.meta?.assistant || { enabled: true };
    const fabBtn = document.getElementById('asst-fab');
    const panelEl = document.getElementById('asst-panel');
    const closeBtn = document.getElementById('asst-close-btn');
    const backBtn = document.getElementById('asst-back-btn');
    const homeBtn = document.getElementById('asst-home-btn');
    const nudgeEl = document.getElementById('asst-nudge');
    const nudgeCloseBtn = document.getElementById('asst-nudge-close');
    const bodyEl = document.getElementById('asst-body');
    const formEl = document.getElementById('asst-form');
    const inputEl = document.getElementById('asst-input');
    if (!fabBtn || !panelEl || !bodyEl || asstCfg.enabled === false) return;

    const ALLOWED_INTENTS = new Set([
      'estimate_paint', 'estimate_preset', 'find_shade', 'recommend_system',
      'roca_suite', 'product_info', 'find_branch', 'pricing_inquiry',
      'contact_whatsapp', 'greeting', 'unsupported'
    ]);
    const ALLOWED_SKUS = new Set(PRODUCTS.map(p => p.id));
    const ALLOWED_SHADES = new Set(ALL_SHADES.map(s => s.code));
    const ALLOWED_FAMILIES = new Set(['blues', 'greens', 'neutrals', 'oranges', 'reds', 'yellows']);
    const ALLOWED_PRESETS = new Set(['3bed', '4bed-duplex', '5bed-villa']);
    const ALLOWED_ZONES = new Set(['damp', 'algae', 'metal', 'wood', 'screeding', 'coastal', 'interior']);
    const ALLOWED_ROCA_SUITES = new Set(['floating', 'classic', 'powder', 'all']);
    const ALLOWED_REGIONS = new Set(['island', 'mainland']);
    const ALLOWED_BRANCHES = new Set(BRANCHES.map(b => b.id));

    const ASST_PRESETS = {
      '3bed': {
        label: '3-Bedroom Apartment / Flat',
        summary: 'Standard Lagos 3-bed interior & ceiling repaints (~110m perimeter × 3m, 2 coats).',
        items: [
          { id: 'caplux-screeding-filler', qty: 6, packSize: '20L' },
          { id: 'caplux-plaster-primer', qty: 2, packSize: '20L' },
          { id: 'sandtex-satin', qty: 4, packSize: '20L', shadeCode: 'STX-NT08' },
          { id: 'sandtex-vme', qty: 2, packSize: '20L', shadeCode: 'STX-NT01' }
        ]
      },
      '4bed-duplex': {
        label: '4-Bedroom Semi-Detached Duplex',
        summary: 'Full interior Satin + coastal Weather Shield Matt exterior + gates gloss (~210m × 3.1m).',
        items: [
          { id: 'caplux-screeding-filler', qty: 12, packSize: '20L' },
          { id: 'caplux-alkali-primer', qty: 4, packSize: '4L' },
          { id: 'sandtex-satin', qty: 7, packSize: '20L', shadeCode: 'STX-NT08' },
          { id: 'sandtex-matt', qty: 5, packSize: '20L', shadeCode: 'STX-NT11' },
          { id: 'sandtex-gloss', qty: 2, packSize: '4L', shadeCode: 'STD' }
        ]
      },
      '5bed-villa': {
        label: '5-Bedroom Detached Villa',
        summary: 'Full coastal villa system: Biocidal wash, Alkali primer, Finebuild, Satin, Matt & Gloss (~310m × 3.2m).',
        items: [
          { id: 'caplux-biocidal-wash', qty: 4, packSize: '4L' },
          { id: 'caplux-alkali-primer', qty: 6, packSize: '4L' },
          { id: 'sandtex-finebuild', qty: 6, packSize: '20L', shadeCode: 'STX-NT08' },
          { id: 'sandtex-satin', qty: 10, packSize: '20L', shadeCode: 'STX-NT08' },
          { id: 'sandtex-matt', qty: 8, packSize: '20L', shadeCode: 'STX-OR09' },
          { id: 'caplux-red-oxide', qty: 2, packSize: '4L' },
          { id: 'sandtex-gloss', qty: 3, packSize: '4L', shadeCode: 'STD' }
        ]
      }
    };

    function sanitizeIntent(raw) {
      const r = raw && typeof raw === 'object' ? raw : {};
      const intent = ALLOWED_INTENTS.has(r.intent) ? r.intent : 'unsupported';
      const skuId = ALLOWED_SKUS.has(r.skuId) ? r.skuId : null;
      const shadeCode = ALLOWED_SHADES.has(r.shadeCode) ? r.shadeCode : null;
      const family = ALLOWED_FAMILIES.has(r.family) ? r.family : null;
      const preset = ALLOWED_PRESETS.has(r.preset) ? r.preset : null;
      const zone = ALLOWED_ZONES.has(r.zone) ? r.zone : null;
      const rocaSuite = ALLOWED_ROCA_SUITES.has(r.rocaSuite) ? r.rocaSuite : null;
      const region = ALLOWED_REGIONS.has(r.region) ? r.region : null;
      const branchId = ALLOWED_BRANCHES.has(r.branchId) ? r.branchId : null;
      const num = (v, min, max) => {
        const n = Number(v);
        return Number.isFinite(n) && n >= min && n <= max ? n : null;
      };
      const lengthM = num(r.lengthM, 1, 500);
      const heightM = num(r.heightM, 1, 30);
      const sqm = num(r.sqm, 1, 5000);
      const coatsVal = Number(r.coats);
      const coats = (coatsVal === 1 || coatsVal === 2 || coatsVal === 3) ? coatsVal : 2;
      return { intent, skuId, shadeCode, family, preset, zone, rocaSuite, region, branchId, lengthM, heightM, sqm, coats };
    }

    function computePackEstimate(prod, areaSqm, coats = 2) {
      if (!prod || !prod.est) return null;
      const netArea = Math.max(1, areaSqm);
      const totalCoatArea = netArea * coats * 1.1;
      const litLow = Math.ceil(totalCoatArea / prod.est.max);
      const litHigh = Math.ceil(totalCoatArea / prod.est.min);
      let qty20 = 0;
      let qty4 = 0;
      let recText = '';
      if (prod.est.packType === '20') {
        qty20 = Math.max(1, Math.ceil(litHigh / 20));
        recText = `${qty20} × 20L Drum${qty20 > 1 ? 's' : ''}`;
      } else if (prod.est.packType === '4') {
        qty4 = Math.max(1, Math.ceil(litHigh / 4));
        recText = `${qty4} × 4L Gallon${qty4 > 1 ? 's' : ''}`;
      } else {
        qty20 = Math.floor(litHigh / 20);
        const rem = litHigh % 20;
        qty4 = rem > 0 ? Math.ceil(rem / 4) : 0;
        if (qty4 === 5) { qty20 += 1; qty4 = 0; }
        const pts = [];
        if (qty20 > 0) pts.push(`${qty20} × 20L Drum${qty20 > 1 ? 's' : ''}`);
        if (qty4 > 0) pts.push(`${qty4} × 4L Gallon${qty4 > 1 ? 's' : ''}`);
        recText = pts.join(' + ') || '1 × 4L Gallon';
      }
      const primaryPack = qty20 > 0 ? '20L' : '4L';
      const primaryQty = qty20 > 0 ? qty20 : Math.max(1, qty4);
      const extraPacks = (qty20 > 0 && qty4 > 0) ? [{ packSize: '4L', qty: qty4 }] : [];
      return { netArea, coats, litLow, litHigh, qty20, qty4, recText, primaryPack, primaryQty, extraPacks };
    }

    function matchProductFromText(low) {
      const patterns = [
        ['sandtex-satin', /\bsatin\b/],
        ['sandtex-select-vme', /\bselect\s*vme\b/],
        ['sandtex-vme', /\bvme\b|\bvinyl\s*matt\b/],
        ['sandtex-trade-smooth', /\btrade\s*smooth\b/],
        ['sandtex-finebuild', /\bfinebuild\b|\btextured\b/],
        ['sandtex-matt', /\bsandtex\s*matt\b|\bweather\s*shield\b|\bmatt\b/],
        ['sandtex-gloss', /\bgloss\b|\benamel\b/],
        ['caplux-screeding-filler', /\bscreeding\b|\bfiller\b|\bputty\b/],
        ['caplux-alkali-primer', /\balkali\b/],
        ['caplux-red-oxide', /\bred\s*oxide\b/],
        ['caplux-plaster-primer', /\bplaster\s*primer\b/],
        ['caplux-stabilizing', /\bstabiliz/],
        ['caplux-undercoat', /\bundercoat\b/],
        ['caplux-biocidal-wash', /\bbiocidal\b/],
        ['caplux-dampshield', /\bdampshield\b|\bdamp\s*shield\b/],
        ['roca-wall-hung-wc', /\bwall[\s-]*hung\b|\bfloating\s*(wc|toilet)\b/],
        ['roca-concealed-cistern', /\bcistern\b|\bflush\s*plate\b/],
        ['roca-close-coupled-wc', /\bclose[\s-]*coupled\b/],
        ['roca-pedestal-basin', /\bpedestal\b/],
        ['roca-countertop-basin', /\bcounter\s*top\b/],
        ['roca-vessel-basin', /\bvessel\b/],
        ['roca-inset-basin', /\binset\b/],
        ['roca-semi-recessed-basin', /\bsemi[\s-]*recessed\b/],
        ['roca-taps-mixers', /\btap\b|\btaps\b|\bmixer\b|\bmixers\b|\bfaucet\b|\bshower\b/],
        ['roca-accessories', /\baccessories\b|\baccessory\b|\btowel\b/]
      ];
      for (let i = 0; i < patterns.length; i++) {
        if (patterns[i][1].test(low)) return patterns[i][0];
      }
      return null;
    }

    function parseLocalIntent(text) {
      const q = String(text || '').trim().slice(0, 400);
      const low = q.toLowerCase();
      if (!low) return sanitizeIntent({ intent: 'greeting' });

      if (/\b(price|pricing|how much|cost|naira|discount|promo|voucher|coupon|cheap|rate)\b|₦/.test(low)) {
        return sanitizeIntent({ intent: 'pricing_inquiry' });
      }
      if (/\b(whatsapp|human|agent|representative|call\s*me|talk\s*to|speak\s*with)\b/.test(low)) {
        return sanitizeIntent({ intent: 'contact_whatsapp' });
      }
      if (/\b(3[\s-]*bed|3br|three\s*bed)\b/.test(low)) {
        return sanitizeIntent({ intent: 'estimate_preset', preset: '3bed' });
      }
      if (/\b(4[\s-]*bed|duplex|4br|four\s*bed)\b/.test(low)) {
        return sanitizeIntent({ intent: 'estimate_preset', preset: '4bed-duplex' });
      }
      if (/\b(5[\s-]*bed|villa|5br|five\s*bed|mansion)\b/.test(low)) {
        return sanitizeIntent({ intent: 'estimate_preset', preset: '5bed-villa' });
      }

      const dimMatch = low.match(/(\d+(?:\.\d+)?)\s*(?:m|meter|metre|meters|metres)?\s*(?:x|×|by|\*)\s*(\d+(?:\.\d+)?)/);
      const sqmMatch = low.match(/(\d+(?:\.\d+)?)\s*(?:sqm|sq\.?\s*m|m2|m²)/);
      const coatMatch = low.match(/(\d)\s*coat/);
      const matchedSku = matchProductFromText(low);
      const coats = coatMatch ? Number(coatMatch[1]) : 2;
      if (dimMatch) {
        return sanitizeIntent({
          intent: 'estimate_paint',
          skuId: (matchedSku && getProduct(matchedSku)?.est) ? matchedSku : 'sandtex-satin',
          lengthM: Number(dimMatch[1]),
          heightM: Number(dimMatch[2]),
          coats
        });
      }
      if (sqmMatch) {
        return sanitizeIntent({
          intent: 'estimate_paint',
          skuId: (matchedSku && getProduct(matchedSku)?.est) ? matchedSku : 'sandtex-satin',
          sqm: Number(sqmMatch[1]),
          coats
        });
      }
      if (/\b(estimate|calculate|calculator|how many\s*(drums?|litres?|gallons?|buckets?|tins?))\b/.test(low)) {
        return sanitizeIntent({
          intent: 'estimate_paint',
          skuId: (matchedSku && getProduct(matchedSku)?.est) ? matchedSku : 'sandtex-satin'
        });
      }

      if (/\b(floating)\b/.test(low)) return sanitizeIntent({ intent: 'roca_suite', rocaSuite: 'floating' });
      if (/\b(classic\s*bath|classic\s*roca|classic\s*toilet)\b/.test(low)) return sanitizeIntent({ intent: 'roca_suite', rocaSuite: 'classic' });
      if (/\b(powder\s*room|guest\s*toilet|vanity)\b/.test(low)) return sanitizeIntent({ intent: 'roca_suite', rocaSuite: 'powder' });
      if (/\b(roca|bathroom|bathrooms|sanitary|wc|toilet|toilets|basin|basins|sink)\b/.test(low)) {
        if (matchedSku && matchedSku.startsWith('roca-')) return sanitizeIntent({ intent: 'product_info', skuId: matchedSku });
        return sanitizeIntent({ intent: 'roca_suite', rocaSuite: 'all' });
      }

      const codeMatch = q.match(/\b(STX-[A-Z]{2}\d{2})\b/i);
      if (codeMatch && ALLOWED_SHADES.has(codeMatch[1].toUpperCase())) {
        return sanitizeIntent({ intent: 'find_shade', shadeCode: codeMatch[1].toUpperCase() });
      }

      const exactShade = ALL_SHADES.find(s =>
        low.includes(s.name.toLowerCase()) ||
        (s.aliases || []).some(a => low.includes(String(a).toLowerCase()))
      );
      if (exactShade) {
        return sanitizeIntent({ intent: 'find_shade', shadeCode: exactShade.code });
      }

      for (let i = 0; i < BRANCHES.length; i++) {
        const b = BRANCHES[i];
        if (low.includes(b.id) || (b.id === 'oworonshoki' && low.includes('oworo'))) {
          return sanitizeIntent({ intent: 'find_branch', branchId: b.id });
        }
      }
      if (/\b(island|vi|victoria\s*island|ajah|ikoyi)\b/.test(low)) return sanitizeIntent({ intent: 'find_branch', region: 'island' });
      if (/\b(mainland|ikeja|surulere|yaba)\b/.test(low)) return sanitizeIntent({ intent: 'find_branch', region: 'mainland' });
      if (/\b(branch|branches|showroom|showrooms|store|stores|location|address|nearest|near\s*me|pickup)\b/.test(low)) {
        return sanitizeIntent({ intent: 'find_branch' });
      }

      if (/\b(damp|leak|wet\s*wall|peel|peeling|efflorescence|rising\s*damp)\b/.test(low)) return sanitizeIntent({ intent: 'recommend_system', zone: 'damp' });
      if (/\b(algae|mould|mold|fungus|fungi|moss|green\s*wall)\b/.test(low)) return sanitizeIntent({ intent: 'recommend_system', zone: 'algae' });
      if (/\b(gate|steel|metal|iron|rust|burglar)\b/.test(low)) return sanitizeIntent({ intent: 'recommend_system', zone: 'metal' });
      if (/\b(wood|wooden|timber|door\s*frame|skirting)\b/.test(low)) return sanitizeIntent({ intent: 'recommend_system', zone: 'wood' });
      if (/\b(screed|screeding|skim|crack)\b/.test(low)) return sanitizeIntent({ intent: 'recommend_system', zone: 'screeding' });
      if (/\b(coast|coastal|exterior|outside|facade|fence|weather)\b/.test(low)) return sanitizeIntent({ intent: 'recommend_system', zone: 'coastal' });
      if (/\b(interior|bedroom|parlour|living\s*room|ceiling|inside)\b/.test(low)) return sanitizeIntent({ intent: 'recommend_system', zone: 'interior' });

      if (matchedSku) return sanitizeIntent({ intent: 'product_info', skuId: matchedSku });

      const famMap = [
        ['blues', /\b(blue|navy|azure|cobalt)\b/],
        ['greens', /\b(green|emerald|olive|mint)\b/],
        ['reds', /\b(red|crimson|pink|rose|terracotta|coral)\b/],
        ['yellows', /\b(yellow|gold|amber|cream|champagne|candle)\b/],
        ['oranges', /\b(orange|peach|apricot)\b/],
        ['neutrals', /\b(neutral|white|grey|gray|taupe|mushroom|chocolate|bone)\b/]
      ];
      for (let i = 0; i < famMap.length; i++) {
        if (famMap[i][1].test(low)) return sanitizeIntent({ intent: 'find_shade', family: famMap[i][0] });
      }

      const shadeMatches = ALL_SHADES.filter(s => {
        const hay = [s.name, s.code, ...(s.aliases || [])].join(' ').toLowerCase();
        return hay.includes(low) || low.includes(s.name.toLowerCase());
      });
      if (shadeMatches.length) {
        return sanitizeIntent({ intent: 'find_shade', shadeCode: shadeMatches[0].code });
      }
      if (/\b(shade|shades|colour|color|tint|tinting)\b/.test(low)) {
        return sanitizeIntent({ intent: 'find_shade' });
      }

      if (/^(hi|hello|hey|good\s*(morning|afternoon|evening)|merry\s*christmas|happy\s*new\s*year)\b/.test(low)) {
        return sanitizeIntent({ intent: 'greeting' });
      }

      return sanitizeIntent({ intent: 'unsupported' });
    }

    async function classifyWithProxy(text) {
      if (!asstCfg.liveEnabled || !asstCfg.apiUrl || location.protocol === 'file:') return null;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 4500);
      try {
        const res = await fetch(asstCfg.apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: String(text || '').slice(0, 400) }),
          signal: ctrl.signal
        });
        if (!res.ok) return null;
        const json = await res.json();
        return sanitizeIntent(json);
      } catch {
        return null;
      } finally {
        clearTimeout(timer);
      }
    }

    function buildWaLink(noteLine) {
      const prefix = document.documentElement.getAttribute('data-season') === 'festive'
        ? "Season's Greetings MicMag Homes & Fittings Desk,"
        : 'Hello MicMag Homes & Fittings Desk,';
      const br = getBranch(state.branchId);
      const text = [prefix, noteLine, br ? `Preferred Branch: ${br.name}` : ''].filter(Boolean).join('\n');
      return `https://wa.me/${DEFAULT_WA}?text=${encodeURIComponent(text)}`;
    }

    function el(tag, cls, txt) {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (txt !== undefined) node.textContent = txt;
      return node;
    }

    function openFromHelper(opts) {
      if (window.innerWidth <= 640) closePanel();
      openConfigModal(opts);
    }

    function makeModalBtn(label, opts, isPrimary = true) {
      const btn = el('button', isPrimary ? 'asst-btn-gold' : 'asst-btn-outline', label);
      btn.type = 'button';
      btn.addEventListener('click', () => openFromHelper(opts));
      return btn;
    }

    function makeWaBtn(label, noteLine, isPrimary = false) {
      const a = el('a', isPrimary ? 'asst-btn-gold' : 'asst-btn-outline', label);
      a.href = buildWaLink(noteLine);
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      return a;
    }

    const ASST_SVG_PATHS = {
      paint: ['M19 3H5a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z', 'M12 12v4', 'M10 16h4v5h-4z'],
      palette: ['M12 3a9 9 0 1 0 0 18 2 2 0 0 0 2-2v-1a2 2 0 0 1 2-2h2a3 3 0 0 0 3-3A9 9 0 0 0 12 3z', 'M8 10h.01', 'M11 7h.01', 'M15 9h.01'],
      shield: ['M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z'],
      bath: ['M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-3z', 'M7 12V6a2 2 0 0 1 4 0'],
      pin: ['M12 21s-6-5.4-6-10a6 6 0 1 1 12 0c0 4.6-6 10-6 10z', 'M12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'],
      chat: ['M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10z'],
      home: ['M3 10.5L12 3l9 7.5', 'M5 9.5V20h14V9.5'],
      building: ['M4 21h16', 'M6 21V7l6-4 6 4v14', 'M10 12h4', 'M10 16h4'],
      ruler: ['M3 17L17 3l4 4L7 21H3v-4z', 'M11 9l2 2', 'M8 12l2 2'],
      star: ['M12 2l2.9 6.1L22 9.2l-5 4.9 1.2 6.9L12 17.8 5.8 21 7 14.1 2 9.2l7.1-1.1L12 2z'],
      sparkle: ['M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z'],
      drop: ['M12 2.7l5.4 6.5a7 7 0 1 1-10.8 0L12 2.7z'],
      leaf: ['M19 4C11 4 5 9 5 17c4 0 14-1 14-13z', 'M5 19l6-6'],
      wrench: ['M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.3 2.3-2-2 2.3-2.3z'],
      door: ['M5 21V4h14v17', 'M3 21h18', 'M15 12h.01'],
      layers: ['M12 3l9 4.5-9 4.5-9-4.5L12 3z', 'M3 12l9 4.5 9-4.5', 'M3 16.5l9 4.5 9-4.5'],
      sun: ['M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M12 2v2', 'M12 20v2', 'M4.9 4.9l1.4 1.4', 'M17.7 17.7l1.4 1.4', 'M2 12h2', 'M20 12h2'],
      box: ['M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z', 'M12 12l8-4.5', 'M12 12v9', 'M12 12L4 7.5']
    };

    function makeAsstIcon(name) {
      const wrap = el('span', 'asst-opt-icon');
      wrap.setAttribute('aria-hidden', 'true');
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('width', '18');
      svg.setAttribute('height', '18');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '1.9');
      svg.setAttribute('stroke-linecap', 'round');
      svg.setAttribute('stroke-linejoin', 'round');
      (ASST_SVG_PATHS[name] || ASST_SVG_PATHS.sparkle).forEach(d => {
        const p = document.createElementNS(ns, 'path');
        p.setAttribute('d', d);
        svg.appendChild(p);
      });
      wrap.appendChild(svg);
      return wrap;
    }

    function addOptionCard(list, iconKey, title, desc, onClick) {
      const btn = el('button', 'asst-option-card');
      btn.type = 'button';
      btn.appendChild(makeAsstIcon(iconKey));
      const tx = el('span', 'asst-opt-text');
      tx.appendChild(el('span', 'asst-opt-title', title));
      if (desc) tx.appendChild(el('span', 'asst-opt-desc', desc));
      btn.appendChild(tx);
      const chev = el('span', 'asst-opt-chevron');
      chev.setAttribute('aria-hidden', 'true');
      const ns = 'http://www.w3.org/2000/svg';
      const chevSvg = document.createElementNS(ns, 'svg');
      chevSvg.setAttribute('width', '14');
      chevSvg.setAttribute('height', '14');
      chevSvg.setAttribute('viewBox', '0 0 24 24');
      chevSvg.setAttribute('fill', 'none');
      chevSvg.setAttribute('stroke', 'currentColor');
      chevSvg.setAttribute('stroke-width', '2');
      chevSvg.setAttribute('stroke-linecap', 'round');
      chevSvg.setAttribute('stroke-linejoin', 'round');
      const chevPath = document.createElementNS(ns, 'path');
      chevPath.setAttribute('d', 'M9 18l6-6-6-6');
      chevSvg.appendChild(chevPath);
      chev.appendChild(chevSvg);
      btn.appendChild(chev);
      btn.addEventListener('click', onClick);
      list.appendChild(btn);
    }

    function addHeaderBlock(stepText, title, lead, echo) {
      if (echo) bodyEl.appendChild(el('div', 'asst-echo', `Showing help for: "${echo}"`));
      if (stepText) bodyEl.appendChild(el('div', 'asst-step-tag', stepText));
      bodyEl.appendChild(el('h4', 'asst-heading', title));
      if (lead) bodyEl.appendChild(el('p', 'asst-lead', lead));
    }

    function appendRecipeList(skuIds) {
      const list = el('div', 'asst-menu-list');
      skuIds.forEach((id, idx) => {
        const p = getProduct(id);
        if (!p) return;
        const row = el('div', 'asst-recipe-step');
        const left = el('div', 'asst-head-left');
        left.appendChild(el('span', 'asst-step-num', String(idx + 1)));
        const tx = el('div', 'asst-opt-text');
        tx.appendChild(el('div', 'asst-opt-title', p.name.split(' (')[0]));
        tx.appendChild(el('div', 'asst-opt-desc', p.role));
        left.appendChild(tx);
        row.appendChild(left);
        const btn = makeModalBtn(p.supportsTint ? 'Pick Shade' : 'Set Amount', {
          id: p.id,
          triggerEl: row
        }, true);
        btn.style.flexShrink = '0';
        row.appendChild(btn);
        list.appendChild(row);
      });
      bodyEl.appendChild(list);
    }

    let viewStack = [{ screen: 'home', data: {} }];

    function saveStack() {
      try {
        sessionStorage.setItem('micmag_asst_stack', JSON.stringify(viewStack.slice(-8)));
      } catch {}
    }

    function pushView(screen, data = {}) {
      viewStack.push({ screen, data });
      if (viewStack.length > 10) viewStack = [viewStack[0], ...viewStack.slice(-9)];
      saveStack();
      renderView();
    }

    function goBack() {
      if (viewStack.length > 1) {
        viewStack.pop();
        saveStack();
        renderView();
      }
    }

    function goHome() {
      viewStack = [{ screen: 'home', data: {} }];
      saveStack();
      renderView();
    }

    function renderView() {
      const current = viewStack[viewStack.length - 1] || { screen: 'home', data: {} };
      const { screen, data } = current;
      if (backBtn) backBtn.hidden = viewStack.length <= 1;
      if (homeBtn) homeBtn.hidden = viewStack.length <= 1;
      bodyEl.innerHTML = '';

      if (screen === 'home') {
        addHeaderBlock('', 'What do you need help with today?', 'Just tap an option below — no typing or surfing needed.');
        const list = el('div', 'asst-menu-list');
        addOptionCard(list, 'paint', 'How much paint do I need?', 'Pick your room or house size — easy 2-step guide', () => pushView('estimate_space'));
        addOptionCard(list, 'palette', 'Help me pick a colour', 'Browse popular Lagos & festive Sandtex shades', () => pushView('colour_mood'));
        addOptionCard(list, 'shield', 'Fix a wall problem', 'Damp walls, mould, rusting gates or bare plaster', () => pushView('problem_pick'));
        addOptionCard(list, 'bath', 'Bathroom fittings (Roca)', 'Toilets, washbasins, taps & concealed cisterns', () => pushView('roca_pick'));
        addOptionCard(list, 'pin', 'Find a shop near me', '7 Lagos branches across Island & Mainland', () => pushView('branch_region'));
        addOptionCard(list, 'chat', 'Check price or chat with us', 'Speak directly with our Lagos desk on WhatsApp', () => pushView('pricing'));
        bodyEl.appendChild(list);
        bodyEl.scrollTop = 0;
        return;
      }

      if (screen === 'estimate_space') {
        addHeaderBlock('Step 1 of 2', 'What are you painting?', 'Pick the closest option below.', data.echo);
        const list = el('div', 'asst-menu-list');
        addOptionCard(list, 'home', '1 Room (Bedroom or Parlour)', 'Quick estimate for a single room', () => pushView('estimate_room_size'));
        addOptionCard(list, 'home', '2–3 Bedroom Flat', 'Full interior + ceiling paint list', () => pushView('preset_result', { preset: '3bed' }));
        addOptionCard(list, 'building', '4-Bedroom Duplex', 'Inside + outside weather shield + gates', () => pushView('preset_result', { preset: '4bed-duplex' }));
        addOptionCard(list, 'building', '5-Bedroom Villa / Detached', 'Complete luxury exterior & interior system', () => pushView('preset_result', { preset: '5bed-villa' }));
        addOptionCard(list, 'shield', 'Outside Wall or Fence', 'Strong rain & sun protection', () => pushView('estimate_custom', { skuId: 'sandtex-matt' }));
        addOptionCard(list, 'ruler', 'I know my wall size (meters)', 'Enter your wall length and height', () => pushView('estimate_custom', { skuId: data.skuId || 'sandtex-satin' }));
        bodyEl.appendChild(list);
        bodyEl.scrollTop = 0;
        return;
      }

      if (screen === 'estimate_room_size') {
        addHeaderBlock('Step 2 of 3', 'How big is the room?', "Don't worry about exact inches — pick the closest size.");
        const list = el('div', 'asst-menu-list');
        addOptionCard(list, 'box', 'Small Room (~36 m² walls)', 'e.g. Box room, study or BQ', () => pushView('estimate_finish', { sqm: 36 }));
        addOptionCard(list, 'box', 'Normal Bedroom (~48 m² walls)', 'Standard bedroom or guest room', () => pushView('estimate_finish', { sqm: 48 }));
        addOptionCard(list, 'home', 'Big Parlour / Living Room (~72 m²)', 'Large main hall or open lounge', () => pushView('estimate_finish', { sqm: 72 }));
        bodyEl.appendChild(list);
        bodyEl.scrollTop = 0;
        return;
      }

      if (screen === 'estimate_finish') {
        addHeaderBlock('Last Step', 'Which finish do you want?', 'Smooth wipeable paint works best for most Lagos homes.');
        const list = el('div', 'asst-menu-list');
        addOptionCard(list, 'star', 'Not sure — pick the best for me', 'Recommends washable Sandtex Satin', () => pushView('estimate_result', { sqm: data.sqm, skuId: 'sandtex-satin', coats: 2 }));
        addOptionCard(list, 'sparkle', 'Sandtex Satin (Smooth & Wipeable)', 'Great for living rooms, bedrooms & kids walls', () => pushView('estimate_result', { sqm: data.sqm, skuId: 'sandtex-satin', coats: 2 }));
        addOptionCard(list, 'layers', 'Sandtex VME (Soft Matt)', 'Great for ceilings and calm bedrooms', () => pushView('estimate_result', { sqm: data.sqm, skuId: 'sandtex-vme', coats: 2 }));
        addOptionCard(list, 'shield', 'Sandtex Matt (Weather Shield)', 'Thick rain & sun shield for outside walls', () => pushView('estimate_result', { sqm: data.sqm, skuId: 'sandtex-matt', coats: 2 }));
        addOptionCard(list, 'door', 'Sandtex Gloss (Doors & Gates)', 'High shine for metal gates & wood frames', () => pushView('estimate_result', { sqm: data.sqm, skuId: 'sandtex-gloss', coats: 2 }));
        bodyEl.appendChild(list);
        bodyEl.scrollTop = 0;
        return;
      }

      if (screen === 'estimate_custom') {
        addHeaderBlock('Wall Measurement', 'Enter your wall size', 'Measured around the walls you want to paint.');
        const grid = el('div', 'asst-dim-grid');
        const lenWrap = el('div', 'asst-dim-field');
        lenWrap.appendChild(el('label', '', 'Total wall length (m)'));
        const lenIn = el('input');
        lenIn.type = 'number'; lenIn.min = '1'; lenIn.max = '500'; lenIn.value = String(data.lengthM || 40);
        lenWrap.appendChild(lenIn);
        const hWrap = el('div', 'asst-dim-field');
        hWrap.appendChild(el('label', '', 'Wall height (m)'));
        const hIn = el('input');
        hIn.type = 'number'; hIn.min = '1'; hIn.max = '30'; hIn.step = '0.5'; hIn.value = String(data.heightM || 3);
        hWrap.appendChild(hIn);
        grid.appendChild(lenWrap);
        grid.appendChild(hWrap);

        const paintWrap = el('div', 'asst-dim-field');
        paintWrap.style.gridColumn = '1 / -1';
        paintWrap.appendChild(el('label', '', 'Choose paint'));
        const sel = el('select');
        PRODUCTS.filter(p => p.est).forEach(p => {
          const opt = el('option', '', p.name.split(' (')[0]);
          opt.value = p.id;
          if (p.id === (data.skuId || 'sandtex-satin')) opt.selected = true;
          sel.appendChild(opt);
        });
        paintWrap.appendChild(sel);
        grid.appendChild(paintWrap);
        bodyEl.appendChild(grid);

        const stack = el('div', 'asst-cta-stack');
        const calcBtn = el('button', 'asst-btn-gold', 'See How Much I Need');
        calcBtn.type = 'button';
        calcBtn.addEventListener('click', () => {
          const L = Math.max(1, Math.min(500, Number(lenIn.value) || 40));
          const H = Math.max(1, Math.min(30, Number(hIn.value) || 3));
          pushView('estimate_result', { lengthM: L, heightM: H, skuId: sel.value, coats: 2 });
        });
        stack.appendChild(calcBtn);
        bodyEl.appendChild(stack);
        bodyEl.scrollTop = 0;
        return;
      }

      if (screen === 'estimate_result') {
        const prod = getProduct(data.skuId) && getProduct(data.skuId).est ? getProduct(data.skuId) : getProduct('sandtex-satin');
        const area = data.sqm || ((data.lengthM && data.heightM) ? (data.lengthM * data.heightM) : 48);
        const coats = data.coats || 2;
        const est = computePackEstimate(prod, area, coats);
        trackLeadEvent('estimate_paint', { source: 'ai_expert', sku: prod.id, sqm: Math.round(est.netArea) });
        addHeaderBlock('Your Paint Estimate', prod.name.split(' (')[0], '', data.echo);
        const hero = el('div', 'asst-result-hero');
        hero.appendChild(el('div', 'asst-eyebrow', 'Recommended Quantity'));
        hero.appendChild(el('div', 'asst-result-big', est.recText));
        hero.appendChild(el('div', 'asst-result-sub', `Covers about ${est.netArea.toFixed(0)} m² for ${est.coats} neat coats (includes a little extra so you don't run short).`));
        bodyEl.appendChild(hero);

        const logMsg = `${prod.name}: ${est.netArea.toFixed(1)} m² (${est.coats} coats) -> ${est.recText}`;
        const stack = el('div', 'asst-cta-stack');
        stack.appendChild(makeModalBtn(
          prod.supportsTint ? 'Choose Colour & Add to Quote' : 'Review & Add to Quote',
          {
            id: prod.id,
            packSize: est.primaryPack,
            qty: est.primaryQty,
            extraPacks: est.extraPacks,
            pendingCalcLog: logMsg,
            note: `Helper (${est.netArea.toFixed(1)} m², ${est.coats} coats)`
          },
          true
        ));
        stack.appendChild(makeWaBtn('Send This to WhatsApp', `Please share today's price & availability for this estimate:\n${logMsg}`, false));
        const againBtn = el('button', 'asst-btn-outline', 'Check Another Room or Size');
        againBtn.type = 'button';
        againBtn.addEventListener('click', () => pushView('estimate_space'));
        stack.appendChild(againBtn);
        bodyEl.appendChild(stack);
        bodyEl.appendChild(el('p', 'asst-note', 'Nothing is added to your Quote BOQ until you review & click Add.'));
        bodyEl.scrollTop = 0;
        return;
      }

      if (screen === 'preset_result') {
        const ps = ASST_PRESETS[data.preset] || ASST_PRESETS['3bed'];
        addHeaderBlock('Full House Guide', ps.label, ps.summary, data.echo);
        const hero = el('div', 'asst-result-hero');
        hero.appendChild(el('div', 'asst-eyebrow', 'Typical Paint Schedule'));
        const summaryText = ps.items.map(it => `${it.qty}×${it.packSize} ${getProduct(it.id)?.name.split(' (')[0] || it.id}`).join(' • ');
        hero.appendChild(el('div', 'asst-result-sub', summaryText));
        bodyEl.appendChild(hero);

        const stack = el('div', 'asst-cta-stack');
        stack.appendChild(makeWaBtn('Send Full List to WhatsApp', `Please quote this ${ps.label} paint list:\n${summaryText}`, true));
        const calcLink = el('a', 'asst-btn-outline', 'Adjust Exact Sizes in Calculator →');
        calcLink.href = routeUrl('sandtex/calculator/');
        stack.appendChild(calcLink);
        bodyEl.appendChild(stack);

        const subHead = el('p', 'asst-note', 'Or tap any item below to set your own quantity:');
        subHead.style.marginBottom = '8px';
        bodyEl.appendChild(subHead);
        appendRecipeList(ps.items.slice(0, 4).map(x => x.id));
        bodyEl.scrollTop = 0;
        return;
      }

      if (screen === 'colour_mood') {
        addHeaderBlock('Step 1 of 2', 'What kind of colour do you want?', 'Pick a mood to see popular shades from our 120-colour chart.');
        const list = el('div', 'asst-menu-list');
        addOptionCard(list, 'sparkle', 'Most Popular & Safe', 'Whites, creams & soft neutrals Lagos homeowners love', () => pushView('colour_results', { mood: 'popular' }));
        addOptionCard(list, 'star', 'Christmas & New Year 2027 Refresh', 'Rich crimson, emerald pine, champagne gold & ivory', () => pushView('colour_results', { mood: 'festive' }));
        addOptionCard(list, 'layers', 'Calm Whites & Soft Greys', 'Clean bright interiors & modern architectural walls', () => pushView('colour_results', { family: 'neutrals' }));
        addOptionCard(list, 'drop', 'Cool Blues & Greens', 'Refreshing tones for bedrooms & exteriors', () => pushView('colour_results', { mood: 'cool' }));
        addOptionCard(list, 'sun', 'Warm Yellows, Golds & Creams', 'Sunny, welcoming living spaces', () => pushView('colour_results', { family: 'yellows' }));
        addOptionCard(list, 'palette', 'Bold Reds & Terracotta', 'Feature walls & statement entrances', () => pushView('colour_results', { mood: 'warm_bold' }));
        bodyEl.appendChild(list);
        bodyEl.scrollTop = 0;
        return;
      }

      if (screen === 'colour_results') {
        let matches = [];
        if (data.shadeCode && getShade(data.shadeCode)) matches = [getShade(data.shadeCode)];
        else if (data.mood === 'festive') {
          const codes = DATA.meta?.festive?.paletteCodes || ['STX-RD19', 'STX-GR11', 'STX-YL18', 'STX-YL14', 'STX-NT08', 'STX-NT16'];
          matches = codes.map(c => getShade(c)).filter(Boolean);
        } else if (data.mood === 'cool') {
          matches = [...ALL_SHADES.filter(s => s.family === 'blues').slice(0, 3), ...ALL_SHADES.filter(s => s.family === 'greens').slice(0, 3)];
        } else if (data.mood === 'warm_bold') {
          matches = [...ALL_SHADES.filter(s => s.family === 'reds').slice(0, 4), ...ALL_SHADES.filter(s => s.family === 'oranges').slice(0, 2)];
        } else if (data.family) {
          matches = ALL_SHADES.filter(s => s.family === data.family).slice(0, 6);
        } else {
          matches = ALL_SHADES.filter(s => s.popular).slice(0, 6);
        }
        addHeaderBlock('Pick Your Shade', matches.length === 1 ? `${matches[0].name} (${matches[0].code})` : 'Tap any colour to set amount', 'All colours are mixed cleanly at our Oworonshoki tinting desk.', data.echo);
        const grid = el('div', 'asst-swatch-grid');
        matches.forEach(sh => {
          const tile = el('button', 'asst-swatch-tile');
          tile.type = 'button';
          const fill = el('span', 'asst-swatch-fill');
          fill.style.background = sh.hex;
          tile.appendChild(fill);
          const info = el('span', 'asst-swatch-info');
          info.appendChild(el('strong', '', sh.name));
          info.appendChild(el('span', '', `${sh.code} • Tap to set amount`));
          tile.appendChild(info);
          tile.addEventListener('click', () => openFromHelper({
            id: 'sandtex-satin',
            shade: sh,
            allowProductSwitch: true,
            triggerEl: tile
          }));
          grid.appendChild(tile);
        });
        bodyEl.appendChild(grid);
        const stack = el('div', 'asst-cta-stack');
        const link = el('a', 'asst-btn-outline', 'Browse All 120 Colours in Room Preview →');
        link.href = routeUrl('sandtex/colours/');
        stack.appendChild(link);
        bodyEl.appendChild(stack);
        bodyEl.scrollTop = 0;
        return;
      }

      if (screen === 'problem_pick') {
        addHeaderBlock('Step 1 of 2', 'What problem are you fixing?', 'We will show the exact steps & primer to stop peeling.');
        const list = el('div', 'asst-menu-list');
        addOptionCard(list, 'drop', 'Damp or peeling inside wall', 'Stops rising damp & water marks', () => pushView('problem_result', { zone: 'damp' }));
        addOptionCard(list, 'leaf', 'Green mould or black patches', 'Clears fungi outside before painting', () => pushView('problem_result', { zone: 'algae' }));
        addOptionCard(list, 'wrench', 'Rusty gate or metal rails', 'Anti-rust red oxide + glossy topcoat', () => pushView('problem_result', { zone: 'metal' }));
        addOptionCard(list, 'door', 'Wooden door or frame', 'Smooth wood undercoat + shiny finish', () => pushView('problem_result', { zone: 'wood' }));
        addOptionCard(list, 'layers', 'Rough new wall (needs screeding)', 'Levels hairline cracks before primer', () => pushView('problem_result', { zone: 'screeding' }));
        addOptionCard(list, 'shield', 'Outside wall facing rain & sun', 'Best system for Lekki & coastal homes', () => pushView('problem_result', { zone: 'coastal' }));
        bodyEl.appendChild(list);
        bodyEl.scrollTop = 0;
        return;
      }

      if (screen === 'problem_result') {
        const recMap = {
          damp: { title: 'Stop Damp & Peeling Walls', lead: 'Follow these 3 simple coats from bottom to top:', skus: ['caplux-biocidal-wash', 'caplux-dampshield', 'sandtex-matt'] },
          algae: { title: 'Clear Green Mould & Algae', lead: 'Wash, bind, and seal in 3 easy steps:', skus: ['caplux-biocidal-wash', 'caplux-stabilizing', 'sandtex-matt'] },
          metal: { title: 'Paint Metal Gates & Railings', lead: 'Block rust first, then add high gloss:', skus: ['caplux-red-oxide', 'sandtex-gloss'] },
          wood: { title: 'Paint Wooden Doors & Frames', lead: 'Seal the grain cleanly before gloss:', skus: ['caplux-undercoat', 'sandtex-gloss'] },
          screeding: { title: 'Smooth Rough Plaster Walls', lead: 'Level hairline cracks before priming:', skus: ['caplux-screeding-filler', 'caplux-plaster-primer'] },
          coastal: { title: 'Protect Outside Walls (Rain & Sun)', lead: 'Built for humid Lagos & Lekki weather:', skus: ['caplux-alkali-primer', 'sandtex-finebuild', 'sandtex-matt'] },
          interior: { title: 'Fresh Inside Rooms & Ceilings', lead: 'Easy-to-clean system for everyday living:', skus: ['caplux-plaster-primer', 'sandtex-satin', 'sandtex-vme'] }
        };
        const cfg = recMap[data.zone || 'interior'];
        addHeaderBlock('Recommended Steps', cfg.title, cfg.lead, data.echo);
        appendRecipeList(cfg.skus);
        const stack = el('div', 'asst-cta-stack');
        stack.appendChild(makeWaBtn('Ask Our Desk About This Wall', `Hello team, please advise & quote for: ${cfg.title}`, false));
        bodyEl.appendChild(stack);
        bodyEl.scrollTop = 0;
        return;
      }

      if (screen === 'roca_pick') {
        addHeaderBlock('Roca Bathrooms', 'What bathroom style are you building?', 'Genuine Roca ceramics, mixers & accessories.');
        const list = el('div', 'asst-menu-list');
        addOptionCard(list, 'sparkle', 'Modern Floating Toilet', 'Wall-hung WC + concealed tank behind tiles', () => pushView('roca_result', { rocaSuite: 'floating' }));
        addOptionCard(list, 'bath', 'Standard Floor Toilet Suite', 'Easy-install close-coupled WC & pedestal', () => pushView('roca_result', { rocaSuite: 'classic' }));
        addOptionCard(list, 'drop', 'Guest Toilet / Counter Basin', 'Sleek vessel basin, mixer & accessories', () => pushView('roca_result', { rocaSuite: 'powder' }));
        addOptionCard(list, 'box', 'Show All Bathroom Items', 'Explore WCs, cisterns, basins & taps', () => pushView('roca_result', { rocaSuite: 'all' }));
        bodyEl.appendChild(list);
        bodyEl.scrollTop = 0;
        return;
      }

      if (screen === 'roca_result') {
        const suiteMap = {
          floating: { title: 'Modern Floating Suite', lead: 'Reminder: fit the concealed tank behind the wall before tiling.', skus: ['roca-wall-hung-wc', 'roca-concealed-cistern', 'roca-countertop-basin', 'roca-taps-mixers'] },
          classic: { title: 'Classic Guest & Family Suite', lead: 'Everything needed for a standard bathroom:', skus: ['roca-close-coupled-wc', 'roca-pedestal-basin', 'roca-taps-mixers', 'roca-accessories'] },
          powder: { title: 'Powder Room / Vanity Suite', lead: 'Compact statement fixtures for guest toilets:', skus: ['roca-vessel-basin', 'roca-taps-mixers', 'roca-accessories'] },
          all: { title: 'Verified Roca Categories', lead: 'Tap any fixture below to set your quantity:', skus: ['roca-wall-hung-wc', 'roca-concealed-cistern', 'roca-close-coupled-wc', 'roca-vessel-basin', 'roca-taps-mixers'] }
        };
        const sc = suiteMap[data.rocaSuite || 'all'];
        addHeaderBlock('Roca Bathroom Guide', sc.title, sc.lead, data.echo);
        appendRecipeList(sc.skus);
        const stack = el('div', 'asst-cta-stack');
        const link = el('a', 'asst-btn-outline', 'Open Full 10-Line Roca Schedule →');
        link.href = routeUrl('roca/');
        stack.appendChild(link);
        bodyEl.appendChild(stack);
        bodyEl.scrollTop = 0;
        return;
      }

      if (screen === 'branch_region') {
        addHeaderBlock('Lagos Showrooms', 'Which side of Lagos is closer to you?', 'Same genuine CAP Plc & Roca stock at all 7 outlets.');
        const list = el('div', 'asst-menu-list');
        addOptionCard(list, 'pin', 'Lagos Island', 'Lekki Phase 1, Sangotedo, Ogombo & Bogije', () => pushView('branch_results', { region: 'island' }));
        addOptionCard(list, 'pin', 'Lagos Mainland', 'Oworonshoki HQ (Tinting), Alakija & Ikorodu', () => pushView('branch_results', { region: 'mainland' }));
        addOptionCard(list, 'building', 'See All 7 Showrooms', 'Compare hours, addresses & phone numbers', () => pushView('branch_results', { region: 'all' }));
        bodyEl.appendChild(list);
        bodyEl.scrollTop = 0;
        return;
      }

      if (screen === 'branch_results') {
        let list = BRANCHES;
        if (data.branchId) list = BRANCHES.filter(br => br.id === data.branchId);
        else if (data.region && data.region !== 'all') list = BRANCHES.filter(br => br.region === data.region);
        addHeaderBlock('Pickup & Enquiries', list.length === 1 ? list[0].name : 'MicMag Lagos Showrooms', 'Call a shop directly or tap Pick Up Here for your quote.', data.echo);
        const wrap = el('div', 'asst-menu-list');
        list.forEach(b => {
          const card = el('div', 'asst-branch-card');
          card.appendChild(el('div', 'asst-opt-title', `${b.name} (${b.region === 'island' ? 'Island' : 'Mainland'})`));
          card.appendChild(el('div', 'asst-opt-desc', `${b.address} • ${b.hours}`));
          const acts = el('div', 'asst-cta-stack');
          acts.style.gridTemplateColumns = 'repeat(3, minmax(0, 1fr))';
          const call = el('a', 'asst-btn-outline', 'Call');
          call.href = `tel:${b.primaryTel}`;
          acts.appendChild(call);
          const maps = el('a', 'asst-btn-outline', 'Directions');
          maps.href = b.mapsUrl; maps.target = '_blank'; maps.rel = 'noopener noreferrer';
          acts.appendChild(maps);
          const pick = el('button', 'asst-btn-gold', state.branchId === b.id ? 'Selected ✓' : 'Pick Up');
          pick.type = 'button';
          pick.addEventListener('click', () => {
            state.branchId = b.id;
            if (quoteBranchSelect) quoteBranchSelect.value = b.id;
            saveState(); renderDrawer();
            pick.textContent = 'Selected ✓';
          });
          acts.appendChild(pick);
          card.appendChild(acts);
          wrap.appendChild(card);
        });
        bodyEl.appendChild(wrap);
        bodyEl.scrollTop = 0;
        return;
      }

      if (screen === 'product_result' && data.skuId) {
        const p = getProduct(data.skuId);
        addHeaderBlock('Product Match', p.name, p.summary, data.echo);
        appendRecipeList([p.id]);
        const stack = el('div', 'asst-cta-stack');
        stack.appendChild(makeWaBtn('Ask About This Item on WhatsApp', `Please share price & stock for ${p.name}.`, false));
        bodyEl.appendChild(stack);
        bodyEl.scrollTop = 0;
        return;
      }

      if (screen === 'pricing') {
        addHeaderBlock('Live Pricing & Stock', 'Confirm today’s price on WhatsApp', 'Our Lagos showroom desks share live per-drum & Roca pricing and same-day stock straight on WhatsApp or phone — zero guessing.');
        const stack = el('div', 'asst-cta-stack');
        stack.appendChild(makeWaBtn(`Chat on WhatsApp (${DATA.meta?.centralPhoneDisplay || '+234 705 294 0445'})`, 'Hello team, please share today’s pricing and stock availability.', true));
        const call = el('a', 'asst-btn-outline', 'Call Central Desk Now');
        call.href = `tel:${DATA.meta?.centralPhoneTel || '+2347052940445'}`;
        stack.appendChild(call);
        const brBtn = el('button', 'asst-btn-outline', 'Find Closest Lagos Shop');
        brBtn.type = 'button';
        brBtn.addEventListener('click', () => pushView('branch_region'));
        stack.appendChild(brBtn);
        bodyEl.appendChild(stack);
        bodyEl.scrollTop = 0;
        return;
      }

      // Friendly unsupported / general fallback (zero echo of raw injected text!)
      addHeaderBlock('Quick Help', 'Let’s find what you need', 'I work best with paints, drum estimates, wall problems, colours, Roca bathrooms, and Lagos shop locations.');
      const list = el('div', 'asst-menu-list');
      addOptionCard(list, 'paint', 'How much paint do I need?', 'Estimate drums for a room or house', () => pushView('estimate_space'));
      addOptionCard(list, 'chat', 'Ask a real person on WhatsApp', 'Chat directly with our Lagos sales team', () => pushView('pricing'));
      bodyEl.appendChild(list);
      bodyEl.scrollTop = 0;
    }

    function routeIntentToView(intentObj, rawQuery) {
      const { intent, skuId, shadeCode, family, preset, zone, rocaSuite, region, branchId, lengthM, heightM, sqm, coats } = intentObj;
      if (intent === 'greeting') { goHome(); return; }
      if (intent === 'estimate_paint') {
        const area = sqm || ((lengthM && heightM) ? (lengthM * heightM) : null);
        if (area) pushView('estimate_result', { skuId, lengthM, heightM, sqm, coats, echo: rawQuery });
        else pushView('estimate_space', { skuId, echo: rawQuery });
        return;
      }
      if (intent === 'estimate_preset') { pushView('preset_result', { preset, echo: rawQuery }); return; }
      if (intent === 'find_shade') { pushView('colour_results', { shadeCode, family, echo: rawQuery }); return; }
      if (intent === 'recommend_system') { pushView('problem_result', { zone, echo: rawQuery }); return; }
      if (intent === 'roca_suite') { pushView('roca_result', { rocaSuite, echo: rawQuery }); return; }
      if (intent === 'product_info' && skuId) { pushView('product_result', { skuId, echo: rawQuery }); return; }
      if (intent === 'find_branch') { pushView('branch_results', { branchId, region: region || 'all', echo: rawQuery }); return; }
      if (intent === 'pricing_inquiry' || intent === 'contact_whatsapp') { pushView('pricing'); return; }
      pushView('unsupported');
    }

    async function submitQuery(rawQuery) {
      const q = String(rawQuery || '').trim().slice(0, 400);
      if (!q) return;
      let intentObj = parseLocalIntent(q);
      if (intentObj.intent === 'unsupported' && asstCfg.liveEnabled && asstCfg.apiUrl && location.protocol !== 'file:') {
        const proxyIntent = await classifyWithProxy(q);
        if (proxyIntent && proxyIntent.intent !== 'unsupported') {
          intentObj = proxyIntent;
        }
      }
      routeIntentToView(intentObj, q);
    }

    function dismissNudge() {
      if (nudgeEl) nudgeEl.hidden = true;
      try { sessionStorage.setItem('micmag_asst_tip', '1'); } catch {}
    }

    function openPanel() {
      dismissNudge();
      panelEl.hidden = false;
      fabBtn.setAttribute('aria-expanded', 'true');
      try {
        const raw = sessionStorage.getItem('micmag_asst_stack');
        const parsed = raw ? JSON.parse(raw) : null;
        if (Array.isArray(parsed) && parsed.length) {
          viewStack = parsed;
        }
      } catch {}
      renderView();
    }

    function closePanel() {
      panelEl.hidden = true;
      fabBtn.setAttribute('aria-expanded', 'false');
    }

    fabBtn.addEventListener('click', () => {
      if (panelEl.hidden) openPanel();
      else closePanel();
    });
    if (closeBtn) closeBtn.addEventListener('click', closePanel);
    if (backBtn) backBtn.addEventListener('click', goBack);
    if (homeBtn) homeBtn.addEventListener('click', goHome);
    if (nudgeCloseBtn) nudgeCloseBtn.addEventListener('click', dismissNudge);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !panelEl.hidden) closePanel();
    });

    if (formEl && inputEl) {
      formEl.addEventListener('submit', ev => {
        ev.preventDefault();
        const val = inputEl.value;
        inputEl.value = '';
        submitQuery(val);
      });
    }

    try {
      if (!sessionStorage.getItem('micmag_asst_tip') && nudgeEl) {
        setTimeout(() => {
          const anyModal = Boolean(
            !panelEl.hidden ||
            (drawerEl && drawerEl.classList.contains('open')) ||
            (mobileNavPanel && mobileNavPanel.classList.contains('open')) ||
            (cfgModal && cfgModal.open) ||
            (tdsModal && tdsModal.open)
          );
          if (!anyModal && !sessionStorage.getItem('micmag_asst_tip')) {
            nudgeEl.hidden = false;
          }
        }, Number(asstCfg.nudgeDelayMs) || 8000);
      }
    } catch {}
  }

  initFestiveTheme();
  initMicMagAssistant();
  updateWhatsAppHref();
  updateQuoteBadge();
})();
