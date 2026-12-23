/* App shell: sidebar, top bar, router, command palette, theme + language, live toggle. */
(function () {
  const FP = window.FP, t = s => FP.t(s), esc = FP.esc, icon = FP.icon;
  const mq = window.matchMedia('(max-width: 1100px)');
  const open = new Set();
  let railPref = null; // null = follow screen size
  try { const r = localStorage.getItem('fp-rail'); if (r !== null) railPref = r === '1'; } catch (e) {}

  const route = () => { const h = (location.hash || '').replace(/^#/, ''); return FP.pages[h] ? h : 'dashboard'; };
  const effTheme = () => document.documentElement.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const $ = s => document.querySelector(s);
  const flat = () => FP.NAV.reduce((a, g) => a.concat(g.route ? [{ id: g.route, label: g.label, group: '' }] : g.children.map(c => ({ id: c[0], label: c[1], group: g.label }))), []);

  function navHTML() {
    return FP.NAV.map(g => {
      if (g.route) return '<a class="nav-i" href="#' + g.route + '" data-r="' + g.route + '" title="' + esc(t(g.label)) + '">' + icon(g.icon) + '<span class="nav-l">' + esc(t(g.label)) + '</span></a>';
      return '<div class="nav-g" data-g="' + g.id + '"><button type="button" class="nav-i" data-toggle="' + g.id + '" title="' + esc(t(g.label)) + '" aria-expanded="false">' + icon(g.icon) + '<span class="nav-l">' + esc(t(g.label)) + '</span>' + icon('chevD', 'chev') + '</button>' +
        '<div class="sub"><div class="sub-in">' + g.children.map(c => '<a href="#' + c[0] + '" data-r="' + c[0] + '">' + esc(t(c[1])) + '</a>').join('') + '</div></div></div>';
    }).join('');
  }
  function markNav(id) {
    document.querySelectorAll('#nav [data-r]').forEach(a => a.classList.toggle('active', a.dataset.r === id));
    document.querySelectorAll('#nav .nav-g').forEach(g => {
      const has = !!g.querySelector('[data-r="' + id + '"]');
      g.classList.toggle('has-active', has);
      if (has) open.add(g.dataset.g);
      const isOpen = open.has(g.dataset.g);
      g.classList.toggle('open', isOpen); g.querySelector('[data-toggle]').setAttribute('aria-expanded', isOpen);
    });
  }
  function applyRail() {
    const shell = $('#shell'); if (!shell) return;
    shell.classList.toggle('rail', railPref === null ? mq.matches : railPref);
  }

  function buildShell() {
    $('#app').innerHTML =
      '<div class="app" id="shell"><aside class="sidebar" aria-label="Navigation"><a class="brand" href="#dashboard" aria-label="FortunePay">' + FP.logo + '<span class="brand-t"><b>Fortune<i>Pay</i></b><small>Trader Panel</small></span></a>' +
      '<nav class="nav" id="nav">' + navHTML() + '</nav><div class="side-foot"><i class="dot"></i><span>Sample data</span></div></aside><div class="scrim" id="scrim"></div>' +
      '<div class="main"><header class="topbar">' +
      '<button type="button" class="btn icon only-m" id="menu" aria-label="Menu">' + icon('menu') + '</button>' +
      '<button type="button" class="btn icon only-d" id="railbtn" aria-label="Collapse menu">' + icon('panel') + '</button>' +
      '<button type="button" class="search-trigger" id="palopen" aria-label="' + esc(t('Search or jump to…')) + '">' + icon('search') + '<span>' + esc(t('Search or jump to…')) + '</span><kbd>Ctrl K</kbd></button>' +
      '<div class="tb-r"><button type="button" class="pill live' + (FP.live.on ? '' : ' paused') + '" id="live" aria-pressed="' + FP.live.on + '"><i class="live-dot"></i><span class="tx">' + esc(t(FP.live.on ? 'Live' : 'Paused')) + '</span></button>' +
      '<span class="pill rate" id="rate">USDT <b id="rateval">' + FP.fmt.rate(FP.db.rate.market) + '</b></span>' +
      '<button type="button" class="btn icon" id="theme" aria-label="' + esc(t('Theme')) + '">' + icon(effTheme() === 'dark' ? 'sun' : 'moon') + '</button>' +
      '<button type="button" class="avatar" id="avatar" aria-label="Account">A</button></div></header>' +
      '<main class="page" id="page"></main><footer class="foot"><span>© 2026 FortunePay. All rights reserved.</span><span>Sample data for demonstration</span></footer></div></div>';
    applyRail();

    $('#nav').addEventListener('click', e => {
      const b = e.target.closest('[data-toggle]'); if (!b) return;
      const g = b.parentNode, railed = $('#shell').classList.contains('rail') && !matchMedia('(max-width:760px)').matches;
      if (railed) { location.hash = FP.navGroup(g.dataset.g).children[0][0]; return; }
      const id = g.dataset.g; open.has(id) ? open.delete(id) : open.add(id);
      g.classList.toggle('open', open.has(id)); b.setAttribute('aria-expanded', open.has(id));
    });
    $('#nav').addEventListener('click', e => { if (e.target.closest('a')) $('#shell').classList.remove('nav-open'); });
    $('#menu').addEventListener('click', () => $('#shell').classList.toggle('nav-open'));
    $('#scrim').addEventListener('click', () => $('#shell').classList.remove('nav-open'));
    $('#railbtn').addEventListener('click', () => {
      const now = $('#shell').classList.contains('rail'); railPref = !now;
      try { localStorage.setItem('fp-rail', railPref ? '1' : '0'); } catch (e) {}
      applyRail();
    });
    $('#palopen').addEventListener('click', openPalette);
    $('#live').addEventListener('click', e => {
      FP.live.on = !FP.live.on; const b = e.currentTarget;
      b.classList.toggle('paused', !FP.live.on); b.setAttribute('aria-pressed', FP.live.on); b.querySelector('.tx').textContent = t(FP.live.on ? 'Live' : 'Paused');
    });
    $('#theme').addEventListener('click', () => {
      const next = effTheme() === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('fp-theme', next); } catch (e) {}
      $('#theme').innerHTML = icon(next === 'dark' ? 'sun' : 'moon');
    });
    $('#avatar').addEventListener('click', e => {
      const p = FP.popover(e.currentTarget,
        '<div class="ph">Admin · FortunePay</div>' +
        '<button class="it' + (FP.lang === 'ru' ? ' on' : '') + '" data-lang="ru"><span class="lang-flag">RU</span>Русский</button>' +
        '<button class="it' + (FP.lang === 'en' ? ' on' : '') + '" data-lang="en"><span class="lang-flag">EN</span>English</button><hr>' +
        '<button class="it" data-out>' + icon('logout') + esc(t('Sign out')) + '</button>');
      if (!p) return;
      p.addEventListener('click', ev => {
        const l = ev.target.closest('[data-lang]'), o = ev.target.closest('[data-out]');
        if (l) { FP.closePop(); FP.setLang(l.dataset.lang); buildShell(); render(); }
        else if (o) { FP.closePop(); FP.toast(t('Signed out (demo only)')); }
      });
    });
  }

  // ---------- command palette ----------
  function openPalette() {
    FP.closePop();
    const layer = $('#layer'), ov = document.createElement('div'), box = document.createElement('div');
    ov.className = 'ov'; box.className = 'pal'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', t('Search or jump to…'));
    const items = flat().map(r => ({ label: t(r.label), sub: r.group ? t(r.group) : '', run: () => { location.hash = r.id; } }))
      .concat([{ label: t('Theme'), sub: '', run: () => $('#theme').click() }, { label: t('Language') + ': ' + (FP.lang === 'en' ? 'Русский' : 'English'), sub: '', run: () => { FP.setLang(FP.lang === 'en' ? 'ru' : 'en'); buildShell(); render(); } }]);
    box.innerHTML = '<input type="text" placeholder="' + esc(t('Search or jump to…')) + '" aria-label="' + esc(t('Search')) + '" autocomplete="off"><ul></ul>';
    layer.appendChild(ov); layer.appendChild(box);
    requestAnimationFrame(() => ov.classList.add('open'));
    const input = box.querySelector('input'), ul = box.querySelector('ul'); let sel = 0, list = items;
    const draw = () => {
      ul.innerHTML = list.length ? list.map((it, i) => '<li><button type="button" data-i="' + i + '" class="' + (i === sel ? 'on' : '') + '">' + esc(it.label) + '<small>' + esc(it.sub) + '</small></button></li>').join('') : '<li class="empty-note">' + esc(t('No matches')) + '</li>';
    };
    const close = () => { ov.remove(); box.remove(); document.removeEventListener('keydown', onKey, true); };
    const go = i => { const it = list[i]; if (it) { close(); it.run(); } };
    const onKey = e => {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(list.length - 1, sel + 1); draw(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); draw(); }
      else if (e.key === 'Enter') { e.preventDefault(); go(sel); }
    };
    document.addEventListener('keydown', onKey, true);
    input.addEventListener('input', () => { const q = input.value.toLowerCase(); list = items.filter(i => (i.label + ' ' + i.sub).toLowerCase().includes(q)); sel = 0; draw(); });
    ul.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) go(+b.dataset.i); });
    ov.addEventListener('click', close);
    draw(); input.focus();
  }
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); } });

  // ---------- router ----------
  function render() {
    FP.runCleanups(); FP.closePop();
    const id = route(); markNav(id);
    const page = $('#page'), root = document.createElement('div');
    root.className = 'pv'; page.replaceChildren(root);
    try { FP.pages[id](root); } catch (err) { console.error(err); root.innerHTML = '<div class="card card-p">Something went wrong while drawing this page.</div>'; }
    window.scrollTo(0, 0);
    $('#shell').classList.remove('nav-open');
  }
  window.addEventListener('hashchange', render);
  mq.addEventListener('change', () => { railPref = null; try { localStorage.removeItem('fp-rail'); } catch (e) {} applyRail(); });
  FP.bus.on('rate', v => { const el = document.getElementById('rateval'); if (el) el.textContent = FP.fmt.rate(v); });

  buildShell();
  render();
})();
