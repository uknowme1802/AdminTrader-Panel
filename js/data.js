/* Sample data, stats and the live transaction engine. All values are invented for the demo. */
window.FP = window.FP || {};
(function () {
  const DAY = 864e5, HOUR = 36e5;

  // ---- tiny event bus ----
  const subs = {};
  FP.bus = {
    on(evt, fn) { (subs[evt] = subs[evt] || new Set()).add(fn); return () => subs[evt].delete(fn); },
    emit(evt, data) { (subs[evt] || []).forEach(fn => { try { fn(data); } catch (e) { console.error(e); } }); }
  };

  // ---- seeded random so the demo looks the same on every load ----
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const R = rng(20261223);
  const rnd = (a, b) => a + R() * (b - a);
  const ri = (a, b) => Math.floor(rnd(a, b + 1));
  const pick = arr => arr[Math.floor(R() * arr.length)];
  const wpick = (items, weights) => {
    let s = weights.reduce((x, y) => x + y, 0), r = R() * s;
    for (let i = 0; i < items.length; i++) { r -= weights[i]; if (r <= 0) return items[i]; }
    return items[items.length - 1];
  };
  const uuid = () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = ri(0, 15); return (c === 'x' ? r : ((r & 3) | 8)).toString(16);
  });
  const midnight = ms => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); };
  FP.rand = { ri, rnd, pick, wpick };

  const NOW = Date.now();
  const TODAY0 = midnight(NOW);

  // ---- reference data ----
  const clients = [
    { id: uuid(), name: 'fortunepay', domain: 'fortunepay.example', payin: 6.3, payout: 2.4 },
    { id: uuid(), name: 'luckypay', domain: 'luckypay.example', payin: 5.9, payout: 2.2 },
    { id: uuid(), name: 'northstar', domain: 'northstar.example', payin: 6.8, payout: 2.6 }
  ];
  const handles = ['aarav', 'diya', 'kabir', 'meera', 'rohan', 'ishita', 'vihaan', 'anaya', 'arjun', 'sara'];
  const traders = handles.map((h, i) => ({
    id: 11 + i, handle: h, email: h + '@trader.example', telegram: '@' + h + '_fp',
    status: i === 4 || i === 8 ? 'paused' : 'active', commission: +(1.1 + (i % 5) * 0.35).toFixed(2),
    created: NOW - ri(40, 260) * DAY, updated: NOW - ri(0, 6) * DAY,
    description: pick(['Day shift', 'Night shift', 'High volume', 'UPI specialist', 'Bank transfers', 'New trader'])
  }));
  const banks = [
    { id: 1, name: 'IMPS', cur: 'INR', auth: 'none', min: 500, max: 200000, status: 'active', color: '#aee3c6' },
    { id: 2, name: 'UPI', cur: 'INR', auth: 'SMS parsing', min: 100, max: 100000, status: 'active', color: '#bfe6f2' },
    { id: 3, name: 'NEFT', cur: 'INR', auth: 'none', min: 1000, max: 500000, status: 'active', color: '#f6e3a8' },
    { id: 4, name: 'RTGS', cur: 'INR', auth: 'API key', min: 200000, max: 2500000, status: 'paused', color: '#f5c9d0' },
    { id: 5, name: 'Wallet', cur: 'INR', auth: 'SMS parsing', min: 100, max: 50000, status: 'active', color: '#d6ccf2' }
  ];
  const pools = ['Pool A', 'Pool B', 'Pool C', 'VIP'];
  const accounts = [];
  for (let i = 0; i < 18; i++) {
    const b = banks[i % banks.length], tr = traders[i % traders.length];
    let pay;
    if (b.name === 'UPI') pay = 'pay.' + tr.handle + ri(1, 9) + '@fpbank';
    else if (b.name === 'Wallet') pay = '+91 9' + ri(1000, 9999) + ' ' + ri(10000, 99999);
    else pay = 'A/C ' + ri(1000, 9999) + ' ' + ri(1000, 9999) + ' · FPBK00' + ri(10000, 99999);
    const st = i % 7 === 3 ? 'error' : (i % 5 === 4 ? 'paused' : 'active');
    accounts.push({
      id: 100 + i, status: st, pay, bank: b.name, trader: tr.handle, traderId: tr.id,
      error: st === 'error' ? pick(['Login required', 'SMS gateway timeout', 'Session expired']) : '',
      parsing: b.auth === 'SMS parsing' || i % 3 === 0, pool: pick(pools),
      balance: ri(2000, 480000), limitOn: i % 2 === 0, limit: pick([100000, 250000, 500000]),
      description: pick(['Primary', 'Backup', 'Evening', 'Weekend', '']), created: NOW - ri(5, 180) * DAY
    });
  }
  const activeAccountsFor = name => accounts.filter(a => a.bank === name);

  // ---- market ----
  const rate = { market: 90.34, buy: 91.2, updated: NOW - 3 * HOUR, history: [] };
  let walk = 90.1;
  for (let i = 0; i < 24; i++) { walk += rnd(-0.12, 0.14); rate.history.push(+walk.toFixed(2)); }
  rate.market = rate.history[23];
  const dayRate = d => 89.9 + Math.sin(d / 3.1) * 0.35 + rnd(-0.04, 0.04);

  // ---- transactions: 30 days, busier in the evening ----
  const hourW = [1, 1, 1, 1, 1, 2, 3, 4, 5, 6, 6, 6, 6, 6, 6, 6, 7, 8, 9, 10, 10, 9, 6, 3];
  const amounts = [500, 500, 1000, 1000, 1500, 2000, 2000, 2500, 3000, 5000, 5000, 7500, 10000, 10000, 15000, 20000, 25000, 50000];
  const tx = [];
  for (let d = 29; d >= 0; d--) {
    const day0 = TODAY0 - d * DAY, n = ri(52, 92), r0 = dayRate(d);
    for (let k = 0; k < n; k++) {
      const h = wpick([...Array(24).keys()], hourW);
      const ts = day0 + h * HOUR + ri(0, 3599) * 1000;
      if (ts > NOW - 45e3) continue;
      const age = NOW - ts;
      const st = age < 6 * 60e3 && R() < .6 ? 'pending' : wpick(['success', 'failed', 'nonpaid'], [76, 9, 15]);
      const acc = pick(accounts.filter(a => a.status !== 'paused')), cl = wpick(clients, [6, 3, 2]);
      const amount = pick(amounts), tr = traders.find(t => t.id === acc.traderId);
      const usdt = amount / r0;
      tx.push({
        id: '', status: st, wallet: acc.pay, parsing: acc.parsing ? 'auto' : 'manual', bank: acc.bank,
        created: ts, activated: st === 'success' ? ts + ri(20, 300) * 1000 : null, amount, rate: +r0.toFixed(2), usdt,
        type: 'Payin', clientUser: 'user_' + ri(1000, 9999), trader: tr.handle, traderId: tr.id,
        commission: st === 'success' ? usdt * tr.commission / 100 : 0, commissionPct: tr.commission, client: cl.name, fake: R() < .015
      });
    }
  }
  tx.sort((a, b) => a.created - b.created).forEach((t, i) => { t.id = 'TX' + (4820100 + i); });
  tx.reverse(); // newest first
  let txSeq = 4820100 + tx.length;

  // ---- postbacks for transactions ----
  const txPostbacks = [];
  tx.filter(t => t.status === 'success').slice(0, 400).forEach((t, i) => {
    const bad = R() < .05;
    txPostbacks.push({
      id: 'PB' + (730000 + 400 - i), status: bad ? 'failed' : 'sent', type: 'payin.success', created: t.activated,
      sent: t.activated + ri(1, 6) * 1000, fake: t.fake, txId: t.id, clientUser: t.clientUser,
      request: '{"id":"' + t.id + '","amount":' + t.amount + '}', response: bad ? '502 Bad Gateway' : '200 OK', description: bad ? 'Retry scheduled' : ''
    });
  });

  // ---- withdrawals ----
  const withdrawals = [];
  for (let d = 29; d >= 0; d--) {
    const n = ri(3, 9);
    for (let k = 0; k < n; k++) {
      const ts = TODAY0 - d * DAY + ri(8, 22) * HOUR + ri(0, 3599) * 1000;
      if (ts > NOW - 60e3) continue;
      const young = NOW - ts < 5 * HOUR;
      const st = young ? wpick(['pending', 'inprogress', 'success'], [4, 4, 3]) : wpick(['success', 'failed'], [86, 14]);
      const amount = pick([2000, 5000, 7500, 10000, 15000, 25000, 40000]), cl = wpick(clients, [6, 3, 2]);
      withdrawals.push({
        id: '', status: st, method: pick(['Bank transfer', 'UPI payout']), type: 'Payout', clientUser: 'user_' + ri(1000, 9999),
        amount, usdt: amount / dayRate(d), bank: pick(['IMPS', 'UPI', 'NEFT']), postbackId: 'PB' + (810000 + withdrawals.length),
        created: ts, added: ts + ri(2, 40) * 1000, completed: st === 'success' ? ts + ri(2, 30) * 60e3 : null,
        txId: st === 'success' ? 'BK' + ri(10000000, 99999999) : '', description: st === 'failed' ? 'Beneficiary rejected' : '', client: cl.name,
        trader: pick(traders).handle
      });
    }
  }
  withdrawals.sort((a, b) => a.created - b.created).forEach((w, i) => { w.id = 'WD' + (90100 + i); });
  withdrawals.reverse();
  const wdPostbacks = withdrawals.filter(w => w.status === 'success' || w.status === 'failed').slice(0, 120).map((w, i) => ({
    id: w.postbackId, status: R() < .06 ? 'failed' : 'sent', type: w.status === 'success' ? 'payout.success' : 'payout.failed',
    wdId: w.id, created: w.completed || w.created, sent: (w.completed || w.created) + 3000, amount: w.amount
  }));

  // ---- settlements ----
  const b58 = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz123456789';
  const addr = () => 'T' + Array.from({ length: 33 }, () => b58[ri(0, b58.length - 1)]).join('');
  const settlements = [];
  for (let i = 0; i < 17; i++) {
    const ts = NOW - (i * 1.7 + 0.2) * DAY, usdt = ri(8, 60) * 100, cl = wpick(clients, [6, 3, 2]);
    const st = i === 0 ? 'new' : i === 1 ? 'inprogress' : 'success';
    settlements.push({
      id: 'ST' + (5100 - i), status: st, amount: Math.round(usdt * 90.2), usdt, wallet: addr(), created: ts, added: ts + 60e3,
      completed: st === 'success' ? ts + ri(1, 5) * HOUR : null, description: pick(['Weekly payout', 'Manual request', 'Treasury sweep', '']),
      client: cl.name, tags: [pick(['weekly', 'manual', 'priority', 'treasury'])]
    });
  }

  // ---- invoices, referrals, users ----
  const invoices = [];
  for (let i = 0; i < 14; i++) {
    const tr = traders[i % traders.length], ts = NOW - ri(0, 25) * DAY - ri(0, 20) * HOUR;
    const st = i < 2 ? 'new' : i < 4 ? 'pending' : 'success';
    invoices.push({
      id: 'INV' + (2200 - i), trader: tr.handle, amount: ri(5, 90) * 100, status: st, wallet: addr(), created: ts,
      completed: st === 'success' ? ts + ri(1, 20) * HOUR : null, traderComment: pick(['Please settle', '', 'Weekly invoice', '']), adminComment: st === 'success' ? 'Paid' : ''
    });
  }
  const referrals = [
    { id: 1, referrer: 'aarav', referee: 'ishita', commission: 5, type: 'Lifetime', enabled: true, created: NOW - 90 * DAY },
    { id: 2, referrer: 'diya', referee: 'vihaan', commission: 3, type: 'One-time', enabled: true, created: NOW - 60 * DAY },
    { id: 3, referrer: 'kabir', referee: 'anaya', commission: 4, type: 'Limited', enabled: false, created: NOW - 33 * DAY },
    { id: 4, referrer: 'meera', referee: 'sara', commission: 5, type: 'Lifetime', enabled: true, created: NOW - 12 * DAY }
  ];
  const users = [
    { id: 1, username: 'admin', status: 'active', group: 'Admin' },
    { id: 2, username: 'ops.lead', status: 'active', group: 'Operator' },
    { id: 3, username: 'support.1', status: 'active', group: 'Support' },
    { id: 4, username: 'finance', status: 'active', group: 'Finance' },
    { id: 5, username: 'audit.view', status: 'paused', group: 'Viewer' }
  ];

  FP.db = { clients, traders, banks, accounts, tx, txPostbacks, withdrawals, wdPostbacks, settlements, invoices, referrals, users, rate };
  FP.activeAccountsFor = activeAccountsFor;
  FP.DAY = DAY; FP.HOUR = HOUR; FP.midnight = midnight;
  FP.nextId = { tx: () => 'TX' + (txSeq++) };

  // ---- ranges, stats, series ----
  FP.bounds = function (key) {
    const m = midnight(Date.now());
    return key === 'today' ? [m, Infinity] : key === 'yesterday' ? [m - DAY, m] : key === '7d' ? [m - 6 * DAY, Infinity] : [m - 29 * DAY, Infinity];
  };
  FP.inRange = function (arr, key, client, field) {
    const [s, e] = FP.bounds(key); field = field || 'created';
    return arr.filter(x => x[field] >= s && x[field] < e && (client === 'all' || !x.client || x.client === client));
  };
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
  const clientBy = name => clients.find(c => c.name === name) || clients[0];

  FP.stats = function (key, client) {
    const T = FP.inRange(tx, key, client), W = FP.inRange(withdrawals, key, client), S = FP.inRange(settlements, key, client);
    const ok = T.filter(x => x.status === 'success');
    const amount = sum(ok, x => x.amount), usdt = sum(ok, x => x.usdt), comm = sum(ok, x => x.commission);
    const fees = sum(ok, x => x.amount * clientBy(x.client).payin / 100);
    const wok = W.filter(x => x.status === 'success');
    const wamount = sum(W, x => x.amount);
    return {
      p: {
        activated: ok.length, total: T.length, rate: T.length ? ok.length / T.length * 100 : 0, amount, usdt, commission: comm,
        avgComm: ok.length ? sum(ok, x => x.commissionPct) / ok.length : 0, fees, net: amount - fees, avg: ok.length ? amount / ok.length : 0,
        pending: T.filter(x => x.status === 'pending').length, nonActivated: T.length - ok.length,
        fake: T.filter(x => x.fake).length, nonPaid: T.filter(x => x.status === 'nonpaid').length, failed: T.filter(x => x.status === 'failed').length
      },
      w: {
        total: W.length, success: wok.length, pending: W.filter(x => x.status === 'pending').length,
        inprogress: W.filter(x => x.status === 'inprogress').length, failed: W.filter(x => x.status === 'failed').length,
        amount: wamount, successAmount: sum(wok, x => x.amount), usdt: sum(W, x => x.usdt),
        commission: sum(wok, x => x.amount * clientBy(x.client).payout / 100 / rate.market)
      },
      s: {
        pending: S.filter(x => x.status !== 'success').length, completed: S.filter(x => x.status === 'success').length, failed: 0,
        requested: sum(S, x => x.amount), settled: sum(S.filter(x => x.status === 'success'), x => x.usdt)
      },
      f: {
        platform: comm, fees, net: amount - fees, avg: ok.length ? amount / ok.length : 0, market: rate.market, buy: rate.buy,
        traders: traders.filter(t => t.status === 'active').length
      }
    };
  };

  FP.series = function (key, client) {
    const T = FP.inRange(tx, key, client), hourly = key === 'today' || key === 'yesterday';
    const [start] = FP.bounds(key);
    const n = hourly ? (key === 'today' ? new Date().getHours() + 1 : 24) : (key === '7d' ? 7 : 30);
    const labels = [], total = Array(n).fill(0), success = Array(n).fill(0), usdt = Array(n).fill(0);
    const loc = FP.lang === 'ru' ? 'ru-RU' : 'en-GB';
    for (let i = 0; i < n; i++) {
      labels.push(hourly ? String(i).padStart(2, '0') + ':00' : new Date(start + i * DAY + 3 * HOUR).toLocaleDateString(loc, { day: 'numeric', month: 'short' }));
    }
    T.forEach(x => {
      const i = hourly ? new Date(x.created).getHours() : Math.floor((midnight(x.created) - start) / DAY);
      if (i < 0 || i >= n) return;
      total[i]++; if (x.status === 'success') { success[i]++; usdt[i] += x.usdt; }
    });
    const hours = Array(24).fill(0);
    T.forEach(x => { hours[new Date(x.created).getHours()]++; });
    return { labels, total, success, usdt, hours, hourly };
  };

  FP.statusCounts = function (key, client) {
    const T = FP.inRange(tx, key, client), W = FP.inRange(withdrawals, key, client);
    const c = (arr, s) => arr.filter(x => x.status === s).length;
    return {
      tx: [['success', c(T, 'success')], ['pending', c(T, 'pending')], ['failed', c(T, 'failed')], ['nonpaid', c(T, 'nonpaid')]],
      wd: [['success', c(W, 'success')], ['pending', c(W, 'pending')], ['inprogress', c(W, 'inprogress')], ['failed', c(W, 'failed')]]
    };
  };

  // ---- live engine: new pending drops arrive, then settle ----
  FP.live = { on: true };
  function spawn() {
    const acc = pick(accounts.filter(a => a.status === 'active')), cl = wpick(clients, [6, 3, 2]);
    const tr = traders.find(t => t.id === acc.traderId), amount = pick(amounts);
    const t = {
      id: FP.nextId.tx(), status: 'pending', wallet: acc.pay, parsing: acc.parsing ? 'auto' : 'manual', bank: acc.bank,
      created: Date.now(), activated: null, amount, rate: rate.market, usdt: amount / rate.market, type: 'Payin',
      clientUser: 'user_' + ri(1000, 9999), trader: tr.handle, traderId: tr.id, commission: 0, commissionPct: tr.commission, client: cl.name, fake: false
    };
    tx.unshift(t);
    FP.bus.emit('tx:new', t);
    setTimeout(() => settle(t), ri(4500, 9500));
  }
  function settle(t) {
    const st = wpick(['success', 'failed', 'nonpaid'], [78, 9, 13]);
    t.status = st;
    if (st === 'success') { t.activated = Date.now(); t.commission = t.usdt * t.commissionPct / 100; }
    FP.bus.emit('tx:update', t);
  }
  tx.filter(t => t.status === 'pending').forEach(t => setTimeout(() => settle(t), ri(3000, 12000)));
  (function loop() {
    if (FP.live.on) spawn();
    setTimeout(loop, ri(2600, 4600));
  })();
  setInterval(() => {
    rate.market = +(rate.market + rnd(-0.06, 0.06)).toFixed(2);
    rate.history.push(rate.market); rate.history.shift();
    FP.bus.emit('rate', rate.market);
  }, 5000);
})();
