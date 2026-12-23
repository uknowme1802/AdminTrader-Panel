/* UI toolkit: icons, formatting, chips, popovers, toasts, drawers + forms, data table, segmented control, KPI tiles, live feed. */
window.FP = window.FP || {};
(function () {
  const t = s => FP.t(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  FP.esc = esc;
  FP.cleanups = [];
  FP.onLeave = fn => FP.cleanups.push(fn);
  FP.runCleanups = () => { FP.cleanups.splice(0).forEach(fn => { try { fn(); } catch (e) {} }); };
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- icons ----------
  const I = {
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/>',
    swap: '<path d="M8 3 4 7l4 4M4 7h16M16 21l4-4-4-4M20 17H4"/>',
    arrowUp: '<path d="M7 17 17 7M8 7h9v9"/>',
    landmark: '<path d="M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2l9 5H3z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    cols: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18M15 3v18"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
    bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    chevD: '<path d="m6 9 6 6 6-6"/>',
    chevL: '<path d="m15 18-6-6 6-6"/>',
    chevR: '<path d="m9 18 6-6-6-6"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    panel: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    check: '<path d="m5 12 5 5L20 7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    alert: '<path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
    xcircle: '<circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    minus: '<path d="M5 12h14"/>',
    drop: '<path d="M12 2.7s6 6.3 6 10.3a6 6 0 0 1-12 0c0-4 6-10.3 6-10.3z"/>',
    trend: '<path d="m22 7-8.5 8.5-5-5L2 17M16 7h6v6"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="3"/><path d="M5 15V6a3 3 0 0 1 3-3h9"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    zap: '<path d="M13 2 3 14h8l-1 8 10-12h-8z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'
  };
  FP.icon = (n, cls) => '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[n] || '') + '</svg>';
  const icon = FP.icon;
  FP.logo = '<svg class="mark" viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cdf3dd"/><stop offset="1" stop-color="#6ecb9a"/></linearGradient></defs><rect width="40" height="40" rx="13" fill="url(#lg)"/><path d="M20 7.5c4.7 5.3 8.2 9.3 8.2 13.4a8.2 8.2 0 0 1-16.4 0c0-4.1 3.5-8.1 8.2-13.4z" fill="#fff" fill-opacity=".95"/><path d="M15.2 22.6c1.9 2 5.4 2.5 7.9.9" stroke="#2f9a68" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>';

  // ---------- formatting ----------
  const nfIN = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
  const nfUS = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const loc = () => FP.lang === 'ru' ? 'ru-RU' : 'en-GB';
  FP.fmt = {
    int: n => nfIN.format(Math.round(n)),
    inr: n => '₹' + nfIN.format(Math.round(n)),
    usdt: n => '$' + nfUS.format(n),
    pct: n => (+n).toFixed(1) + '%',
    rate: n => '₹' + (+n).toFixed(2),
    raw: n => String(n),
    dt: ms => ms ? new Date(ms).toLocaleString(loc(), { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false }) : '—',
    day: ms => ms ? new Date(ms).toLocaleDateString(loc(), { day: '2-digit', month: 'short', year: 'numeric' }) : '—',
    time: ms => new Date(ms).toLocaleTimeString(loc(), { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
  };
  FP.short = (s, n) => s && s.length > n ? s.slice(0, 6) + '…' + s.slice(-6) : s;

  // ---------- status chips ----------
  const SM = {
    success: ['ok', 'Success', 'check'], active: ['ok', 'Active', 'check'], sent: ['ok', 'Sent', 'check'], enabled: ['ok', 'Enabled', 'check'],
    pending: ['warn', 'Pending', 'clock'], paused: ['warn', 'Paused', 'pause'], new: ['info', 'New', 'plus'], inprogress: ['info', 'In progress', 'refresh'],
    failed: ['bad', 'Failed', 'xcircle'], error: ['bad', 'Error', 'alert'], nonpaid: ['mute', 'Non-paid', 'minus'], disabled: ['mute', 'Disabled', 'minus']
  };
  FP.statusTone = s => (SM[s] || ['mute'])[0];
  FP.statusLabel = s => (SM[s] || [0, s])[1];
  FP.chip = s => { const m = SM[s] || ['mute', s, 'minus']; return '<span class="chip" data-tone="' + m[0] + '" data-s="' + s + '">' + icon(m[2]) + esc(t(m[1])) + '</span>'; };
  FP.yesno = v => FP.chip(v ? 'enabled' : 'disabled');

  // ---------- clipboard, toast ----------
  FP.copy = function (text) {
    const done = () => FP.toast(t('Copied to clipboard'));
    const fail = () => FP.toast(t('Could not copy'), 'bad');
    try { navigator.clipboard.writeText(text).then(done, fail); } catch (e) { fail(); }
  };
  FP.toast = function (msg, kind) {
    kind = kind || 'ok';
    const host = document.getElementById('toasts'), el = document.createElement('div');
    el.className = 'toast'; el.setAttribute('data-tone', kind);
    el.innerHTML = icon(kind === 'bad' ? 'alert' : 'check') + '<span>' + esc(msg) + '</span>';
    host.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, 3200);
  };

  // ---------- popover ----------
  let pop = null, popOff = null;
  FP.closePop = function () { if (pop) { pop.remove(); pop = null; } if (popOff) { popOff(); popOff = null; } };
  FP.popover = function (anchor, html) {
    if (pop && pop._anchor === anchor) { FP.closePop(); return null; }
    FP.closePop();
    const p = document.createElement('div');
    p.className = 'pop'; p._anchor = anchor; p.innerHTML = html;
    document.getElementById('layer').appendChild(p);
    const r = anchor.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight;
    let left = Math.min(Math.max(12, r.right - w), window.innerWidth - w - 12), top = r.bottom + 8;
    const below = window.innerHeight - r.bottom - 20, above = r.top - 20;
    if (h > below && above > below) { // flip above only when there is more room there
      const mh = Math.min(h, above); p.style.maxHeight = mh + 'px'; top = r.top - mh - 8;
    } else { p.style.maxHeight = Math.max(160, below) + 'px'; }
    p.style.left = left + 'px'; p.style.top = top + 'px';
    const onDown = e => { if (!p.contains(e.target) && !anchor.contains(e.target)) FP.closePop(); };
    const onKey = e => { if (e.key === 'Escape') FP.closePop(); };
    setTimeout(() => document.addEventListener('pointerdown', onDown), 0);
    document.addEventListener('keydown', onKey);
    popOff = () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
    pop = p;
    return p;
  };

  // ---------- segmented control ----------
  FP.seg = function (host, items, active, onChange) {
    host.className = 'seg'; host.setAttribute('role', 'tablist');
    host.innerHTML = '<span class="ind"></span>' + items.map(i => {
      const link = !!i.href, on = i.id === active;
      return '<' + (link ? 'a href="' + i.href + '"' : 'button type="button"') + ' data-id="' + esc(i.id) + '" role="tab" aria-selected="' + on + '" class="' + (on ? 'on' : '') + '">' + esc(i.label) + '</' + (link ? 'a' : 'button') + '>';
    }).join('');
    const ind = host.firstChild;
    const place = () => { const on = host.querySelector('.on'); if (!on) return; ind.style.left = on.offsetLeft + 'px'; ind.style.width = on.offsetWidth + 'px'; };
    requestAnimationFrame(() => { place(); requestAnimationFrame(() => host.classList.add('ready')); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    if (window.ResizeObserver) new ResizeObserver(place).observe(host);
    const api = {
      set(id) {
        host.querySelectorAll('[data-id]').forEach(b => { const on = b.dataset.id === id; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
        place();
      }
    };
    host.addEventListener('click', e => {
      const b = e.target.closest('[data-id]'); if (!b || b.tagName === 'A') return;
      api.set(b.dataset.id); if (onChange) onChange(b.dataset.id);
    });
    return api;
  };

  // ---------- drawer ----------
  function makeDrawer(title, bodyHTML, footHTML, tabsHTML) {
    const layer = document.getElementById('layer');
    const ov = document.createElement('div'); ov.className = 'ov';
    const dr = document.createElement('aside');
    dr.className = 'drawer'; dr.setAttribute('role', 'dialog'); dr.setAttribute('aria-modal', 'true'); dr.setAttribute('aria-label', title);
    dr.innerHTML = '<div class="dr-h"><h2>' + esc(title) + '</h2><span class="grow"></span><button type="button" class="btn icon ghost" data-x aria-label="Close">' + icon('x') + '</button></div>' +
      (tabsHTML || '') + bodyHTML + '<div class="dr-f">' + footHTML + '</div>';
    layer.appendChild(ov); layer.appendChild(dr);
    FP.closePop();
    requestAnimationFrame(() => { ov.classList.add('open'); dr.classList.add('open'); });
    const onKey = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    function close() {
      document.removeEventListener('keydown', onKey);
      ov.classList.remove('open'); dr.classList.remove('open');
      setTimeout(() => { ov.remove(); dr.remove(); }, 520);
    }
    ov.addEventListener('click', close);
    dr.querySelector('[data-x]').addEventListener('click', close);
    return { dr, ov, close };
  }
  FP.openPanel = function (title, html) {
    const d = makeDrawer(title, '<div class="dr-b">' + html + '</div>', '<span class="grow"></span><button type="button" class="btn" data-close>' + esc(t('Cancel')) + '</button>');
    d.dr.querySelector('[data-close]').addEventListener('click', d.close);
    return d;
  };
  FP.kv = pairs => '<dl class="kv">' + pairs.map(p => '<dt>' + esc(t(p[0])) + '</dt><dd>' + (p[2] ? p[1] : esc(p[1])) + '</dd>').join('') + '</dl>';

  function fieldHTML(f) {
    const id = 'f_' + f.id, req = f.required ? ' <i class="req">*</i>' : '';
    const opt = o => (typeof o === 'object' ? o : { value: o, label: o });
    let ctl = '';
    switch (f.type) {
      case 'select':
        ctl = '<select class="input select" id="' + id + '"><option value="">' + esc(t(f.placeholder || 'Select…')) + '</option>' +
          f.options.map(o => { o = opt(o); return '<option value="' + esc(o.value) + '"' + (String(f.value) === String(o.value) ? ' selected' : '') + '>' + esc(t(o.label)) + '</option>'; }).join('') + '</select>';
        break;
      case 'radio':
        ctl = '<div class="radios" id="' + id + '">' + f.options.map((o, i) => { o = opt(o); return '<label class="radio"><input type="radio" name="' + id + '" value="' + esc(o.value) + '"' + ((f.value != null ? String(f.value) === String(o.value) : i === 0) ? ' checked' : '') + '><span>' + esc(t(o.label)) + '</span></label>'; }).join('') + '</div>';
        break;
      case 'toggle':
        ctl = '<label class="switch-row"><span>' + esc(t('Disabled')) + '</span><span class="switch"><input type="checkbox" id="' + id + '"' + (f.value ? ' checked' : '') + '><i></i></span><span>' + esc(t('Enabled')) + '</span></label>';
        break;
      case 'textarea':
        ctl = '<textarea class="input" id="' + id + '" rows="4" placeholder="' + esc(t(f.placeholder || '')) + '">' + esc(f.value || '') + '</textarea>';
        break;
      case 'tags':
        ctl = '<div class="tags" id="' + id + '">' + f.options.map(o => '<button type="button" class="tag" aria-pressed="false" data-v="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div>' +
          '<div class="tag-add"><input class="input" placeholder="tag" aria-label="New tag"><button type="button" class="btn sm" data-addtag>' + icon('plus') + esc(t('Add new tag')) + '</button></div>';
        break;
      default:
        ctl = '<input class="input" id="' + id + '" type="' + (f.type || 'text') + '"' + (f.step ? ' step="' + f.step + '"' : '') + (f.min != null ? ' min="' + f.min + '"' : '') +
          ' placeholder="' + esc(t(f.placeholder || '')) + '" value="' + esc(f.value == null ? '' : f.value) + '" autocomplete="off"' + (f.type === 'number' ? ' inputmode="decimal"' : '') + '>';
    }
    return '<div class="field" data-field="' + f.id + '"><label class="lbl" for="' + id + '">' + esc(t(f.label)) + req + '</label>' + ctl + '<div class="err"></div></div>';
  }
  function readField(root, f) {
    const el = root.querySelector('#f_' + f.id);
    if (f.type === 'toggle') return el.checked;
    if (f.type === 'radio') { const c = el.querySelector('input:checked'); return c ? c.value : ''; }
    if (f.type === 'tags') return [...el.querySelectorAll('[aria-pressed="true"]')].map(b => b.dataset.v);
    if (f.type === 'number') return el.value === '' ? '' : Number(el.value);
    return el.value.trim();
  }

  FP.openForm = function (cfg) {
    const steps = cfg.steps || [{ name: 'Main', fields: cfg.fields }];
    const multi = steps.length > 1; let cur = 0;
    const allFields = steps.reduce((a, s) => a.concat(s.fields), []);
    const body = '<form class="dr-b" novalidate>' + steps.map((s, i) => '<div class="step' + (i === 0 ? ' on' : '') + '" data-step="' + i + '">' + s.fields.map(fieldHTML).join('') + '</div>').join('') + '</form>';
    const foot = '<button type="button" class="btn ghost danger-t" data-cancel>' + esc(t('Cancel')) + '</button><span class="grow"></span>' +
      (multi ? '<button type="button" class="btn ghost" data-prev>' + esc(t('Previous')) + '</button>' : '') +
      '<button type="button" class="btn primary" data-next></button>';
    const d = makeDrawer(t(cfg.title), body, foot, multi ? '<div class="dr-tabs"><div data-tabs></div></div>' : '');
    const dr = d.dr, form = dr.querySelector('form'), next = dr.querySelector('[data-next]'), prev = dr.querySelector('[data-prev]');
    let seg = null;
    if (multi) seg = FP.seg(dr.querySelector('[data-tabs]'), steps.map((s, i) => ({ id: String(i), label: t(s.name) })), '0', id => go(+id, true));

    function validate(list) {
      let ok = true;
      list.forEach(f => {
        const wrap = form.querySelector('[data-field="' + f.id + '"]'), err = wrap.querySelector('.err'), v = readField(form, f);
        const bad = f.required && (v === '' || (Array.isArray(v) && !v.length) || (f.type === 'number' && (isNaN(v) || (f.min != null && v < f.min))));
        wrap.classList.toggle('bad', !!bad); err.textContent = bad ? t('Required') : '';
        if (bad) ok = false;
      });
      return ok;
    }
    function go(i, fromTab) {
      if (i > cur && !validate(steps[cur].fields)) { if (seg) seg.set(String(cur)); return; }
      cur = Math.max(0, Math.min(steps.length - 1, i));
      form.querySelectorAll('.step').forEach((s, k) => s.classList.toggle('on', k === cur));
      if (seg) seg.set(String(cur));
      if (prev) prev.style.visibility = cur === 0 ? 'hidden' : 'visible';
      next.textContent = cur < steps.length - 1 ? t('Next') : t(cfg.submit || 'Create');
      const f = form.querySelector('.step.on .input'); if (f && !fromTab) f.focus({ preventScroll: true });
    }
    function submit() {
      if (!validate(allFields)) { const bad = allFields.findIndex(f => form.querySelector('[data-field="' + f.id + '"]').classList.contains('bad')); if (bad >= 0) { const si = steps.findIndex(s => s.fields.includes(allFields[bad])); go(si, true); } return; }
      const values = {}; allFields.forEach(f => { values[f.id] = readField(form, f); });
      if (cfg.onSubmit(values) === false) return;
      d.close(); FP.toast(t(cfg.toast || 'Saved'));
    }
    next.addEventListener('click', () => (cur < steps.length - 1 ? go(cur + 1) : submit()));
    if (prev) prev.addEventListener('click', () => go(cur - 1));
    dr.querySelector('[data-cancel]').addEventListener('click', d.close);
    form.addEventListener('submit', e => e.preventDefault());
    form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') { e.preventDefault(); next.click(); } });
    form.addEventListener('click', e => {
      const tg = e.target.closest('.tag'); if (tg) tg.setAttribute('aria-pressed', tg.getAttribute('aria-pressed') !== 'true');
      const add = e.target.closest('[data-addtag]');
      if (add) {
        const inp = add.parentNode.querySelector('input'), v = inp.value.trim();
        if (v) { const b = document.createElement('button'); b.type = 'button'; b.className = 'tag'; b.dataset.v = v; b.textContent = v; b.setAttribute('aria-pressed', 'true'); add.parentNode.previousElementSibling.appendChild(b); inp.value = ''; }
      }
    });
    form.addEventListener('input', e => { const w = e.target.closest('.field'); if (w) { w.classList.remove('bad'); w.querySelector('.err').textContent = ''; } });
    go(0);
    setTimeout(() => { const f = form.querySelector('.step.on .input'); if (f) f.focus({ preventScroll: true }); }, 350);
    return d;
  };

  // ---------- KPI tile ----------
  FP._nv = {};
  FP.kpi = function (o) {
    const fmt = o.fmt || 'int';
    return '<div class="kpi" data-tone="' + (o.tone || 'ok') + '"><div class="kpi-l">' + esc(t(o.label)) + '</div>' +
      '<div class="kpi-v" data-k="' + o.k + '" data-to="' + (typeof o.value === 'number' ? o.value : '') + '" data-fmt="' + fmt + '">' + esc(typeof o.value === 'number' ? FP.fmt[fmt](o.value) : o.value) + '</div>' +
      (o.sub ? '<div class="kpi-s">' + o.sub + '</div>' : '') + (o.spark ? FP.sparkSvg(o.spark) : '') + '</div>';
  };
  // swap only the tiles whose markup changed, so unchanged tiles keep their hover state and cost nothing
  FP.patchGrid = function (el, html) {
    const tpl = document.createElement('template'); tpl.innerHTML = html;
    const next = [...tpl.content.children], cur = [...el.children];
    if (cur.length !== next.length) { el.replaceChildren(...next); return true; }
    let changed = false;
    next.forEach((n, i) => { if (cur[i].outerHTML !== n.outerHTML) { cur[i].replaceWith(n); changed = true; } });
    return changed;
  };
  FP.animateNumbers = function (root, animate) {
    root.querySelectorAll('[data-to]').forEach(el => {
      const to = parseFloat(el.dataset.to), f = FP.fmt[el.dataset.fmt];
      if (isNaN(to) || !f) return;
      const key = el.dataset.k, from = FP._nv[key] != null ? FP._nv[key] : 0;
      FP._nv[key] = to;
      if (animate === false || from === to || reduce()) { el.textContent = f(to); return; }
      const t0 = performance.now(), dur = 700;
      (function step(now) {
        const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        el.textContent = f(from + (to - from) * e);
        if (p < 1 && el.isConnected) requestAnimationFrame(step);
      })(t0);
    });
  };

  // ---------- live feed (liquid drops) ----------
  FP.liveFeed = function (host, opts) {
    opts = opts || {};
    const limit = opts.limit || 6, getClient = opts.client || (() => 'all');
    host.classList.add('feed');
    const dropIcon = s => s === 'success' ? 'check' : s === 'failed' ? 'x' : s === 'nonpaid' ? 'minus' : 'drop';
    const row = (x, old) => {
      const m = SM[x.status];
      return '<div class="fi' + (old ? '' : ' new') + '" data-id="' + x.id + '"><div class="fi-in"><div class="fi-row">' +
        '<span class="droplet" data-tone="' + m[0] + '" data-s="' + x.status + '">' + icon(dropIcon(x.status)) + '</span>' +
        '<div class="fi-main"><b>' + FP.fmt.inr(x.amount) + '</b><small>' + x.id + ' · ' + esc(x.bank) + ' · ' + esc(x.clientUser) + ' · ' + FP.fmt.usdt(x.usdt) + '</small></div>' +
        FP.chip(x.status) + '<time>' + FP.fmt.time(x.created) + '</time></div></div></div>';
    };
    const match = x => getClient() === 'all' || x.client === getClient();
    host.innerHTML = FP.db.tx.filter(match).slice(0, limit).map(x => row(x, true)).join('');
    const offNew = FP.bus.on('tx:new', x => {
      if (!match(x)) return;
      // FLIP: measure, insert, then slide the existing rows from their old spot with transform only (no animated layout)
      const kids = [...host.children], tops = kids.map(k => k.getBoundingClientRect().top);
      host.insertAdjacentHTML('afterbegin', row(x, false));
      while (host.children.length > limit) host.lastElementChild.remove();
      if (reduce()) return;
      const moved = kids.filter(k => k.isConnected);
      moved.forEach(k => { const dy = tops[kids.indexOf(k)] - k.getBoundingClientRect().top; if (dy) { k.style.transition = 'none'; k.style.transform = 'translateY(' + dy + 'px)'; } });
      void host.offsetHeight;
      moved.forEach(k => { k.style.transition = 'transform .6s cubic-bezier(.22,.8,.3,1)'; k.style.transform = ''; });
      setTimeout(() => moved.forEach(k => { k.style.transition = ''; }), 700);
    });
    const offUp = FP.bus.on('tx:update', x => {
      const el = host.querySelector('[data-id="' + x.id + '"]'); if (!el) return;
      const m = SM[x.status], dp = el.querySelector('.droplet'), ch = el.querySelector('.chip');
      dp.setAttribute('data-tone', m[0]); dp.setAttribute('data-s', x.status); dp.innerHTML = icon(dropIcon(x.status));
      dp.classList.remove('ripple'); void dp.offsetWidth; dp.classList.add('ripple');
      ch.setAttribute('data-tone', m[0]); ch.setAttribute('data-s', x.status); ch.innerHTML = icon(m[2]) + esc(t(m[1]));
    });
    return () => { offNew(); offUp(); };
  };

  // ---------- data table ----------
  FP.table = function (host, cfg) {
    const cols = cfg.columns, nf = n => FP.fmt.int(n);
    const st = { q: '', sort: cfg.sort || null, dir: cfg.dir || 'desc', page: 1, size: cfg.size || 12, hidden: new Set(cfg.hidden || []), status: 'all', f: {}, period: 'any', sel: new Set(), views: [] };
    host.className = 'card tablecard';
    host.innerHTML =
      '<div class="tb"><label class="search"><span class="sr-only">' + esc(t('Search')) + '</span>' + icon('search') + '<input class="input" type="search" placeholder="' + esc(t('Search')) + '" data-q></label>' +
      '<div class="tb-btns"><button class="btn icon" data-act="cols" title="' + esc(t('Columns')) + '" aria-label="' + esc(t('Columns')) + '">' + icon('cols') + '</button>' +
      '<button class="btn icon" data-act="filters" title="' + esc(t('Filters')) + '" aria-label="' + esc(t('Filters')) + '">' + icon('filter') + '</button>' +
      '<button class="btn icon" data-act="views" title="' + esc(t('Saved views')) + '" aria-label="' + esc(t('Saved views')) + '">' + icon('bookmark') + '</button>' +
      '<button class="btn icon" data-act="export" title="' + esc(t('Copy CSV')) + '" aria-label="' + esc(t('Copy CSV')) + '">' + icon('download') + '</button></div>' +
      '<span class="grow"></span>' + (cfg.add ? '<button class="btn primary" data-act="add">' + icon('plus') + esc(t(cfg.add)) + '</button>' : '') + '</div>' +
      '<div class="pills" data-pills></div><div class="bulk" data-bulk hidden></div><div class="tscroll" data-tbl></div><div class="tfoot" data-foot></div>';
    const $ = s => host.querySelector(s), pills = $('[data-pills]'), bulk = $('[data-bulk]'), tbl = $('[data-tbl]'), foot = $('[data-foot]');
    const vis = () => cols.filter(c => !st.hidden.has(c.k));
    const cellText = (c, r) => { const v = c.text ? c.text(r) : c.val ? c.val(r) : r[c.k]; return v == null ? '' : String(v); };

    function filtered(skipStatus) {
      let r = cfg.rows();
      if (st.period !== 'any' && cfg.dateKey) { const b = FP.bounds(st.period); r = r.filter(x => x[cfg.dateKey] >= b[0] && x[cfg.dateKey] < b[1]); }
      (cfg.filters || []).forEach(f => { const v = st.f[f.key]; if (v) r = r.filter(x => String(f.get(x)) === v); });
      if (st.q) { const q = st.q.toLowerCase(); r = r.filter(x => cols.some(c => cellText(c, x).toLowerCase().includes(q))); }
      if (!skipStatus && cfg.status && st.status !== 'all') r = r.filter(x => cfg.status.get(x) === st.status);
      return r;
    }
    function sorted() {
      let r = filtered();
      if (st.sort) {
        const c = cols.find(c => c.k === st.sort), g = c ? (c.val || (x => x[c.k])) : null, m = st.dir === 'asc' ? 1 : -1;
        if (g) r = r.slice().sort((a, b) => { const A = g(a), B = g(b); return (A > B ? 1 : A < B ? -1 : 0) * m; });
      }
      return r;
    }
    function renderPills() {
      if (!cfg.status) { pills.hidden = true; return; }
      const base = filtered(true), counts = {};
      base.forEach(r => { const s = cfg.status.get(r); counts[s] = (counts[s] || 0) + 1; });
      pills.innerHTML = '<button class="sp" data-st="all" aria-pressed="' + (st.status === 'all') + '">' + esc(t('All')) + ' <em>' + nf(base.length) + '</em></button>' +
        cfg.status.order.map(s => '<button class="sp" data-st="' + s + '" data-tone="' + FP.statusTone(s) + '" aria-pressed="' + (st.status === s) + '"><i></i>' + esc(t(FP.statusLabel(s))) + ' <em>' + nf(counts[s] || 0) + '</em></button>').join('');
    }
    function renderTable(flash) {
      const all = sorted(), total = all.length, pages = Math.max(1, Math.ceil(total / st.size));
      if (st.page > pages) st.page = pages;
      const slice = all.slice((st.page - 1) * st.size, st.page * st.size), vc = vis();
      const selAll = slice.length && slice.every(r => st.sel.has(cfg.key(r)));
      const head = '<tr><th class="sel"><span><input type="checkbox" data-all aria-label="Select all"' + (selAll ? ' checked' : '') + '></span></th>' + (cfg.onEdit ? '<th class="act"><span></span></th>' : '') +
        vc.map(c => '<th class="' + (c.num ? 'num' : '') + '"' + (st.sort === c.k ? ' aria-sort="' + (st.dir === 'asc' ? 'ascending' : 'descending') + '"' : '') + '><button type="button" data-sort="' + c.k + '">' + esc(t(c.label)) + icon('chevD', 'arr') + '</button></th>').join('') + '</tr>';
      const body = slice.length ? slice.map(r => {
        const k = String(cfg.key(r));
        return '<tr data-key="' + esc(k) + '" class="' + (cfg.onRow ? 'click ' : '') + (k === flash ? 'row-new' : '') + '"><td class="sel"><input type="checkbox" data-row aria-label="Select row"' + (st.sel.has(k) ? ' checked' : '') + '></td>' +
          (cfg.onEdit ? '<td class="act"><button type="button" class="btn icon sm ghost" data-edit aria-label="Edit">' + icon('edit') + '</button></td>' : '') +
          vc.map(c => '<td data-label="' + esc(t(c.label)) + '" class="' + (c.num ? 'num ' : '') + (c.cls || '') + '">' + (c.render ? c.render(r) : esc(r[c.k] == null ? '—' : r[c.k])) + '</td>').join('') + '</tr>';
      }).join('') : '<tr class="empty"><td colspan="99">' + esc(t('No records to display')) + '</td></tr>';
      tbl.innerHTML = '<table class="dt"><thead>' + head + '</thead><tbody>' + body + '</tbody></table>';
      const from = total ? (st.page - 1) * st.size + 1 : 0, to = Math.min(total, st.page * st.size);
      foot.innerHTML = '<label>' + esc(t('Rows per page')) + ' <select class="input sm" data-size aria-label="' + esc(t('Rows per page')) + '">' + [12, 24, 48].map(n => '<option' + (n === st.size ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label>' +
        '<span>' + from + '–' + to + ' ' + esc(t('of')) + ' ' + nf(total) + '</span><div class="pg"><button class="btn icon sm" data-pg="-1" aria-label="Previous"' + (st.page <= 1 ? ' disabled' : '') + '>' + icon('chevL') + '</button><span>' + st.page + ' / ' + pages + '</span><button class="btn icon sm" data-pg="1" aria-label="Next"' + (st.page >= pages ? ' disabled' : '') + '>' + icon('chevR') + '</button></div>';
      if (st.sel.size) { bulk.hidden = false; bulk.innerHTML = '<span>' + st.sel.size + ' ' + esc(t('selected')) + '</span><span class="grow"></span><button class="btn sm" data-bulk-copy>' + icon('copy') + esc(t('Copy IDs')) + '</button><button class="btn sm ghost" data-bulk-clear>' + esc(t('Clear')) + '</button>'; }
      else bulk.hidden = true;
    }
    function update(flash) { renderPills(); renderTable(flash); }

    function csv() {
      const vc = vis(), q = v => '"' + String(v).replace(/"/g, '""') + '"';
      return [vc.map(c => q(t(c.label))).join(',')].concat(sorted().map(r => vc.map(c => q(cellText(c, r))).join(','))).join('\n');
    }
    function actCols(btn) {
      const p = FP.popover(btn, '<div class="ph">' + esc(t('Columns')) + '</div>' + cols.map(c => '<label class="it"><input type="checkbox" data-col="' + c.k + '"' + (st.hidden.has(c.k) ? '' : ' checked') + '> ' + esc(t(c.label)) + '</label>').join(''));
      if (p) p.addEventListener('change', e => { const k = e.target.dataset.col; if (!k) return; e.target.checked ? st.hidden.delete(k) : st.hidden.add(k); renderTable(); });
    }
    function actFilters(btn) {
      let html = '<div class="ph">' + esc(t('Filters')) + '</div>';
      if (cfg.dateKey) html += '<div class="fld"><label class="lbl">' + esc(t('Period')) + '</label><select class="input sm" style="width:100%" data-period><option value="any">' + esc(t('Any time')) + '</option>' +
        [['today', 'Today'], ['yesterday', 'Yesterday'], ['7d', '7 days'], ['30d', '30 days']].map(o => '<option value="' + o[0] + '"' + (st.period === o[0] ? ' selected' : '') + '>' + esc(t(o[1])) + '</option>').join('') + '</select></div>';
      (cfg.filters || []).forEach(f => {
        const vals = [...new Set(cfg.rows().map(r => String(f.get(r))))].sort();
        html += '<div class="fld"><label class="lbl">' + esc(t(f.label)) + '</label><select class="input sm" style="width:100%" data-f="' + f.key + '"><option value="">' + esc(t('All')) + '</option>' + vals.map(v => '<option' + (st.f[f.key] === v ? ' selected' : '') + '>' + esc(v) + '</option>').join('') + '</select></div>';
      });
      if (!cfg.dateKey && !(cfg.filters || []).length) html += '<div class="ph">' + esc(t('No matches')) + '</div>';
      const p = FP.popover(btn, html);
      if (p) p.addEventListener('change', e => {
        if (e.target.dataset.period != null) st.period = e.target.value;
        if (e.target.dataset.f) st.f[e.target.dataset.f] = e.target.value;
        st.page = 1; update();
      });
    }
    function actViews(btn) {
      const draw = () => '<div class="ph">' + esc(t('Saved views')) + '</div>' + (st.views.length ? st.views.map((v, i) => '<div style="display:flex;align-items:center"><button class="it" data-v="' + i + '" style="flex:1">' + icon('bookmark') + esc(v.name) + '</button><button class="btn icon sm ghost" data-del="' + i + '" aria-label="Delete">' + icon('x') + '</button></div>').join('') : '<div class="ph" style="text-transform:none;letter-spacing:0;font-weight:600">' + esc(t('No saved views yet')) + '</div>') + '<hr><button class="it on" data-save>' + icon('plus') + esc(t('Save current view')) + '</button>';
      const p = FP.popover(btn, draw());
      if (!p) return;
      p.addEventListener('click', e => {
        const s = e.target.closest('[data-save]'), a = e.target.closest('[data-v]'), d = e.target.closest('[data-del]');
        if (s) { st.views.push({ name: t('Saved views').replace(/s$/, '') + ' ' + (st.views.length + 1), q: st.q, status: st.status, f: Object.assign({}, st.f), period: st.period, sort: st.sort, dir: st.dir }); p.innerHTML = draw(); }
        else if (a) { const v = st.views[+a.dataset.v]; st.q = v.q; st.status = v.status; st.f = Object.assign({}, v.f); st.period = v.period; st.sort = v.sort; st.dir = v.dir; st.page = 1; $('[data-q]').value = st.q; update(); FP.closePop(); }
        else if (d) { st.views.splice(+d.dataset.del, 1); p.innerHTML = draw(); }
      });
    }

    host.addEventListener('input', e => { if (e.target.matches('[data-q]')) { st.q = e.target.value; st.page = 1; update(); } });
    host.addEventListener('change', e => {
      const tg = e.target;
      if (tg.matches('[data-size]')) { st.size = +tg.value; st.page = 1; renderTable(); }
      else if (tg.matches('[data-all]')) { const keys = [...tbl.querySelectorAll('tbody tr[data-key]')].map(r => r.dataset.key); keys.forEach(k => tg.checked ? st.sel.add(k) : st.sel.delete(k)); renderTable(); }
      else if (tg.matches('[data-row]')) { const k = tg.closest('tr').dataset.key; tg.checked ? st.sel.add(k) : st.sel.delete(k); renderTable(); }
    });
    host.addEventListener('click', e => {
      const q = s => e.target.closest(s);
      let el;
      if ((el = q('[data-sort]'))) { const k = el.dataset.sort; if (st.sort === k) st.dir = st.dir === 'asc' ? 'desc' : 'asc'; else { st.sort = k; st.dir = 'desc'; } renderTable(); }
      else if ((el = q('[data-st]'))) { st.status = el.dataset.st; st.page = 1; update(); }
      else if ((el = q('[data-pg]'))) { st.page += +el.dataset.pg; renderTable(); }
      else if (q('[data-bulk-clear]')) { st.sel.clear(); renderTable(); }
      else if (q('[data-bulk-copy]')) FP.copy([...st.sel].join('\n'));
      else if ((el = q('[data-act]'))) {
        const a = el.dataset.act;
        if (a === 'cols') actCols(el); else if (a === 'filters') actFilters(el); else if (a === 'views') actViews(el);
        else if (a === 'export') FP.copy(csv()); else if (a === 'add' && cfg.onAdd) cfg.onAdd();
      }
      else if ((el = q('[data-edit]'))) { const r = cfg.rows().find(x => String(cfg.key(x)) === el.closest('tr').dataset.key); if (r && cfg.onEdit) cfg.onEdit(r); }
      else if (cfg.onRow && !q('input,button,a,select')) { const tr = q('tbody tr[data-key]'); if (tr) { const r = cfg.rows().find(x => String(cfg.key(x)) === tr.dataset.key); if (r) cfg.onRow(r); } }
    });
    update();
    return { refresh: update, st, host };
  };
})();
