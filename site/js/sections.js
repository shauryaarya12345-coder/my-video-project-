/* TO DIRECT · section interactions: fog, route, radar, Rule of 72, quiz, time machine, sandbox, tabs, curriculum, join */
(function () {
  'use strict';
  const TD = window.TD; if (!TD) return;
  const { $, $$, S, subs, reduced } = TD;
  const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const guard = (name, fn) => { try { fn(); } catch (e) { console.warn('[td] ' + name + ' disabled', e); } };
  const inView = el => { const r = el.getBoundingClientRect(); return r.bottom > -100 && r.top < S.vh + 100; };

  /* range fill */
  const fill = r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%');
  $$('input[type=range]').forEach(r => { fill(r); r.addEventListener('input', () => fill(r)); });

  /* preview-only buttons (honest) */
  $$('[data-preview]').forEach(b => b.addEventListener('click', () => TD.toast('Preview', b.dataset.preview + ' is not connected in this preview')));

  /* hidden flag */
  guard('flag', () => {
    const f = $('#flag');
    if (TD.G.done.flag) f.classList.add('got');
    f.addEventListener('click', () => { if (TD.complete('flag')) f.classList.add('got'); });
  });

  /* ── 02 FOG ───────────────────────────────────────────── */
  guard('fog', () => {
    const sec = $('#fork'), r = $('#clarity'), out = $('#clarity-out');
    const set = v => { sec.style.setProperty('--c', (v / 100).toFixed(3)); out.textContent = Math.round(v) + '%'; };
    r.addEventListener('input', () => { set(+r.value); if (+r.value >= 95) TD.complete('fog'); });
    set(0);
    // one-time hint: the fog breathes to show it can be moved
    if (!reduced && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => {
        if (!es[0].isIntersecting) return; io.disconnect();
        const t0 = performance.now();
        const hint = now => {
          const k = (now - t0) / 1600; if (k >= 1 || r.dataset.touched) { subs.delete(hint); if (!r.dataset.touched) { r.value = 0; set(0); fill(r); } return; }
          const v = Math.sin(k * Math.PI) * 28; r.value = v; set(v); fill(r);
        };
        setTimeout(() => subs.add(hint), 500);
      }, { threshold: .5 });
      io.observe(r);
      r.addEventListener('pointerdown', () => { r.dataset.touched = 1; }, { once: true });
      r.addEventListener('keydown', () => { r.dataset.touched = 1; }, { once: true });
    }
  });

  /* ── 03 ROUTE (pinned horizontal) ─────────────────────── */
  guard('route', () => {
    const route = $('#route'), track = $('#track'), vp = $('.route__viewport', route), svg = $('#trail');
    const base = $('#trail-base'), done = $('#trail-done'), hiker = $('#hiker');
    const camps = $$('.camp', track), dots = $$('#route-dots li'), stageEl = $('#route-stage'), bar = $('#route-bar');
    const names = ['Base camp', 'Assess', 'Learn', 'Test', 'Practise'];
    let dist = 0, top = 0, len = 1, centers = [], lastP = -1;
    if (reduced) { route.classList.add('on'); return; }

    function layout() {
      route.style.height = '';
      const tw = track.scrollWidth, vw = vp.clientWidth, h = vp.clientHeight;
      dist = Math.max(0, tw - vw);
      route.style.height = (dist + innerHeight) + 'px';
      top = route.getBoundingClientRect().top + scrollY;
      // trail threads through the gaps between camps, alternating high / low
      const pts = [[0, h * .5]];
      centers = camps.map(c => c.offsetLeft + c.offsetWidth / 2);
      camps.forEach((c, i) => { if (i < camps.length - 1) { const n = camps[i + 1]; pts.push([(c.offsetLeft + c.offsetWidth + n.offsetLeft) / 2, i % 2 ? h * .82 : h * .18]); } });
      pts.push([tw - 40, h * .5]);
      let d = `M${pts[0][0]},${pts[0][1]}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
        d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
      }
      svg.setAttribute('width', tw); svg.setAttribute('height', h); svg.setAttribute('viewBox', `0 0 ${tw} ${h}`);
      base.setAttribute('d', d); done.setAttribute('d', d);
      len = done.getTotalLength() || 1;
      lastP = -1;
    }
    layout();
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 150); });
    if (document.fonts) document.fonts.ready.then(layout);
    addEventListener('load', layout);

    subs.add(() => {
      if (!inView(route)) return;
      const p = dist ? clamp((S.y - top) / dist, 0, 1) : 0;
      if (Math.abs(p - lastP) < 0.0002) return; lastP = p;
      const x = -p * dist;
      track.style.transform = `translate3d(${x}px,0,0)`;
      const L = p * len, pt = done.getPointAtLength(L);
      done.style.strokeDasharray = `${L} ${len}`;
      hiker.setAttribute('transform', `translate(${pt.x},${pt.y})`);
      // nearest camp to screen centre
      const mid = -x + vp.clientWidth / 2; let best = 0, bd = 1e9;
      centers.forEach((c, i) => { const dd = Math.abs(c - mid); if (dd < bd) { bd = dd; best = i; } });
      dots.forEach((d, i) => d.classList.toggle('on', i === best));
      stageEl.textContent = names[best]; bar.style.width = (p * 100) + '%';
      if (p > .7) route.classList.add('on');
      if (p > .985) TD.complete('route');
    });
  });

  /* radar (Assess) */
  guard('radar', () => {
    const poly = $('#radar-poly'), score = $('#radar-score'), ins = $$('.radar__ctl input');
    const ang = [-90, 30, 150].map(a => a * Math.PI / 180);
    const draw = () => {
      const v = ins.map(i => +i.value);
      poly.setAttribute('points', v.map((x, i) => `${(Math.cos(ang[i]) * x / 5 * 80).toFixed(1)},${(Math.sin(ang[i]) * x / 5 * 80).toFixed(1)}`).join(' '));
      score.textContent = Math.round(v.reduce((a, b) => a + b, 0) / 15 * 100);
    };
    ins.forEach(i => i.addEventListener('input', draw)); draw();
  });

  /* Rule of 72 ladder (Learn) */
  guard('ladder', () => {
    const lad = $('#ladder'), inp = $('#ladder-in'), rO = $('#ladder-rate'), yO = $('#ladder-yrs');
    const yrs = [0, 6, 12, 18, 24, 30, 36];
    lad.innerHTML = yrs.map(y => `<span><small></small></span>`).join('');
    const bars = $$('span', lad), maxLog = Math.log(Math.pow(1.18, 36));
    const draw = () => {
      const r = +inp.value; rO.textContent = r; yO.textContent = (72 / r).toFixed(1);
      bars.forEach((b, i) => { const m = Math.pow(1 + r / 100, yrs[i]); b.style.height = (6 + Math.log(m) / maxLog * 94) + '%'; b.firstChild.textContent = '×' + (m < 10 ? m.toFixed(1) : Math.round(m)); });
    };
    inp.addEventListener('input', draw); draw();
  });

  /* quiz (Test) with misconception tag */
  guard('quiz', () => {
    const fb = $('#quiz-fb');
    $$('#quiz [data-ans]').forEach(b => b.addEventListener('click', () => {
      const ok = b.dataset.ans === 'b';
      b.classList.add(ok ? 'ok' : 'no');
      fb.innerHTML = ok
        ? 'Exactly. Real growth ≈ (1.07 ÷ 1.06) − 1 ≈ <b>0.9%</b> a year, and tax on the interest shrinks it further. Logged to your Understanding Tracker.'
        : `<span class="tag">Misconception · nominal vs real</span>${b.dataset.ans === 'a' ? 'That is the number on the FD receipt, not what your money can buy.' : 'Inflation subtracts from growth; it never adds to it.'} Try again.`;
      TD.complete('quiz');
    }));
  });

  /* ── 04 TIME MACHINE ──────────────────────────────────── */
  guard('lab', () => {
    const cv = $('#lab-canvas'), cx = cv.getContext('2d');
    const rate = $('#in-rate'), inf = $('#in-inf'), yrs = $('#in-yrs');
    const o = { rate: $('#o-rate'), inf: $('#o-inf'), yrs: $('#o-yrs') };
    const P0 = 10000; let touched = false;
    let shown = null, target = null, dirty = true;
    function compute() {
      const r = +rate.value / 100, i = +inf.value / 100, y = +yrs.value, tax = +($('input[name=tax]:checked') || { value: 30 }).value / 100;
      const rEff = r * (1 - tax);
      const nom = [], real = [];
      for (let t = 0; t <= y; t++) { const n = P0 * Math.pow(1 + rEff, t); nom.push(n); real.push(n / Math.pow(1 + i, t)); }
      const rg = (1 + rEff) / (1 + i) - 1;
      o.rate.textContent = rate.value + '%'; o.inf.textContent = inf.value + '%'; o.yrs.textContent = y;
      $('#lab-nom').textContent = inr(nom[y]); $('#lab-real').textContent = inr(real[y]);
      $('#lab-rg').textContent = (rg * 100).toFixed(2) + '%';
      $('#lab-dbl').textContent = rEff > 0 ? (72 / (rEff * 100)).toFixed(1) + ' yrs' : 'never';
      const v = $('#lab-verdict');
      if (rg < 0) { v.className = 'verdict bad'; v.innerHTML = `<b>Shrinking quietly.</b>Your ₹10,000 becomes ${inr(nom[y])}, but it buys only what ${inr(real[y])} buys today.`; if (touched) TD.complete('lab'); }
      else { v.className = 'verdict good'; v.innerHTML = `<b>Real growth.</b>After tax and inflation you are ahead by about ${(rg * 100).toFixed(1)}% a year.`; }
      target = { nom, real, y }; if (!shown || shown.y !== y) shown = { nom: nom.map(() => P0), real: real.map(() => P0), y };
      dirty = true;
    }
    function size() { const dpr = Math.min(2, devicePixelRatio || 1); const w = cv.clientWidth || 600; cv.width = w * dpr; cv.height = w * 480 / 900 * dpr; dirty = true; }
    function draw() {
      const dpr = cv.width / (cv.clientWidth || 1), W = cv.width / dpr, H = cv.height / dpr;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
      const padL = 64, padB = 28, padT = 12, padR = 10, y = shown.y;
      const maxV = Math.max(P0 * 1.25, ...target.nom) * 1.08;
      const X = t => padL + (W - padL - padR) * (y ? t / y : 0), Y = v => H - padB - (H - padB - padT) * (v / maxV);
      const ink = getComputedStyle(document.documentElement).getPropertyValue('--ink') || '#0B1E3F';
      cx.font = '11px "DM Mono", monospace'; cx.fillStyle = ink; cx.globalAlpha = .6; cx.strokeStyle = ink;
      for (let g = 0; g <= 4; g++) { const v = maxV * g / 4, yy = Y(v); cx.globalAlpha = .12; cx.beginPath(); cx.moveTo(padL, yy); cx.lineTo(W - padR, yy); cx.stroke(); cx.globalAlpha = .6; cx.fillText(inr(v), 0, yy + 4); }
      cx.fillText('yr 0', padL, H - 8); cx.textAlign = 'right'; cx.fillText('yr ' + y, W - padR, H - 8); cx.textAlign = 'left';
      cx.globalAlpha = 1;
      // principal
      cx.setLineDash([5, 5]); cx.strokeStyle = '#5D636B'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(X(0), Y(P0)); cx.lineTo(X(y), Y(P0)); cx.stroke(); cx.setLineDash([]);
      const line = (arr, col, fillA) => {
        cx.beginPath(); arr.forEach((v, t) => t ? cx.lineTo(X(t), Y(v)) : cx.moveTo(X(t), Y(v)));
        cx.strokeStyle = col; cx.lineWidth = 3; cx.lineJoin = 'round'; cx.stroke();
        if (fillA) { cx.lineTo(X(y), Y(0)); cx.lineTo(X(0), Y(0)); cx.closePath(); cx.globalAlpha = fillA; cx.fillStyle = col; cx.fill(); cx.globalAlpha = 1; }
      };
      line(shown.nom, '#1F5FD6', .08); line(shown.real, '#FF7A1A', 0);
      const ly = shown.real[y]; cx.fillStyle = '#FF7A1A'; cx.beginPath(); cx.arc(X(y), Y(ly), 5, 0, 7); cx.fill();
    }
    [rate, inf, yrs].forEach(el => el.addEventListener('input', () => { touched = true; compute(); }));
    $$('input[name=tax]').forEach(el => el.addEventListener('change', () => { touched = true; compute(); }));
    size(); compute();
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 150); });
    subs.add((_, dt) => {
      if (!dirty || !inView(cv)) return;
      const k = reduced ? 1 : 1 - Math.pow(0.0001, dt / 1000 * 1.5);
      let moving = false;
      ['nom', 'real'].forEach(key => shown[key].forEach((v, i) => { const d = target[key][i] - v; if (Math.abs(d) > 1) { shown[key][i] += d * k; moving = true; } else shown[key][i] = target[key][i]; }));
      draw(); if (!moving) dirty = false;
    });
  });

  /* ── 05 SANDBOX ───────────────────────────────────────── */
  guard('sandbox', () => {
    const NAMES = ['Nifty 50 Index Fund', 'Blue-chip stocks', 'Sovereign Gold Bonds', 'Liquid Fixed Deposit'];
    const UNITS = 20, UNIT = 500;
    const bar = $('#bar'), segs = $$('.seg', bar), hdls = $$('.hdl', bar), items = $$('#assets li');
    const b = [6, 10, 16]; // ₹3,000 / ₹2,000 / ₹3,000 / ₹2,000 → 50% equity, 50% defensive
    const alloc = () => [b[0], b[1] - b[0], b[2] - b[1], UNITS - b[2]].map(u => u * UNIT);
    function render() {
      const a = alloc();
      a.forEach((v, i) => {
        const pct = v / 100;
        segs[i].style.flexBasis = pct + '%';
        segs[i].firstChild.textContent = pct >= 10 ? pct + '%' : '';
        $('em', items[i]).textContent = v.toLocaleString('en-IN'); $('.pct', items[i]).textContent = pct + '%';
      });
      hdls.forEach((h, i) => {
        h.style.left = (b[i] / UNITS * 100) + '%';
        h.setAttribute('aria-valuenow', b[i] * UNIT);
        h.setAttribute('aria-valuetext', `${NAMES[i]} ${inr(a[i])}, ${NAMES[i + 1]} ${inr(a[i + 1])}`);
      });
      const eq = (a[0] + a[1]) / 100, df = 100 - eq, max = Math.max(...a), mi = a.indexOf(max);
      $('#g-eq').textContent = eq; $('#g-df').textContent = df;
      const g = $('#guard'), t = $('#guard-t'), d = $('#guard-d');
      if (max / 100 > 60) { g.className = 'guard warn'; t.textContent = 'Concentration alert'; d.textContent = `${NAMES[mi]} is ${max / 100}% of your capital. One bad stretch there hits the whole portfolio.`; }
      else if (eq > 80) { g.className = 'guard warn'; t.textContent = 'High equity tilt'; d.textContent = 'Over 80% in equities means bigger swings. Ask yourself how long you could leave this money alone.'; }
      else if (df >= 90) { g.className = 'guard warn'; t.textContent = 'Too timid for inflation?'; d.textContent = 'Mostly FD and gold is steady, but check it against inflation in the time machine.'; }
      else { g.className = 'guard ok'; t.textContent = 'Prudent diversification'; d.textContent = 'Complies with risk guardrails. No single asset dominates your ₹10,000.'; }
      resetTicks();
    }
    function move(i, u) { b[i] = clamp(u, i ? b[i - 1] : 0, i < 2 ? b[i + 1] : UNITS); render(); }
    hdls.forEach((h, i) => {
      h.addEventListener('pointerdown', e => { e.preventDefault(); h.setPointerCapture(e.pointerId); h.classList.add('drag'); });
      h.addEventListener('pointermove', e => { if (!h.hasPointerCapture(e.pointerId)) return; const r = bar.getBoundingClientRect(); const u = Math.round((e.clientX - r.left) / r.width * UNITS); if (u !== b[i]) move(i, u); });
      const end = () => h.classList.remove('drag');
      h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
      h.addEventListener('keydown', e => {
        const k = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
        if (k) { e.preventDefault(); move(i, b[i] + k); }
        else if (e.key === 'Home') { e.preventDefault(); move(i, 0); }
        else if (e.key === 'End') { e.preventDefault(); move(i, UNITS); }
      });
    });

    /* simulated ticks: random walk, per-asset volatility (clearly labelled simulated) */
    const cv = $('#tick-canvas'), cx = cv.getContext('2d');
    const VOL = [0.006, 0.008, 0.004, 0.00004], DRIFT = [0.0002, 0.0002, 0.0001, 0.00018];
    let vals = [], hist = [], lastTick = 0;
    function gauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
    function resetTicks() { vals = alloc().slice(); hist = [10000]; drawTicks(); }
    function sizeT() { const dpr = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth || 600; cv.width = w * dpr; cv.height = w * 200 / 640 * dpr; drawTicks(); }
    function drawTicks() {
      if (!cv.width) return;
      const dpr = cv.width / (cv.clientWidth || 1), W = cv.width / dpr, H = cv.height / dpr;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
      const lo = Math.min(9850, ...hist), hi = Math.max(10150, ...hist), N = 120;
      const X = i => W * i / (N - 1), Y = v => H - 10 - (H - 20) * (v - lo) / (hi - lo);
      cx.setLineDash([4, 6]); cx.strokeStyle = 'rgba(93,99,107,.6)'; cx.beginPath(); cx.moveTo(0, Y(10000)); cx.lineTo(W, Y(10000)); cx.stroke(); cx.setLineDash([]);
      const now = hist[hist.length - 1], col = now >= 10000 ? '#1F9D6B' : '#FF7A1A';
      cx.beginPath(); hist.forEach((v, i) => i ? cx.lineTo(X(i), Y(v)) : cx.moveTo(X(i), Y(v)));
      cx.strokeStyle = col; cx.lineWidth = 2.5; cx.lineJoin = 'round'; cx.stroke();
      cx.lineTo(X(hist.length - 1), H); cx.lineTo(0, H); cx.closePath(); cx.globalAlpha = .12; cx.fillStyle = col; cx.fill(); cx.globalAlpha = 1;
      cx.fillStyle = col; cx.beginPath(); cx.arc(X(hist.length - 1), Y(now), 4.5, 0, 7); cx.fill();
      $('#tick-v').textContent = inr(now);
      const ch = (now / 10000 - 1) * 100; const dEl = $('#tick-d'); dEl.textContent = (ch >= 0 ? '+' : '') + ch.toFixed(2) + '%'; dEl.style.color = now >= 10000 ? '#157A52' : '#C2410C';
    }
    subs.add(now => {
      if (reduced || now - lastTick < 450 || !inView(cv)) return; lastTick = now;
      vals = vals.map((v, i) => v * (1 + DRIFT[i] + VOL[i] * gauss()));
      hist.push(vals.reduce((a, c) => a + c, 0)); if (hist.length > 120) hist.shift();
      drawTicks();
    });
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(sizeT, 150); });

    /* stress scenarios (hypothetical shocks) */
    const SC = {
      sell: { s: [-0.20, -0.25, 0.06, 0.004], n: 'In a hypothetical equity sell-off' },
      infl: { s: [-0.08, -0.06, 0.10, 0.003], n: 'In a hypothetical inflation spike' },
      calm: { s: [0.10, 0.12, 0.03, 0.065], n: 'In a hypothetical calm year' }
    };
    const out = $('#scen-out');
    $$('[data-sc]').forEach(btn => btn.addEventListener('click', () => {
      $$('[data-sc]').forEach(x => x.setAttribute('aria-pressed', String(x === btn)));
      const sc = SC[btn.dataset.sc], a = alloc();
      const deltas = a.map((v, i) => v * sc.s[i]), end = 10000 + deltas.reduce((x, y) => x + y, 0);
      const worst = deltas.indexOf(Math.min(...deltas)), best = deltas.indexOf(Math.max(...deltas));
      const pct = (end / 10000 - 1) * 100;
      out.innerHTML = `${sc.n}, your ₹10,000 becomes <b>${inr(end)}</b> (${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%). Biggest drag: <b>${NAMES[worst]}</b>. Cushion: <b>${NAMES[best]}</b>.`;
    }));

    /* rationale lock */
    const why = $('#why'), lockBtn = $('#lock-btn'), note = $('#lock-note');
    why.addEventListener('input', () => { lockBtn.disabled = why.value.trim().length < 20; });
    lockBtn.addEventListener('click', () => {
      if (lockBtn.disabled) return;
      const a = alloc();
      note.textContent = `Locked: ${a.map((v, i) => NAMES[i].split(' ')[0] + ' ' + inr(v)).join(' · ')}. Logged to your tracker on this device (preview).`;
      TD.complete('lock');
    });

    sizeT(); render();
  });

  /* ── tabs (Finn capabilities + trailheads) ────────────── */
  function tabs(list, onSel) {
    const ts = $$('[role=tab]', list);
    const sel = t => {
      ts.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; });
      if (onSel) onSel(t);
    };
    ts.forEach((t, i) => {
      t.addEventListener('click', () => sel(t));
      t.addEventListener('keydown', e => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
        e.preventDefault(); const n = ts[(i + d + ts.length) % ts.length]; n.focus(); sel(n);
      });
    });
  }
  guard('caps', () => tabs($('.caps')));
  guard('who', () => tabs($('.who__tabs'), () => TD.complete('who')));

  /* ── curriculum ───────────────────────────────────────── */
  guard('topics', () => {
    const list = $('#topics');
    $$('.topic > button', list).forEach(btn => btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      document.getElementById(btn.getAttribute('aria-controls')).hidden = open;
      if (!open) TD.complete('topic');
    }));
    if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { list.classList.add('on'); io.disconnect(); } }, { threshold: .2 }); io.observe(list); }
    else list.classList.add('on');
  });

  /* ── join (never fakes a send) ────────────────────────── */
  guard('join', () => {
    const f = $('#join-form'), em = $('#email'), st = $('#join-status');
    f.addEventListener('submit', e => {
      e.preventDefault();
      const v = em.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { st.textContent = 'Please enter a valid email address.'; em.focus(); return; }
      if (TD.CONFIG.contactEmail) {
        location.href = `mailto:${TD.CONFIG.contactEmail}?subject=${encodeURIComponent('TO DIRECT early access')}&body=${encodeURIComponent('Please add me to TO DIRECT: ' + v)}`;
        st.textContent = 'Your email app is opening with the request ready to send.';
      } else {
        st.textContent = 'Preview build: sign-up is not connected yet, so your email was not sent anywhere.';
      }
    });
  });
})();
