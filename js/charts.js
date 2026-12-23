/* Charts: smooth area/line chart, bar chart, sparkline and stacked status bar. Hand-drawn SVG, responsive, hover tooltips. */
window.FP = window.FP || {};
(function () {
  const esc = s => FP.esc(s);
  let uid = 0;

  // monotone cubic path: smooth, never overshoots the data
  function monotone(p) {
    const n = p.length;
    if (n === 0) return '';
    if (n === 1) return 'M' + p[0][0] + ',' + p[0][1];
    const dx = [], m = [], tg = [];
    for (let i = 0; i < n - 1; i++) { dx[i] = p[i + 1][0] - p[i][0]; m[i] = (p[i + 1][1] - p[i][1]) / (dx[i] || 1); }
    tg[0] = m[0]; tg[n - 1] = m[n - 2];
    for (let i = 1; i < n - 1; i++) tg[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
    for (let i = 0; i < n - 1; i++) {
      if (m[i] === 0) { tg[i] = 0; tg[i + 1] = 0; continue; }
      const a = tg[i] / m[i], b = tg[i + 1] / m[i], s = a * a + b * b;
      if (s > 9) { const k = 3 / Math.sqrt(s); tg[i] = k * a * m[i]; tg[i + 1] = k * b * m[i]; }
    }
    let d = 'M' + p[0][0] + ',' + p[0][1];
    for (let i = 0; i < n - 1; i++) {
      d += ' C' + (p[i][0] + dx[i] / 3) + ',' + (p[i][1] + tg[i] * dx[i] / 3) + ' ' + (p[i + 1][0] - dx[i] / 3) + ',' + (p[i + 1][1] - tg[i + 1] * dx[i] / 3) + ' ' + p[i + 1][0] + ',' + p[i + 1][1];
    }
    return d;
  }
  FP.smoothPath = monotone;

  // one pointer update per frame, however fast the mouse reports
  function onMove(el, fn) {
    let pending = false, last = null;
    el.addEventListener('pointermove', e => { last = e; if (pending) return; pending = true; requestAnimationFrame(() => { pending = false; fn(last); }); });
  }

  function niceScale(v, floor) {
    v = Math.max(v, floor || 1);
    const raw = v / 4, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
    const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
    return { step, max: step * Math.ceil(v / step) };
  }
  const abbr = n => n >= 1e6 ? +(n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? +(n / 1e3).toFixed(1) + 'k' : String(Math.round(n * 10) / 10);

  FP.sparkSvg = function (v) {
    if (!v || v.length < 2) return '';
    const w = 100, h = 28, max = Math.max.apply(null, v), min = Math.min.apply(null, v), rng = max - min || 1;
    const pts = v.map((x, i) => [i / (v.length - 1) * w, h - 3 - (x - min) / rng * (h - 6)]);
    const line = monotone(pts);
    return '<svg class="spark" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true"><path d="' + line + ' L100,28 L0,28 Z" fill="var(--cbg)" opacity=".85"/><path d="' + line + '" fill="none" stroke="var(--cfg)" stroke-width="1.8" vector-effect="non-scaling-stroke" stroke-linecap="round"/></svg>';
  };

  function frame(el, legend) {
    el.innerHTML = (legend || '') + '<div class="chart"><div class="plot"></div><div class="tip"></div></div>';
    return { plot: el.querySelector('.plot'), tip: el.querySelector('.tip'), box: el.querySelector('.chart') };
  }
  function placeTip(tip, box, x, y, html) {
    tip.innerHTML = html; tip.classList.add('on');
    const w = tip.offsetWidth, h = tip.offsetHeight, bw = box.clientWidth;
    let left = x + 14; if (left + w > bw) left = x - w - 14;
    tip.style.left = Math.max(0, left) + 'px'; tip.style.top = Math.max(0, y - h - 10) + 'px';
  }

  // series: [{name, color, values, area?, fmt?}]
  FP.lineChart = function (el, o) {
    const legend = '<div class="legend">' + o.series.map(s => '<span style="--c:' + s.color + '"><i></i>' + esc(s.name) + '</span>').join('') + '</div>';
    const fr = frame(el, legend), id = 'g' + (++uid);
    const draw = () => {
      const W = Math.max(240, fr.box.clientWidth), H = o.height || 250, m = { l: 44, r: 14, t: 12, b: 28 };
      const iw = W - m.l - m.r, ih = H - m.t - m.b, n = o.labels.length;
      const all = [].concat.apply([], o.series.map(s => s.values));
      let sc;
      if (o.zoom) { // zoomed axis for values far from zero, such as an exchange rate
        const lo = Math.min.apply(null, all), hi = Math.max.apply(null, all), pad = (hi - lo) * .25 || .1, st = niceScale(hi - lo + 2 * pad, 1e-6).step;
        sc = { step: st, min: Math.floor((lo - pad) / st) * st, max: Math.ceil((hi + pad) / st) * st };
      } else { const nn = niceScale(Math.max.apply(null, [1].concat(all))); sc = { step: nn.step, min: 0, max: nn.max }; }
      const yf = o.yFmt || abbr;
      const x = i => m.l + (n <= 1 ? iw / 2 : i / (n - 1) * iw), y = v => m.t + ih - (v - sc.min) / (sc.max - sc.min) * ih;
      let g = '';
      for (let v = sc.min; v <= sc.max + sc.step * 1e-6; v += sc.step) g += '<line class="gl" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text x="' + (m.l - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + yf(v) + '</text>';
      const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(iw / 64))));
      o.labels.forEach((l, i) => { if (i % every === 0 || i === n - 1 && (n - 1) % every === 0) g += '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="' + (i === 0 ? 'start' : 'middle') + '">' + esc(l) + '</text>'; });
      let defs = '<defs>', paths = '';
      o.series.forEach((s, k) => {
        const pts = s.values.map((v, i) => [x(i), y(v)]), line = monotone(pts);
        defs += '<linearGradient id="' + id + k + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + s.color + '" stop-opacity="' + (s.area || .28) + '"/><stop offset="1" stop-color="' + s.color + '" stop-opacity="0"/></linearGradient>';
        if (n > 1) paths += '<path d="' + line + ' L' + x(n - 1) + ',' + y(sc.min) + ' L' + x(0) + ',' + y(sc.min) + ' Z" fill="url(#' + id + k + ')"/>';
        paths += '<path d="' + line + '" fill="none" stroke="' + s.color + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
        const lp = pts[pts.length - 1]; if (lp) paths += '<circle cx="' + lp[0] + '" cy="' + lp[1] + '" r="4.5" fill="' + s.color + '" stroke="var(--surface-solid)" stroke-width="2"/>';
      });
      fr.plot.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(o.label || '') + '">' + defs + '</defs>' + g + paths +
        '<line class="cross" x1="0" x2="0" y1="' + m.t + '" y2="' + (m.t + ih) + '" style="display:none"/><g class="dots"></g><rect x="' + m.l + '" y="' + m.t + '" width="' + iw + '" height="' + ih + '" fill="transparent"/></svg>';
      const svg = fr.plot.firstChild, cross = svg.querySelector('.cross'), dots = svg.querySelector('.dots'), hit = svg.querySelector('rect');
      onMove(hit, e => {
        const r = svg.getBoundingClientRect(), px = e.clientX - r.left;
        const i = Math.max(0, Math.min(n - 1, Math.round((px - m.l) / iw * (n - 1))));
        cross.style.display = ''; cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i));
        dots.innerHTML = o.series.map(s => '<circle cx="' + x(i) + '" cy="' + y(s.values[i]) + '" r="5" fill="' + s.color + '" stroke="var(--surface-solid)" stroke-width="2"/>').join('');
        placeTip(fr.tip, fr.box, x(i), Math.min.apply(null, o.series.map(s => y(s.values[i]))),
          '<b>' + esc(o.labels[i]) + '</b>' + o.series.map(s => '<div class="r"><i style="background:' + s.color + '"></i>' + esc(s.name) + ' <b style="margin:0 0 0 auto;padding-left:12px">' + (s.fmt || FP.fmt.int)(s.values[i]) + '</b></div>').join(''));
      });
      hit.addEventListener('pointerleave', () => { cross.style.display = 'none'; dots.innerHTML = ''; fr.tip.classList.remove('on'); });
    };
    draw();
    if (window.ResizeObserver) { let w0 = fr.box.clientWidth; new ResizeObserver(() => { const w = fr.box.clientWidth; if (Math.abs(w - w0) > 1) { w0 = w; draw(); } }).observe(fr.box); }
  };

  FP.barChart = function (el, o) {
    const fr = frame(el, ''), color = o.color || 'var(--chart-1)', dim = o.dim || 'var(--chart-2)';
    const draw = () => {
      const W = Math.max(240, fr.box.clientWidth), H = o.height || 220, m = { l: 44, r: 8, t: 12, b: 28 };
      const iw = W - m.l - m.r, ih = H - m.t - m.b, n = o.labels.length, band = iw / n, bw = Math.min(28, band * .62);
      const sc = niceScale(Math.max.apply(null, [1].concat(o.values))), y = v => m.t + ih - v / sc.max * ih;
      let g = '';
      for (let v = 0; v <= sc.max + 1e-9; v += sc.step) g += '<line class="gl" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text x="' + (m.l - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + abbr(v) + '</text>';
      const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(iw / 52))));
      let bars = '';
      o.values.forEach((v, i) => {
        const cx = m.l + band * i + band / 2, h = Math.max(v > 0 ? 3 : 0, ih * v / sc.max), x0 = cx - bw / 2, y0 = m.t + ih - h, r = Math.min(5, bw / 2, h);
        if (i % every === 0) g += '<text x="' + cx + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(o.labels[i]) + '</text>';
        if (h > 0) bars += '<path data-i="' + i + '" d="M' + x0 + ',' + (m.t + ih) + 'V' + (y0 + r) + 'Q' + x0 + ',' + y0 + ' ' + (x0 + r) + ',' + y0 + 'H' + (x0 + bw - r) + 'Q' + (x0 + bw) + ',' + y0 + ' ' + (x0 + bw) + ',' + (y0 + r) + 'V' + (m.t + ih) + 'Z" fill="' + (o.hi === i || o.hi == null ? color : dim) + '" style="transition:opacity .2s,transform .5s cubic-bezier(.34,1.5,.64,1);transform-origin:' + cx + 'px ' + (m.t + ih) + 'px"/>';
      });
      fr.plot.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(o.label || '') + '">' + g + bars + '<rect x="' + m.l + '" y="' + m.t + '" width="' + iw + '" height="' + ih + '" fill="transparent"/></svg>';
      const svg = fr.plot.firstChild, hit = svg.querySelector('rect:last-of-type');
      let last = -1;
      onMove(hit, e => {
        const r = svg.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.floor((e.clientX - r.left - m.l) / band)));
        if (i !== last) { svg.querySelectorAll('path[data-i]').forEach(p => { const on = +p.dataset.i === i; p.style.opacity = on ? 1 : .45; p.style.transform = on ? 'scaleY(1.04)' : ''; }); last = i; }
        placeTip(fr.tip, fr.box, m.l + band * i + band / 2, y(o.values[i]), '<b>' + esc(o.labels[i]) + '</b><div class="r"><i style="background:' + color + '"></i>' + esc(o.name || '') + ' <b style="margin:0 0 0 auto;padding-left:12px">' + (o.fmt || FP.fmt.int)(o.values[i]) + '</b></div>');
      });
      hit.addEventListener('pointerleave', () => { last = -1; svg.querySelectorAll('path[data-i]').forEach(p => { p.style.opacity = ''; p.style.transform = ''; }); fr.tip.classList.remove('on'); });
    };
    draw();
    if (window.ResizeObserver) { let w0 = fr.box.clientWidth; new ResizeObserver(() => { const w = fr.box.clientWidth; if (Math.abs(w - w0) > 1) { w0 = w; draw(); } }).observe(fr.box); }
  };

  // stacked status bar with a legend that carries counts and shares
  FP.stackHTML = function (title, segs) {
    const total = segs.reduce((a, s) => a + s[1], 0), t = FP.t;
    const bar = total ? segs.filter(s => s[1] > 0).map(s => '<i data-tone="' + FP.statusTone(s[0]) + '" style="flex:' + s[1] + '" title="' + esc(t(FP.statusLabel(s[0]))) + ': ' + FP.fmt.int(s[1]) + '"></i>').join('') : '<i data-tone="mute" style="flex:1"></i>';
    const leg = segs.map(s => '<div data-tone="' + FP.statusTone(s[0]) + '"><i></i>' + esc(t(FP.statusLabel(s[0]))) + '<b>' + FP.fmt.int(s[1]) + '</b><em>' + (total ? Math.round(s[1] / total * 100) : 0) + '%</em></div>').join('');
    return '<div class="brk-t">' + esc(t(title)) + '</div><div class="stack">' + bar + '</div><div class="brk">' + leg + '</div>';
  };
})();
