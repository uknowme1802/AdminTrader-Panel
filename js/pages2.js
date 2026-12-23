/* Pages, part 2: withdrawals, settlements, traders, invoices, administration, docs. */
(function () {
  const FP = window.FP, t = s => FP.t(s), esc = FP.esc, icon = FP.icon, fmt = FP.fmt, db = FP.db, P = FP.pages, mono = FP.mono, col = FP.col;
  const dtc = (k, label) => col(k, label, { render: r => fmt.dt(r[k]), text: r => fmt.dt(r[k]), val: r => r[k] || 0 });

  // ---------- withdrawals ----------
  P.withdrawals = function (root) {
    FP.listPage(root, 'Withdrawals', 'wd', 'withdrawals', {
      rows: () => db.withdrawals, key: r => r.id, sort: 'created', dir: 'desc', dateKey: 'created', add: 'Add withdrawal',
      status: { get: r => r.status, order: ['success', 'pending', 'inprogress', 'failed'] },
      filters: [{ key: 'bank', label: 'Bank/PS', get: r => r.bank }, { key: 'client', label: 'Client', get: r => r.client }],
      hidden: ['added', 'postbackId', 'description'],
      onAdd: () => FP.openForm({
        title: 'Add withdrawal', toast: 'Created',
        fields: [
          { id: 'client', type: 'select', label: 'Client', required: true, options: FP.opts.clients() },
          { id: 'method', type: 'select', label: 'Withdrawal method', required: true, options: ['Bank transfer', 'UPI payout'] },
          { id: 'amount', type: 'number', label: 'Amount', required: true, min: 1, placeholder: '10000' },
          { id: 'bank', type: 'select', label: 'Bank/PS', options: FP.opts.banks() },
          { id: 'user', type: 'text', label: 'Client user', placeholder: 'user_1234' },
          { id: 'description', type: 'textarea', label: 'Description' }
        ],
        onSubmit: v => {
          const n = db.withdrawals.length;
          db.withdrawals.unshift({
            id: 'WD' + (90100 + n), status: 'pending', method: v.method, type: 'Payout', clientUser: v.user || 'user_' + FP.rand.ri(1000, 9999), amount: v.amount, usdt: v.amount / db.rate.market,
            bank: v.bank || 'IMPS', postbackId: 'PB' + (810000 + n), created: Date.now(), added: Date.now(), completed: null, txId: '', description: v.description, client: v.client, trader: db.traders[0].handle
          });
          P.withdrawals(root);
        }
      }),
      columns: [
        col('status', 'Status', { render: r => FP.chip(r.status) }), col('id', 'Withdrawal ID', { render: r => mono(r.id) }), col('method', 'Withdrawal method'), col('type', 'Type'),
        col('clientUser', 'Client user'), col('amount', 'Amount', { num: true, render: r => fmt.inr(r.amount) }), col('usdt', 'USDT amount', { num: true, render: r => fmt.usdt(r.usdt), text: r => r.usdt.toFixed(2) }),
        col('bank', 'Bank/PS'), col('postbackId', 'Postback ID', { render: r => mono(r.postbackId) }), dtc('created', 'Created'), dtc('added', 'Added'), dtc('completed', 'Completed'),
        col('txId', 'Transaction ID', { render: r => r.txId ? mono(r.txId) : '—' }), col('description', 'Description')
      ]
    });
  };
  P['wd-postbacks'] = function (root) {
    FP.listPage(root, 'Postbacks', 'wd', 'wd-postbacks', {
      rows: () => db.wdPostbacks, key: r => r.id, sort: 'created', dir: 'desc', dateKey: 'created',
      status: { get: r => r.status, order: ['sent', 'failed'] },
      columns: [
        col('status', 'Status', { render: r => FP.chip(r.status) }), col('id', 'ID', { render: r => mono(r.id) }), col('type', 'Type'),
        col('wdId', 'Withdrawal ID', { render: r => mono(r.wdId) }), dtc('created', 'Created'), dtc('sent', 'Sent'), col('amount', 'Amount', { num: true, render: r => fmt.inr(r.amount) })
      ]
    });
  };

  // ---------- settlements ----------
  P.settlements = function (root) {
    const tbl = FP.listPage(root, 'Settlements', null, null, {
      rows: () => db.settlements, key: r => r.id, sort: 'created', dir: 'desc', dateKey: 'created', add: 'Add settlement', hidden: ['added', 'client'],
      status: { get: r => r.status, order: ['new', 'inprogress', 'success'] },
      onAdd: () => FP.openForm({
        title: 'Add settlement', toast: 'Created',
        steps: [
          { name: 'Main', fields: [
            { id: 'client', type: 'select', label: 'Client', required: true, options: FP.opts.clients() },
            { id: 'status', type: 'radio', label: 'Status', options: [{ value: 'new', label: 'New' }, { value: 'inprogress', label: 'In progress' }, { value: 'success', label: 'Success' }] },
            { id: 'amount', type: 'number', label: 'Amount', min: 0, placeholder: 'Enter settlement amount' },
            { id: 'currency', type: 'select', label: 'Currency', options: ['INR', 'USDT'], value: 'INR' }
          ] },
          { name: 'Additional', fields: [
            { id: 'usdt', type: 'number', label: 'USDT Amount', min: 0, placeholder: 'Enter settlement amount' },
            { id: 'wallet', type: 'text', label: 'Wallet number', placeholder: 'T…' },
            { id: 'created', type: 'datetime-local', label: 'Created at' },
            { id: 'description', type: 'textarea', label: 'Description' },
            { id: 'tags', type: 'tags', label: 'Tags', options: ['weekly', 'manual', 'priority', 'treasury'] }
          ] }
        ],
        onSubmit: v => {
          const ts = v.created ? new Date(v.created).getTime() : Date.now(), rt = db.rate.market;
          const usdt = v.usdt || (v.currency === 'USDT' ? v.amount : (v.amount || 0) / rt), amount = v.currency === 'INR' ? (v.amount || 0) : Math.round((v.amount || 0) * rt);
          db.settlements.unshift({ id: 'ST' + (5100 + db.settlements.length), status: v.status, amount, usdt, wallet: v.wallet, created: ts, added: Date.now(), completed: v.status === 'success' ? ts : null, description: v.description, client: v.client, tags: v.tags });
          tbl.refresh();
        }
      }),
      columns: [
        col('status', 'Status', { render: r => FP.chip(r.status) }), col('id', 'Settlement ID', { render: r => mono(r.id) }), col('amount', 'Amount', { num: true, render: r => fmt.inr(r.amount) }),
        col('usdt', 'USDT Amount', { num: true, render: r => fmt.usdt(r.usdt), text: r => r.usdt.toFixed(2) }), col('wallet', 'Wallet number', { render: r => mono(FP.short(r.wallet, 14)), text: r => r.wallet }),
        dtc('created', 'Created'), dtc('added', 'Added'), dtc('completed', 'Completed'), col('description', 'Description'), col('client', 'Client')
      ]
    });
  };

  // ---------- traders ----------
  const todayStart = () => FP.bounds('today')[0];
  function traderToday(h) {
    const s = todayStart(), ok = db.tx.filter(x => x.trader === h && x.created >= s && x.status === 'success');
    const pw = db.withdrawals.filter(x => x.trader === h && x.created >= s && x.status === 'success');
    return { payin: ok.reduce((a, x) => a + x.usdt, 0), payout: pw.reduce((a, x) => a + x.usdt, 0), comm: ok.reduce((a, x) => a + x.commission, 0) };
  }
  P.traders = function (root) {
    const open = row => FP.openForm({
      title: row ? 'Edit trader' : 'Add trader', submit: row ? 'Save' : 'Create', toast: row ? 'Saved' : 'Created',
      fields: [
        { id: 'email', type: 'email', label: 'Email', required: true, value: row && row.email, placeholder: 'name@trader.example' },
        { id: 'telegram', type: 'text', label: 'Telegram', value: row && row.telegram, placeholder: '@handle' },
        { id: 'commission', type: 'number', label: 'Commission (%)', required: true, min: 0, step: '0.01', value: row ? row.commission : 1.5 },
        { id: 'status', type: 'radio', label: 'Status', options: [{ value: 'active', label: 'Active' }, { value: 'paused', label: 'Paused' }], value: row ? row.status : 'active' },
        { id: 'description', type: 'textarea', label: 'Description', value: row && row.description }
      ],
      onSubmit: v => {
        const o = { email: v.email, telegram: v.telegram, commission: v.commission, status: v.status, description: v.description, updated: Date.now() };
        if (row) Object.assign(db.traders.find(x => x.id === row.id), o);
        else db.traders.unshift(Object.assign({ id: Math.max.apply(null, db.traders.map(x => x.id)) + 1, handle: v.email.split('@')[0], created: Date.now() }, o));
        tbl.refresh();
      }
    });
    const tbl = FP.listPage(root, 'Traders', 'tr', 'traders', {
      rows: () => db.traders.map(x => Object.assign({}, x, (() => { const d = traderToday(x.handle); return { payin: d.payin, payout: d.payout, commToday: d.comm }; })())),
      key: r => r.id, sort: 'id', dir: 'desc', add: 'Add trader', onAdd: () => open(), onEdit: row => open(db.traders.find(x => x.id === row.id)), hidden: ['updated', 'description'],
      status: { get: r => r.status, order: ['active', 'paused'] },
      columns: [
        col('id', 'ID', { render: r => mono(r.id) }),
        col('email', 'Email', { render: r => '<div class="who"><span class="logo-dot" style="--c:var(--accent)">' + esc(FP.initials(r.handle)) + '</span><div>' + esc(r.email) + '</div></div>', text: r => r.email }),
        col('telegram', 'Telegram'), col('status', 'Status', { render: r => FP.chip(r.status) }),
        col('commission', 'Commission', { num: true, render: r => r.commission + '%' }),
        col('created', 'Created', { render: r => fmt.day(r.created), text: r => fmt.day(r.created) }), col('updated', 'Updated', { render: r => fmt.day(r.updated), text: r => fmt.day(r.updated) }),
        col('description', 'Description'),
        col('payin', 'Payin today', { num: true, render: r => fmt.usdt(r.payin), text: r => r.payin.toFixed(2) }),
        col('payout', 'Payout today', { num: true, render: r => fmt.usdt(r.payout), text: r => r.payout.toFixed(2) }),
        col('commToday', 'Commission today', { num: true, render: r => fmt.usdt(r.commToday), text: r => r.commToday.toFixed(2) })
      ]
    });
  };

  P.invoices = function (root) {
    const tbl = FP.listPage(root, 'Trader invoices', 'tr', 'invoices', {
      rows: () => db.invoices, key: r => r.id, sort: 'created', dir: 'desc', dateKey: 'created', add: 'Add invoice', hidden: ['wallet'],
      status: { get: r => r.status, order: ['new', 'pending', 'success'] },
      onAdd: () => FP.openForm({
        title: 'Add invoice', toast: 'Created',
        steps: [
          { name: 'Main', fields: [
            { id: 'trader', type: 'select', label: 'Trader', required: true, options: FP.opts.traders() },
            { id: 'amount', type: 'number', label: 'Amount', min: 0, placeholder: 'Enter amount' }
          ] },
          { name: 'Additional', fields: [
            { id: 'tc', type: 'textarea', label: 'Trader comment' }, { id: 'ac', type: 'textarea', label: 'Admin comment' }
          ] }
        ],
        onSubmit: v => {
          db.invoices.unshift({ id: 'INV' + (2200 + db.invoices.length), trader: v.trader, amount: v.amount || 0, status: 'new', wallet: '', created: Date.now(), completed: null, traderComment: v.tc, adminComment: v.ac });
          tbl.refresh();
        }
      }),
      columns: [
        col('id', 'ID', { render: r => mono(r.id) }), col('trader', 'Trader'), col('amount', 'Amount', { num: true, render: r => fmt.usdt(r.amount), text: r => r.amount }),
        col('status', 'Status', { render: r => FP.chip(r.status) }), col('wallet', 'Wallet', { render: r => r.wallet ? mono(FP.short(r.wallet, 14)) : '—', text: r => r.wallet }),
        dtc('created', 'Created'), dtc('completed', 'Completed'), col('traderComment', 'Trader comment'), col('adminComment', 'Admin comment')
      ]
    });
  };

  // ---------- administration ----------
  P.referrals = function (root) {
    const tbl = FP.listPage(root, 'Referrals', 'ad', 'referrals', {
      rows: () => db.referrals, key: r => r.id, sort: 'created', dir: 'desc', add: 'Add referral',
      onAdd: () => FP.openForm({
        title: 'Add referral', toast: 'Created',
        fields: [
          { id: 'referrer', type: 'select', label: 'Referrer', required: true, options: FP.opts.traders(), placeholder: 'Referrer' },
          { id: 'referee', type: 'select', label: 'Referee', required: true, options: FP.opts.traders(), placeholder: 'Referee' },
          { id: 'commission', type: 'number', label: 'Commission (%)', min: 0, step: '0.1', value: 5 },
          { id: 'type', type: 'select', label: 'Commission type', required: true, options: ['Lifetime', 'One-time', 'Limited'], value: 'Lifetime' },
          { id: 'enabled', type: 'toggle', label: 'Commission enabled', value: true }
        ],
        onSubmit: v => {
          if (v.referrer === v.referee) { FP.toast('Referrer and referee must differ', 'bad'); return false; }
          db.referrals.unshift({ id: Date.now(), referrer: v.referrer, referee: v.referee, commission: v.commission || 0, type: v.type, enabled: v.enabled, created: Date.now() });
          tbl.refresh();
        }
      }),
      columns: [
        col('referrer', 'Referrer'), col('referee', 'Referee'), col('commission', 'Commission (%)', { num: true, render: r => r.commission + '%' }), col('type', 'Commission type'),
        col('enabled', 'Commission enabled', { render: r => FP.yesno(r.enabled), text: r => r.enabled ? 'enabled' : 'disabled' }),
        col('created', 'Created', { render: r => fmt.day(r.created), text: r => fmt.day(r.created) })
      ]
    });
  };

  P['buy-rate'] = function (root) {
    const r = db.rate;
    root.innerHTML = FP.head('Buy rate', { tabs: true, sub: esc(t('Buy rate settings (USDT/INR)')) }) +
      '<div class="split s-5-7"><div style="display:grid;gap:clamp(14px,1.6vw,22px);align-content:start">' +
      '<section class="card card-p"><div class="card-h"><h2>' + esc(t('Current rates')) + '</h2></div><div class="rates">' +
      '<div class="rw"><span>' + esc(t('Market rate (Binance)')) + '</span><b data-mk></b></div><div class="rw"><span>' + esc(t('Buy rate (admin set)')) + '</span><b data-bn style="color:var(--accent-text)"></b></div>' +
      '<div class="rw"><span>' + esc(t('Spread to market')) + '</span><b data-sp></b></div><div class="rw"><span>' + esc(t('Last updated')) + '</span><b data-up style="font-size:1rem"></b></div></div></section>' +
      '<section class="card card-p"><div class="card-h"><h2>' + esc(t('Update buy rate')) + '</h2></div><form data-f class="form-row" novalidate><div class="field"><label class="lbl" for="nr">' + esc(t('New buy rate (INR per USDT)')) + '</label><input class="input" id="nr" type="number" step="0.01" min="1" inputmode="decimal" placeholder="91.50"><div class="err"></div></div><button class="btn primary" type="submit">' + esc(t('Update buy rate')) + '</button></form></section></div>' +
      '<section class="card card-p"><div class="card-h"><h2>' + esc(t('Rate history, last 24 hours')) + '</h2></div><div data-ch></div></section></div>';
    FP.mountTabs(root, 'ad', 'buy-rate');
    const $ = s => root.querySelector(s);
    function paint() {
      $('[data-mk]').textContent = fmt.rate(r.market); $('[data-bn]').textContent = fmt.rate(r.buy);
      const sp = (r.buy - r.market) / r.market * 100; $('[data-sp]').textContent = (sp >= 0 ? '+' : '') + sp.toFixed(2) + '%';
      $('[data-up]').textContent = fmt.dt(r.updated);
    }
    function chart() {
      const n = r.history.length, labels = r.history.map((_, i) => { const d = new Date(Date.now() - (n - 1 - i) * FP.HOUR); return String(d.getHours()).padStart(2, '0') + ':00'; });
      FP.lineChart($('[data-ch]'), { labels, label: t('Rate history, last 24 hours'), height: 280, zoom: true, yFmt: v => v.toFixed(2), series: [{ name: t('Market rate (Binance)'), color: 'var(--chart-1)', values: r.history, fmt: fmt.rate }] });
    }
    paint(); chart();
    $('[data-f]').addEventListener('submit', e => {
      e.preventDefault();
      const inp = $('#nr'), v = parseFloat(inp.value), er = $('.err');
      if (!(v > 0)) { er.textContent = t('Required'); inp.closest('.field').classList.add('bad'); return; }
      inp.closest('.field').classList.remove('bad'); er.textContent = '';
      r.buy = v; r.updated = Date.now(); inp.value = ''; paint(); FP.toast(t('Saved'));
    });
    FP.onLeave(FP.bus.on('rate', () => { paint(); }));
  };

  P.users = function (root) {
    const tbl = FP.listPage(root, 'Users', 'ad', 'users', {
      rows: () => db.users, key: r => r.id, sort: 'username', dir: 'asc', add: 'Add user',
      status: { get: r => r.status, order: ['active', 'paused'] },
      onAdd: () => FP.openForm({
        title: 'Add user', toast: 'Created',
        fields: [
          { id: 'username', type: 'text', label: 'Username', required: true, placeholder: 'jane.doe' },
          { id: 'group', type: 'select', label: 'Group', required: true, options: ['Admin', 'Operator', 'Support', 'Finance', 'Viewer'] },
          { id: 'on', type: 'toggle', label: 'Status', value: true }
        ],
        onSubmit: v => { db.users.push({ id: Date.now(), username: v.username, group: v.group, status: v.on ? 'active' : 'paused' }); tbl.refresh(); }
      }),
      columns: [
        col('username', 'Username', { render: r => '<div class="who"><span class="logo-dot" style="--c:var(--accent)">' + esc(FP.initials(r.username)) + '</span><b>' + esc(r.username) + '</b></div>', text: r => r.username }),
        col('status', 'Status', { render: r => FP.chip(r.status) }), col('group', 'Group')
      ]
    });
  };

  P.clients = function (root) {
    const open = row => FP.openForm({
      title: row ? 'Edit client' : 'Add client', submit: row ? 'Save' : 'Create', toast: row ? 'Saved' : 'Created',
      fields: [
        { id: 'name', type: 'text', label: 'Name', required: true, value: row && row.name, placeholder: 'fortunepay' },
        { id: 'domain', type: 'text', label: 'Domain name', required: true, value: row && row.domain, placeholder: 'example.com' },
        { id: 'payin', type: 'number', label: 'Pay-in fee (%)', required: true, min: 0, step: '0.1', value: row ? row.payin : 6 },
        { id: 'payout', type: 'number', label: 'Payout fee (%)', required: true, min: 0, step: '0.1', value: row ? row.payout : 2.4 }
      ],
      onSubmit: v => {
        if (row) Object.assign(db.clients.find(c => c.id === row.id), v);
        else db.clients.push(Object.assign({ id: 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => ((Math.random() * 16) | 0).toString(16)) }, v));
        tbl.refresh();
      }
    });
    const tbl = FP.listPage(root, 'Clients', 'ad', 'clients', {
      rows: () => db.clients, key: r => r.id, sort: 'name', dir: 'asc', add: 'Add client', onAdd: () => open(), onEdit: open,
      columns: [
        col('id', 'Client ID', { render: r => mono(r.id) }), col('name', 'Name', { render: r => '<b>' + esc(r.name) + '</b>' }), col('domain', 'Domain name'),
        col('payin', 'Pay-in fee (%)', { num: true, render: r => r.payin + '%' }), col('payout', 'Payout fee (%)', { num: true, render: r => r.payout + '%' })
      ]
    });
  };

  // ---------- docs ----------
  const BASE = 'https://api.fortunepay.example/v1';
  const code = (txt) => '<div class="code" data-code="' + esc(txt) + '"><button type="button" class="btn sm cp" data-copy>' + icon('copy') + esc(t('Copy')) + '</button>' + esc(txt) + '</div>';
  function docsShell(root, active, inner) {
    root.innerHTML = FP.head('Docs', { tabs: true, sub: esc(BASE) }) + inner;
    FP.mountTabs(root, 'dc', active);
    root.addEventListener('click', e => { const b = e.target.closest('[data-copy]'); if (b) FP.copy(b.parentNode.dataset.code); });
  }
  P['docs-api'] = function (root) {
    docsShell(root, 'docs-api',
      '<div class="split s-5-7"><div style="display:grid;gap:18px;align-content:start">' +
      '<section class="card card-p"><div class="card-h"><h2>' + esc(t('Authentication')) + '</h2></div><p style="color:var(--ink-2)">Send your client ID and an HMAC-SHA256 signature of the request body on every call.</p>' +
      code('X-Client-Id: <your client id>\nX-Signature: hex(hmac_sha256(secret, body))') + '</section>' +
      '<section class="card card-p"><div class="card-h"><h2>' + esc(t('Webhook payload')) + '</h2></div>' +
      code('{\n  "event": "payin.success",\n  "id": "TX4820151",\n  "amount": 5000,\n  "currency": "INR",\n  "usdt_amount": 55.38,\n  "client_user": "user_1234",\n  "activated_at": "2026-12-23T14:03:21Z"\n}') + '</section></div>' +
      '<section class="card card-p"><div class="card-h"><h2>' + esc(t('Create a pay-in')) + '</h2></div>' +
      code('curl -X POST ' + BASE + '/payin \\\n  -H "Content-Type: application/json" \\\n  -H "X-Client-Id: $CLIENT_ID" \\\n  -H "X-Signature: $SIGNATURE" \\\n  -d \'{\n    "amount": 5000,\n    "currency": "INR",\n    "bank": "UPI",\n    "client_user": "user_1234",\n    "callback_url": "https://yourapp.example/hooks/fortunepay"\n  }\'') +
      '<p style="margin:14px 0 8px;color:var(--ink-2)">Response</p>' +
      code('{\n  "id": "TX4820151",\n  "status": "pending",\n  "pay_to": "pay.aarav3@fpbank",\n  "expires_in": 900\n}') + '</section></div>');
  };
  P['docs-swagger'] = function (root) {
    const eps = [
      ['POST', 'ok', '/payin', 'Create a pay-in session', '{\n  "id": "TX4820151",\n  "status": "pending",\n  "pay_to": "pay.aarav3@fpbank"\n}'],
      ['GET', 'info', '/payin/{id}', 'Get a pay-in', '{\n  "id": "TX4820151",\n  "status": "success",\n  "amount": 5000\n}'],
      ['POST', 'ok', '/payout', 'Create a withdrawal', '{\n  "id": "WD90412",\n  "status": "pending"\n}'],
      ['GET', 'info', '/payout/{id}', 'Get a withdrawal', '{\n  "id": "WD90412",\n  "status": "success"\n}'],
      ['GET', 'info', '/balance', 'Balance and net payable', '{\n  "net_payable_inr": 1284500,\n  "usdt_rate": ' + db.rate.market.toFixed(2) + '\n}'],
      ['POST', 'warn', '/webhooks/test', 'Send a test webhook', '{\n  "delivered": true,\n  "response": "200 OK"\n}']
    ];
    docsShell(root, 'docs-swagger', '<div class="docs-grid">' + eps.map((e, i) => '<details class="ep"' + (i === 0 ? ' open' : '') + '><summary><span class="verb" data-tone="' + e[1] + '">' + e[0] + '</span><span class="mono" style="font-size:.9rem">' + e[2] + '</span><small>' + esc(e[3]) + '</small></summary><div class="ep-b"><div><button type="button" class="btn sm primary" data-try="' + i + '">' + icon('zap') + esc(t('Try it')) + '</button></div><div data-out="' + i + '"></div></div></details>').join('') + '</div>');
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-try]'); if (!b) return;
      const i = +b.dataset.try, out = root.querySelector('[data-out="' + i + '"]');
      out.innerHTML = code('200 OK\n' + eps[i][4]);
    });
  };
  P['docs-widget'] = function (root) {
    const snippet = '<script src="https://cdn.fortunepay.example/widget.js"><\/script>\n<div id="fortunepay"\n     data-client="YOUR_CLIENT_ID"\n     data-amount="5000"\n     data-currency="INR"></div>';
    docsShell(root, 'docs-widget',
      '<div class="split"><section class="card card-p"><div class="card-h"><h2>' + esc(t('Live preview')) + '</h2></div><div class="widget"><div class="mark-row" style="display:flex;align-items:center;gap:10px">' + FP.logo + '<b style="font-family:var(--font-display)">FortunePay</b></div>' +
      '<div class="amt" data-amt>₹5,000</div><div class="radios banks-pick" data-bp>' + db.banks.slice(0, 4).map((b, i) => '<label class="radio"><input type="radio" name="wb" value="' + esc(b.name) + '"' + (i === 0 ? ' checked' : '') + '><span>' + esc(b.name) + '</span></label>').join('') + '</div>' +
      '<button type="button" class="btn primary" data-pay style="height:48px">' + esc(t('Pay now')) + '</button></div></section>' +
      '<section class="card card-p"><div class="card-h"><h2>' + esc(t('Embed snippet')) + '</h2></div>' + code(snippet) + '</section></div>');
    root.querySelector('[data-pay]').addEventListener('click', () => FP.toast('Demo only: no payment was made'));
  };
})();
