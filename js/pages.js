/* Pages, part 1: nav model, shared helpers, dashboard, transactions, banks, accounts. */
window.FP = window.FP || {};
(function () {
  const t = s => FP.t(s), esc = FP.esc, icon = FP.icon, fmt = FP.fmt, db = FP.db;
  const P = FP.pages = {};

  FP.NAV = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', route: 'dashboard' },
    { id: 'pm', label: 'Payment Methods', icon: 'card', children: [['banks', 'Banks'], ['accounts', 'Accounts']] },
    { id: 'tx', label: 'Transactions', icon: 'swap', children: [['transactions', 'Transactions'], ['tx-postbacks', 'Postbacks']] },
    { id: 'wd', label: 'Withdrawals', icon: 'arrowUp', children: [['withdrawals', 'Withdrawals'], ['wd-postbacks', 'Postbacks']] },
    { id: 'st', label: 'Settlements', icon: 'landmark', route: 'settlements' },
    { id: 'tr', label: 'Traders', icon: 'users', children: [['traders', 'Traders'], ['invoices', 'Trader invoices']] },
    { id: 'ad', label: 'Administration', icon: 'shield', children: [['referrals', 'Referrals'], ['buy-rate', 'Buy rate'], ['users', 'Users'], ['clients', 'Clients']] },
    { id: 'dc', label: 'Docs', icon: 'book', children: [['docs-api', 'API documentation'], ['docs-swagger', 'Swagger'], ['docs-widget', 'Payment widget']] }
  ];
  FP.navGroup = id => FP.NAV.find(g => g.id === id);

  let savedRange = 'today';
  try { savedRange = localStorage.getItem('fp-range') || 'today'; } catch (e) {}
  FP.state = { range: savedRange, client: 'all', auto: 10 };

  // ---------- shared helpers ----------
  FP.head = function (title, o) {
    o = o || {};
    return '<div class="head"><div><h1>' + esc(t(title)) + '</h1>' + (o.sub ? '<div class="sub-t">' + o.sub + '</div>' : '') + '</div>' +
      (o.tabs ? '<div data-tabs></div>' : '') + '<div class="tools">' + (o.tools || '') + '</div></div>';
  };
  FP.mountTabs = function (root, group, active) {
    const g = FP.navGroup(group);
    FP.seg(root.querySelector('[data-tabs]'), g.children.map(c => ({ id: c[0], label: t(c[1]), href: '#' + c[0] })), active);
  };
  FP.listPage = function (root, title, group, active, cfg) {
    root.innerHTML = FP.head(title, { tabs: !!group }) + '<section data-t></section>';
    if (group) FP.mountTabs(root, group, active);
    return FP.table(root.querySelector('[data-t]'), cfg);
  };
  FP.opts = {
    clients: () => db.clients.map(c => c.name),
    traders: () => db.traders.map(x => x.handle),
    banks: () => db.banks.map(b => b.name)
  };
  FP.initials = s => String(s).slice(0, 2).toUpperCase();
  const mono = s => '<span class="mono-id">' + esc(s) + '</span>';
  FP.mono = mono;
  FP.col = (k, label, o) => Object.assign({ k, label }, o || {});

  // ---------- dashboard ----------
  P.dashboard = function (root) {
    const S = FP.state;
    root.innerHTML =
      '<div class="head"><div><h1>' + esc(t('Overview')) + '</h1><div class="sub-t" data-upd></div></div>' +
      '<div class="tools"><div data-range></div>' +
      '<select class="input sm" data-client aria-label="' + esc(t('Client')) + '"><option value="all">' + esc(t('All clients')) + '</option>' + FP.opts.clients().map(c => '<option>' + esc(c) + '</option>').join('') + '</select>' +
      '<label class="pill" style="padding-right:6px"><span data-spin>' + icon('refresh') + '</span>' + esc(t('Auto refresh')) +
      '<select class="input sm" data-auto aria-label="' + esc(t('Auto refresh')) + '">' + [[0, t('Off')], [10, '10 s'], [30, '30 s'], [60, '60 s']].map(o => '<option value="' + o[0] + '"' + (o[0] === S.auto ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></label></div></div>' +

      '<div class="split s-4-8">' +
      '<div class="liquid big static" data-k="ok" style="--lvl:0%" data-gauge><span class="fill"><svg class="crest" viewBox="0 0 200 18" preserveAspectRatio="none" aria-hidden="true"><path d="M0 9C25 0 75 0 100 9S175 18 200 9V18H0Z"/></svg><svg class="crest b" viewBox="0 0 200 18" preserveAspectRatio="none" aria-hidden="true"><path d="M0 9C25 0 75 0 100 9S175 18 200 9V18H0Z"/></svg></span><span class="bubbles"><i></i><i></i><i></i><i></i></span>' +
      '<div class="t-l">' + icon('drop') + esc(t('Success rate')) + '</div><div><div class="t-v" data-k="gauge" data-to="0" data-fmt="pct">0.0%</div><div class="t-s" data-gsub></div></div></div>' +
      '<section class="card card-p"><div class="card-h"><h2>' + esc(t('Payin trend')) + '</h2><small>' + esc(t('Trends & analytics')) + '</small></div><div data-trend></div></section></div>' +

      '<div class="sec-t">' + esc(t('Pay-in overview')) + '</div><div class="kpis" data-kp></div>' +

      '<div class="split s-7-5"><section class="card card-p"><div class="card-h"><h2>' + esc(t('Live transactions')) + '</h2><span class="chip" data-tone="ok"><span class="live-dot" style="width:7px;height:7px"></span>' + esc(t('Live')) + '</span><span class="grow"></span><a class="btn sm ghost" href="#transactions">' + esc(t('Transactions')) + icon('chevR') + '</a></div><div data-feed></div></section>' +
      '<section class="card card-p"><div class="card-h"><h2>' + esc(t('Status breakdown')) + '</h2></div><div data-brk></div></section></div>' +

      '<div class="sec-t">' + esc(t('Withdrawal overview')) + '</div><div class="kpis" data-kw></div>' +
      '<div class="sec-t">' + esc(t('Settlement overview')) + '</div><div class="kpis" data-ks></div>' +
      '<div class="sec-t">' + esc(t('Financial summary')) + '</div><div class="kpis" data-kf></div>' +

      '<div class="split s-7-5"><section class="card card-p"><div class="card-h"><h2>' + esc(t('Volume (USDT)')) + '</h2></div><div data-vol></div></section>' +
      '<section class="card card-p"><div class="card-h"><h2>' + esc(t('Hourly activity')) + '</h2><small>' + esc(t('Pay-ins per hour')) + '</small></div><div data-hours></div></section></div>';

    const $ = s => root.querySelector(s);
    const rangeApi = FP.seg($('[data-range]'), [['today', 'Today'], ['yesterday', 'Yesterday'], ['7d', '7 days'], ['30d', '30 days']].map(r => ({ id: r[0], label: t(r[1]) })), S.range, id => {
      S.range = id; try { localStorage.setItem('fp-range', id); } catch (e) {} paint();
    });
    $('[data-client]').value = S.client;
    $('[data-client]').addEventListener('change', e => { S.client = e.target.value; paint(); mountFeed(); });

    let timer = null;
    const setAuto = () => { clearInterval(timer); if (S.auto) timer = setInterval(() => paint(true), S.auto * 1000); };
    $('[data-auto]').addEventListener('change', e => { S.auto = +e.target.value; setAuto(); });
    FP.onLeave(() => clearInterval(timer));

    let offFeed = null;
    const mountFeed = () => { if (offFeed) offFeed(); offFeed = FP.liveFeed($('[data-feed]'), { limit: 7, client: () => S.client }); };
    FP.onLeave(() => offFeed && offFeed());

    const k = (key, label, value, fmtName, tone, extra) => FP.kpi(Object.assign({ k: key, label, value, fmt: fmtName, tone }, extra || {}));
    function paint(isAuto) {
      const st = FP.stats(S.range, S.client), ser = FP.series(S.range, S.client), sc = FP.statusCounts(S.range, S.client), p = st.p, w = st.w, s = st.s, f = st.f;
      const g = $('[data-gauge]');
      g.querySelector('.t-v').dataset.to = p.rate;
      $('[data-gsub]').textContent = fmt.int(p.activated) + ' / ' + fmt.int(p.total) + ' ' + t('Total pay-ins').toLowerCase();
      requestAnimationFrame(() => g.style.setProperty('--lvl', Math.max(6, p.rate) + '%'));
      FP.animateNumbers(g, !isAuto);

      const html = {};
      html.kp = [
        k('p.activated', 'Activated pay-ins', p.activated, 'int', 'ok', { spark: ser.success }),
        k('p.total', 'Total pay-ins', p.total, 'int', 'info', { spark: ser.total }),
        k('p.rate', 'Success rate', p.rate, 'pct', 'ok'),
        k('p.amount', 'Amount (INR)', p.amount, 'inr', 'ok', { spark: ser.usdt }),
        k('p.usdt', 'Amount (USDT)', p.usdt, 'usdt', 'info', { spark: ser.usdt }),
        k('p.commission', 'Commission', p.commission, 'usdt', 'ok'),
        k('p.avgComm', 'Avg commission %', p.avgComm, 'pct', 'info'),
        k('p.fees', 'Client fee', p.fees, 'inr', 'warn'),
        k('p.net', 'Net amount', p.net, 'inr', 'ok'),
        k('p.avg', 'Avg amount', p.avg, 'inr', 'info'),
        k('p.pending', 'Pending', p.pending, 'int', 'warn'),
        k('p.nonAct', 'Non-activated', p.nonActivated, 'int', 'warn'),
        k('p.fake', 'Fake', p.fake, 'int', 'bad'),
        k('p.nonPaid', 'Non-paid', p.nonPaid, 'int', 'mute')
      ].join('');
      html.kw = [
        k('w.total', 'Total withdrawals', w.total, 'int', 'info'), k('w.success', 'Successful', w.success, 'int', 'ok'),
        k('w.pending', 'Pending', w.pending, 'int', 'warn'), k('w.inprog', 'In progress', w.inprogress, 'int', 'info'),
        k('w.failed', 'Failed', w.failed, 'int', 'bad'), k('w.amount', 'Total amount', w.amount, 'inr', 'info'),
        k('w.sAmount', 'Success amount', w.successAmount, 'inr', 'ok'), k('w.usdt', 'Total USDT', w.usdt, 'usdt', 'info'),
        k('w.comm', 'Commission', w.commission, 'usdt', 'ok')
      ].join('');
      html.ks = [
        k('s.pending', 'Pending settlements', s.pending, 'int', 'warn'), k('s.done', 'Completed', s.completed, 'int', 'ok'),
        k('s.failed', 'Failed', s.failed, 'int', 'bad'), k('s.req', 'Requested amount', s.requested, 'inr', 'info'), k('s.settled', 'Settled amount', s.settled, 'usdt', 'ok')
      ].join('');
      html.kf = [
        k('f.platform', 'Platform commission', f.platform, 'usdt', 'ok'), k('f.fees', 'Total client fees', f.fees, 'inr', 'warn'),
        k('f.net', 'Net payable', f.net, 'inr', 'ok'), k('f.avg', 'Avg tx size', f.avg, 'inr', 'info'),
        k('f.market', 'USDT rate', f.market, 'rate', 'info'), k('f.buy', 'USDT buy rate', f.buy, 'rate', 'ok'),
        k('f.traders', 'Active traders', f.traders, 'int', 'ok')
      ].join('');
      Object.keys(html).forEach(key => { const el = $('[data-' + key + ']'); FP.patchGrid(el, html[key]); FP.animateNumbers(el, !isAuto); });

      const brk = FP.stackHTML('Transaction status', sc.tx) + FP.stackHTML('Withdrawal status', sc.wd);
      if (brk !== paint.brk) { paint.brk = brk; $('[data-brk]').innerHTML = brk; }
      // redraw a chart only when its data changed, and never under the pointer
      const sigs = paint.sigs || (paint.sigs = {}), sig = function () { return S.range + S.client + JSON.stringify([].slice.call(arguments)); };
      const need = (name, el, s) => { if (isAuto && el.matches(':hover')) return false; if (sigs[name] === s) return false; sigs[name] = s; return true; };
      if (need('trend', $('[data-trend]'), sig(ser.total, ser.success))) FP.lineChart($('[data-trend]'), { labels: ser.labels, label: t('Payin trend'), series: [{ name: t('Total'), color: 'var(--chart-2)', values: ser.total, area: .35 }, { name: t('Success'), color: 'var(--chart-1)', values: ser.success, area: .3 }], height: 250 });
      if (need('vol', $('[data-vol]'), sig(ser.usdt))) FP.barChart($('[data-vol]'), { labels: ser.labels, values: ser.usdt.map(v => Math.round(v * 100) / 100), name: 'USDT', fmt: fmt.usdt, height: 230, label: t('Volume (USDT)') });
      if (need('hours', $('[data-hours]'), sig(ser.hours, new Date().getHours()))) FP.barChart($('[data-hours]'), { labels: ser.hours.map((_, i) => String(i).padStart(2, '0')), values: ser.hours, name: t('Total pay-ins'), height: 230, hi: S.range === 'today' ? new Date().getHours() : null, label: t('Hourly activity') });
      $('[data-upd]').textContent = 'FortunePay · ' + t('Updated') + ' ' + fmt.time(Date.now());
      if (isAuto) { const sp = $('[data-spin]'); sp.style.transition = 'transform .8s'; sp.style.transform = 'rotate(' + (sp._r = (sp._r || 0) + 360) + 'deg)'; }
    }
    paint(); mountFeed(); setAuto();
  };

  // ---------- transactions ----------
  function txDetails(r) {
    FP.openPanel(r.id, FP.kv([
      ['Status', FP.chip(r.status), true], ['Amount', fmt.inr(r.amount)], ['USDT amount', fmt.usdt(r.usdt)], ['USDT rate', fmt.rate(r.rate)],
      ['Commission', fmt.usdt(r.commission) + ' (' + r.commissionPct + '%)'], ['Bank/PS', r.bank], ['Wallet/Account', r.wallet], ['Parsing', r.parsing],
      ['Client user', r.clientUser], ['Client', r.client], ['Trader', r.trader], ['Created', fmt.dt(r.created)], ['Activated', fmt.dt(r.activated)]
    ]));
  }
  P.transactions = function (root) {
    root.innerHTML = FP.head('Transactions', { tabs: true }) +
      '<div class="split s-7-5"><section class="card card-p col-card"><div class="card-h"><h2>' + esc(t('Live flow')) + '</h2><small>' + esc(t('Today')) + '</small></div><div class="tanks" data-tanks></div></section>' +
      '<section class="card card-p"><div class="card-h"><h2>' + esc(t('Live transactions')) + '</h2><span class="chip" data-tone="ok"><span class="live-dot" style="width:7px;height:7px"></span>' + esc(t('Live')) + '</span></div><div data-feed></div></section></div>' +
      '<section data-t></section>';
    FP.mountTabs(root, 'tx', 'transactions');
    const tbl = FP.table(root.querySelector('[data-t]'), {
      rows: () => db.tx, key: r => r.id, sort: 'created', dir: 'desc', add: 'Add transaction', dateKey: 'created', hidden: ['type', 'parsing', 'rate'],
      status: { get: r => r.status, order: ['success', 'pending', 'failed', 'nonpaid'] },
      filters: [{ key: 'bank', label: 'Bank/PS', get: r => r.bank }, { key: 'client', label: 'Client', get: r => r.client }, { key: 'trader', label: 'Trader', get: r => r.trader }],
      onRow: txDetails,
      columns: [
        FP.col('status', 'Status', { render: r => FP.chip(r.status) }),
        FP.col('id', 'Transaction ID', { render: r => mono(r.id) }),
        FP.col('wallet', 'Wallet/Account', { render: r => mono(r.wallet) }),
        FP.col('parsing', 'Parsing'),
        FP.col('bank', 'Bank/PS'),
        FP.col('created', 'Created', { render: r => fmt.dt(r.created), text: r => fmt.dt(r.created) }),
        FP.col('activated', 'Activated', { render: r => fmt.dt(r.activated), text: r => fmt.dt(r.activated), val: r => r.activated || 0 }),
        FP.col('amount', 'Amount', { num: true, render: r => fmt.inr(r.amount) }),
        FP.col('usdt', 'USDT amount', { num: true, render: r => fmt.usdt(r.usdt), text: r => r.usdt.toFixed(2) }),
        FP.col('type', 'Type'),
        FP.col('clientUser', 'Client user'),
        FP.col('trader', 'Trader'),
        FP.col('commission', 'Commission', { num: true, render: r => fmt.usdt(r.commission), text: r => r.commission.toFixed(2) }),
        FP.col('rate', 'USDT rate', { num: true, render: r => fmt.rate(r.rate) }),
        FP.col('client', 'Client')
      ],
      onAdd: () => FP.openForm({
        title: 'Add transaction', toast: 'Created',
        fields: [
          { id: 'client', type: 'select', label: 'Client', required: true, options: FP.opts.clients(), value: 'fortunepay' },
          { id: 'bank', type: 'select', label: 'Bank/PS', required: true, options: FP.opts.banks() },
          { id: 'amount', type: 'number', label: 'Amount', required: true, min: 1, placeholder: '5000' },
          { id: 'user', type: 'text', label: 'Client user', placeholder: 'user_1234' },
          { id: 'trader', type: 'select', label: 'Trader', options: FP.opts.traders() },
          { id: 'status', type: 'radio', label: 'Status', options: [{ value: 'pending', label: 'Pending' }, { value: 'success', label: 'Success' }] }
        ],
        onSubmit: v => {
          const tr = db.traders.find(x => x.handle === v.trader) || db.traders[0], acc = db.accounts.find(a => a.bank === v.bank) || db.accounts[0], rt = db.rate.market;
          const x = {
            id: FP.nextId.tx(), status: v.status, wallet: acc.pay, parsing: 'manual', bank: v.bank, created: Date.now(), activated: v.status === 'success' ? Date.now() : null,
            amount: v.amount, rate: rt, usdt: v.amount / rt, type: 'Payin', clientUser: v.user || 'user_' + FP.rand.ri(1000, 9999), trader: tr.handle, traderId: tr.id,
            commission: v.status === 'success' ? v.amount / rt * tr.commission / 100 : 0, commissionPct: tr.commission, client: v.client, fake: false
          };
          db.tx.unshift(x); FP.bus.emit('tx:new', x);
        }
      })
    });

    // liquid tanks: fill level follows today's share of pay-ins
    const tanksEl = root.querySelector('[data-tanks]');
    const defs = [['ok', 'success', 'check', 'Success'], ['warn', 'pending', 'clock', 'Pending'], ['bad', 'failed', 'xcircle', 'Failed']];
    tanksEl.innerHTML = defs.map(d => '<button type="button" class="liquid" data-k="' + d[0] + '" data-f="' + d[1] + '" style="--lvl:0%;--h:170px" aria-pressed="false"><span class="fill"><svg class="crest" viewBox="0 0 200 18" preserveAspectRatio="none" aria-hidden="true"><path d="M0 9C25 0 75 0 100 9S175 18 200 9V18H0Z"/></svg><svg class="crest b" viewBox="0 0 200 18" preserveAspectRatio="none" aria-hidden="true"><path d="M0 9C25 0 75 0 100 9S175 18 200 9V18H0Z"/></svg></span><span class="bubbles"><i></i><i></i><i></i><i></i></span><span class="t-l">' + icon(d[2]) + esc(t(d[3])) + '</span><span class="t-v" data-n>0</span><span class="t-s" data-s></span></button>').join('');
    const tanks = [...tanksEl.children];
    function paintTanks() {
      const T = FP.inRange(db.tx, 'today', 'all'), n = T.length || 1;
      tanks.forEach(el => {
        const c = T.filter(x => x.status === el.dataset.f).length, pc = c / n * 100;
        el.style.setProperty('--lvl', Math.max(7, pc) + '%');
        el.querySelector('[data-n]').textContent = fmt.int(c);
        el.querySelector('[data-s]').textContent = pc.toFixed(1) + '% · ' + t('Today').toLowerCase();
        el.setAttribute('aria-pressed', tbl.st.status === el.dataset.f);
      });
    }
    tanksEl.addEventListener('click', e => {
      const el = e.target.closest('.liquid'); if (!el) return;
      tbl.st.status = tbl.st.status === el.dataset.f ? 'all' : el.dataset.f; tbl.st.page = 1; tbl.refresh(); paintTanks();
    });
    root.querySelector('[data-t]').addEventListener('click', () => setTimeout(paintTanks, 0));
    requestAnimationFrame(() => requestAnimationFrame(paintTanks));

    const offFeed = FP.liveFeed(root.querySelector('[data-feed]'), { limit: 5 });
    // live events can arrive in bursts; fold them into one table + tank update
    let timer = null, flash = null;
    const queue = key => {
      if (key) flash = key;
      if (timer) return;
      timer = setTimeout(() => { timer = null; const k = flash; flash = null; if (!document.hidden) { tbl.refresh(k); paintTanks(); } }, 350);
    };
    const offNew = FP.bus.on('tx:new', x => queue(x.id));
    const offUp = FP.bus.on('tx:update', () => queue());
    FP.onLeave(() => { offFeed(); offNew(); offUp(); clearTimeout(timer); });
  };

  P['tx-postbacks'] = function (root) {
    FP.listPage(root, 'Postbacks', 'tx', 'tx-postbacks', {
      rows: () => db.txPostbacks, key: r => r.id, sort: 'created', dir: 'desc', dateKey: 'created',
      status: { get: r => r.status, order: ['sent', 'failed'] },
      columns: [
        FP.col('status', 'Status', { render: r => FP.chip(r.status) }), FP.col('id', 'ID', { render: r => mono(r.id) }), FP.col('type', 'Type'),
        FP.col('created', 'Created', { render: r => fmt.dt(r.created), text: r => fmt.dt(r.created) }), FP.col('sent', 'Sent', { render: r => fmt.dt(r.sent), text: r => fmt.dt(r.sent) }),
        FP.col('fake', 'Fake', { render: r => r.fake ? FP.chip('failed').replace('Failed', 'Fake') : '—', text: r => r.fake ? 'fake' : '' }),
        FP.col('txId', 'Transaction', { render: r => mono(r.txId) }), FP.col('clientUser', 'Client user'),
        FP.col('request', 'Request', { render: r => mono(r.request) }), FP.col('response', 'Response'), FP.col('description', 'Description')
      ]
    });
  };

  // ---------- banks ----------
  P.banks = function (root) {
    const open = row => FP.openForm({
      title: row ? 'Edit bank' : 'Add bank', submit: row ? 'Save' : 'Create', toast: row ? 'Saved' : 'Created',
      fields: [
        { id: 'name', type: 'text', label: 'Name', required: true, value: row && row.name, placeholder: 'IMPS' },
        { id: 'cur', type: 'select', label: 'Currencies', required: true, options: ['INR', 'USDT', 'INR, USDT'], value: row && row.cur },
        { id: 'auth', type: 'select', label: 'Authorization type', required: true, options: ['none', 'SMS parsing', 'API key'], value: row && row.auth },
        { id: 'min', type: 'number', label: 'Min deposit', min: 0, value: row && row.min, placeholder: '500' },
        { id: 'max', type: 'number', label: 'Max deposit', min: 0, value: row && row.max, placeholder: '200000' },
        { id: 'on', type: 'toggle', label: 'Status', value: row ? row.status === 'active' : true }
      ],
      onSubmit: v => {
        const o = { name: v.name, cur: v.cur, auth: v.auth, min: v.min || 0, max: v.max || 0, status: v.on ? 'active' : 'paused' };
        if (row) Object.assign(db.banks.find(b => b.id === row.id), o);
        else db.banks.push(Object.assign({ id: Date.now(), color: '#aee3c6' }, o));
        tbl.refresh();
      }
    });
    const tbl = FP.listPage(root, 'Banks', 'pm', 'banks', {
      rows: () => db.banks, key: r => r.id, sort: 'name', dir: 'asc', add: 'Add bank', onAdd: () => open(), onEdit: open,
      status: { get: r => r.status, order: ['active', 'paused'] },
      columns: [
        FP.col('status', 'Status', { render: r => FP.chip(r.status) }),
        FP.col('logo', 'Logo', { val: r => r.name, render: r => '<span class="logo-dot" style="--c:' + r.color + '">' + esc(FP.initials(r.name)) + '</span>', text: r => r.name }),
        FP.col('name', 'Name', { render: r => '<b>' + esc(r.name) + '</b>' }), FP.col('cur', 'Currencies'),
        FP.col('accounts', 'Accounts (active)', { val: r => FP.activeAccountsFor(r.name).length, render: r => { const a = FP.activeAccountsFor(r.name); return a.length + ' (' + a.filter(x => x.status === 'active').length + ')'; } }),
        FP.col('auth', 'Authorization type'),
        FP.col('min', 'Min deposit', { num: true, render: r => fmt.inr(r.min) }), FP.col('max', 'Max deposit', { num: true, render: r => fmt.inr(r.max) })
      ]
    });
  };

  // ---------- accounts ----------
  P.accounts = function (root) {
    const open = row => FP.openForm({
      title: row ? 'Edit account' : 'Add account', submit: row ? 'Save' : 'Create', toast: row ? 'Saved' : 'Created',
      fields: [
        { id: 'bank', type: 'select', label: 'Bank', required: true, options: FP.opts.banks(), value: row && row.bank },
        { id: 'pay', type: 'text', label: 'Payment details', required: true, value: row && row.pay, placeholder: 'name@bank' },
        { id: 'trader', type: 'select', label: 'Trader', required: true, options: FP.opts.traders(), value: row && row.trader },
        { id: 'pool', type: 'select', label: 'Pool', options: ['Pool A', 'Pool B', 'Pool C', 'VIP'], value: row && row.pool },
        { id: 'parsing', type: 'toggle', label: 'Parsing', value: row ? row.parsing : true },
        { id: 'limitOn', type: 'toggle', label: 'Balance limit', value: row && row.limitOn },
        { id: 'limit', type: 'number', label: 'Limit value', min: 0, value: row && row.limit, placeholder: '250000' },
        { id: 'description', type: 'textarea', label: 'Description', value: row && row.description }
      ],
      onSubmit: v => {
        const tr = db.traders.find(x => x.handle === v.trader);
        const o = { bank: v.bank, pay: v.pay, trader: v.trader, traderId: tr.id, pool: v.pool || 'Pool A', parsing: v.parsing, limitOn: v.limitOn, limit: v.limit || 0, description: v.description };
        if (row) Object.assign(db.accounts.find(a => a.id === row.id), o);
        else db.accounts.unshift(Object.assign({ id: Date.now(), status: 'active', error: '', balance: 0, created: Date.now() }, o));
        tbl.refresh();
      }
    });
    const tbl = FP.listPage(root, 'Accounts', 'pm', 'accounts', {
      rows: () => db.accounts, key: r => r.id, sort: 'created', dir: 'desc', add: 'Add account', onAdd: () => open(), onEdit: open, dateKey: 'created',
      status: { get: r => r.status, order: ['active', 'paused', 'error'] },
      filters: [{ key: 'bank', label: 'Bank', get: r => r.bank }, { key: 'pool', label: 'Pool', get: r => r.pool }],
      hidden: ['description'],
      columns: [
        FP.col('status', 'Status', { render: r => FP.chip(r.status) }), FP.col('pay', 'Payment details', { render: r => mono(r.pay) }), FP.col('bank', 'Bank'),
        FP.col('error', 'Error', { render: r => r.error ? '<span style="color:var(--bad);font-weight:700">' + esc(r.error) + '</span>' : '—' }),
        FP.col('parsing', 'Parsing', { render: r => FP.yesno(r.parsing), text: r => r.parsing ? 'on' : 'off' }), FP.col('pool', 'Pool'),
        FP.col('balance', 'Current balance', { num: true, render: r => fmt.inr(r.balance) }),
        FP.col('limitOn', 'Balance limit', { render: r => FP.yesno(r.limitOn), text: r => r.limitOn ? 'on' : 'off' }),
        FP.col('limit', 'Limit value', { num: true, render: r => r.limitOn ? fmt.inr(r.limit) : '—' }),
        FP.col('description', 'Description'), FP.col('created', 'Created', { render: r => fmt.day(r.created), text: r => fmt.day(r.created) }), FP.col('trader', 'Trader')
      ]
    });
  };
})();
