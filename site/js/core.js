/* TO DIRECT v2 · core: one clock, state, gamification, router, shared UI. No dependencies. */
(function () {
  'use strict';
  const D = window.TDD;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const inr = (n, dp) => '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: dp || 0, maximumFractionDigits: dp == null ? 0 : dp });
  const mq = q => matchMedia(q).matches;
  const reduced = mq('(prefers-reduced-motion: reduce)');
  const fine = mq('(hover: hover) and (pointer: fine)');
  const cores = navigator.hardwareConcurrency || 4;
  const tier = reduced ? 0 : (cores >= 6 && fine ? 2 : 1);

  const TD = window.TD = { $, $$, esc, clamp, inr, reduced, fine, tier, D, subs: new Set(), P: { x: -999, y: -999, has: false, type: '' }, S: { y: 0, vh: innerHeight } };

  /* ---------- single rAF clock ---------- */
  function frame(now) { TD.subs.forEach(fn => { try { fn(now); } catch (e) { TD.subs.delete(fn); console.warn('[TD] task removed', e); } }); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);
  addEventListener('scroll', () => { TD.S.y = scrollY; }, { passive: true });
  addEventListener('resize', () => { TD.S.vh = innerHeight; }, { passive: true });
  addEventListener('pointermove', e => { TD.P.x = e.clientX; TD.P.y = e.clientY; TD.P.has = true; TD.P.type = e.pointerType; }, { passive: true });

  /* ---------- state (localStorage, demo learner "Govardhan" from the draft) ---------- */
  const KEY = 'todirect.state.v3';
  const today = () => new Date().toISOString().slice(0, 10);
  function seed() {
    return {
      v: 3, signedIn: false, onboarded: false, baselineDone: false, baselineScore: null,
      user: { name: 'Govardhan', email: 'govardhan@example.com', track: 'student', goal: 'Learn foundational investing & avoid costly rookie mistakes' },
      settings: { theme: 'light', rigor: 'standard', rationale: true, audio: true, srs: true, news: true },
      done: ['mf-1', 'mf-2', 'sc-1'], quiz: {}, streakRun: 0,
      mis: [{ t: 'Arithmetic Calculation Error', when: 'Yesterday', topic: 'Saving & Compounding' }],
      pf: { cash: 4500, h: { nifty50: { u: 15, avg: 245.5 }, liquid_fd: { u: 18, avg: 100 } },
        trades: [
          { id: 'nifty50', side: 'BUY', u: 15, px: 245.5, why: 'Core large cap diversification as recommended in Module 5.', when: 'Demo history' },
          { id: 'liquid_fd', side: 'BUY', u: 18, px: 100, why: 'Emergency liquidity cushion before adding higher volatility instruments.', when: 'Demo history' }] },
      xp: 0, quests: {}, badges: [], streak: 4, last: today(), seen: {}, chats: 0, apex: null,
      admin: { hidden: {} }, video: 400
    };
  }
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.v === 3) return Object.assign(seed(), s); } catch (e) { /* private mode or corrupt */ }
    return seed();
  }
  TD.state = load();
  if (TD.state.pal !== 2) { TD.state.pal = 2; TD.state.settings.theme = 'light'; } // bright palette: everyone starts in light
  TD.save = () => { try { localStorage.setItem(KEY, JSON.stringify(TD.state)); } catch (e) { /* quota / private */ } };
  TD.reset = () => { try { localStorage.removeItem(KEY); } catch (e) { } TD.state = seed(); TD.save(); };
  // daily streak
  (function () { const s = TD.state, t = today(); if (s.last !== t) { const diff = (new Date(t) - new Date(s.last)) / 864e5; s.streak = diff <= 1 ? s.streak + 1 : 1; s.last = t; TD.save(); } })();

  /* ---------- theme ---------- */
  const dark = matchMedia('(prefers-color-scheme: dark)');
  TD.applyTheme = () => { const t = TD.state.settings.theme; document.documentElement.setAttribute('data-mode', t === 'system' ? (dark.matches ? 'dark' : 'light') : t); TD.emit('theme'); };
  dark.addEventListener && dark.addEventListener('change', () => TD.state.settings.theme === 'system' && TD.applyTheme());

  /* ---------- tiny event bus ---------- */
  const bus = {};
  TD.on = (ev, fn) => { (bus[ev] = bus[ev] || new Set()).add(fn); return () => bus[ev].delete(fn); };
  TD.emit = (ev, d) => (bus[ev] || []).forEach(fn => { try { fn(d); } catch (e) { console.warn(e); } });

  /* ---------- learning metrics ---------- */
  TD.allLessons = D.TOPICS.flatMap(t => t.lessons);
  TD.lesson = id => TD.allLessons.find(l => l.id === id);
  TD.topic = id => D.TOPICS.find(t => t.id === id);
  TD.topicDone = t => t.lessons.filter(l => TD.state.done.includes(l.id)).length;
  TD.coursePct = () => Math.round(TD.state.done.length / TD.allLessons.length * 100);
  TD.mastery = () => { const s = TD.state; const passes = Object.values(s.quiz).filter(q => q.best >= 1).length; return clamp(42 + (s.done.length - 3) * 4 + passes * 3, 0, 100); };
  TD.nextLesson = () => TD.allLessons.find(l => !TD.state.done.includes(l.id)) || TD.allLessons[0];

  /* ---------- live sandbox prices (simulated random walk) ---------- */
  TD.px = {}; D.INSTRUMENTS.forEach(i => { TD.px[i.id] = { p: i.price, open: i.price / (1 + i.change / 100), hist: [] }; });
  (function warm() { D.INSTRUMENTS.forEach(i => { const x = TD.px[i.id]; let p = x.open; for (let k = 0; k < 40; k++) { p *= 1 + (Math.random() - .5) * i.vol * 2; x.hist.push(p); } x.hist.push(i.price); }); })();
  let lastTick = 0;
  TD.subs.add(now => {
    if (now - lastTick < 2600 || document.hidden) return; lastTick = now;
    D.INSTRUMENTS.forEach(i => { const x = TD.px[i.id]; x.prev = x.p; x.p = Math.max(1, x.p * (1 + (Math.random() - .49) * i.vol * 2)); x.hist.push(x.p); if (x.hist.length > 60) x.hist.shift(); });
    TD.emit('tick');
  });
  TD.chg = id => { const x = TD.px[id]; return (x.p / x.open - 1) * 100; };
  TD.pf = () => {
    const s = TD.state.pf; let inv = 0, cost = 0; const pos = [];
    Object.entries(s.h).forEach(([id, h]) => { if (!h.u) return; const v = h.u * TD.px[id].p; inv += v; cost += h.u * h.avg; pos.push({ id, u: h.u, avg: h.avg, v, ins: D.INSTRUMENTS.find(i => i.id === id) }); });
    const total = inv + s.cash; pos.forEach(p => { p.w = total ? p.v / total : 0; });
    return { cash: s.cash, inv, total, pnl: inv - cost, pos };
  };

  /* ---------- gamification ---------- */
  const LEVELS = [['Base Camp', 0], ['Foothills', 120], ['Ridge Line', 300], ['High Pass', 550], ['Summit', 900]];
  TD.LEVELS = LEVELS;
  TD.level = xp => { xp = xp == null ? TD.state.xp : xp; let i = 0; while (i < LEVELS.length - 1 && xp >= LEVELS[i + 1][1]) i++; const cur = LEVELS[i][1], nxt = LEVELS[i + 1] ? LEVELS[i + 1][1] : cur; return { i, n: i + 1, name: LEVELS[i][0], pct: nxt > cur ? (xp - cur) / (nxt - cur) : 1, toNext: nxt - xp, next: LEVELS[i + 1] && LEVELS[i + 1][0] }; };
  TD.QUESTS = [
    ['tour', 'Walk the 6-stage journey', 15], ['baseline', 'Finish the baseline diagnostic', 50], ['lesson', 'Complete a lesson', 40],
    ['quiz', 'Pass a concept check', 60], ['trade', 'Place a virtual trade with a rationale', 30], ['finn', 'Ask Finn a question', 15],
    ['calc', 'Run a playground calculator', 20], ['apex', 'Submit the Apex company report', 60], ['adaptive', 'Clear a live adaptive probe', 40]
  ];
  TD.award = (xp, title, sub) => {
    const s = TD.state, before = TD.level();
    s.xp += xp; TD.save(); TD.hud(true);
    toast(title || ('+' + xp + ' XP'), sub || ('+' + xp + ' XP'), '+' + xp);
    const after = TD.level();
    if (after.n > before.n) levelUp(after);
  };
  TD.quest = (id, extra) => {
    const q = TD.QUESTS.find(x => x[0] === id); if (!q || TD.state.quests[id]) return false;
    TD.state.quests[id] = Date.now(); TD.award(q[2], 'Quest cleared · ' + q[1], (extra ? extra + ' · ' : '') + '+' + q[2] + ' XP'); TD.chime('quest'); return true;
  };
  TD.badge = id => {
    const b = D.BADGES.find(x => x.id === id); if (!b || TD.state.badges.includes(id)) return;
    TD.state.badges.push(id); TD.save(); setTimeout(() => { toast('Badge unlocked · ' + b.title, b.description, '★'); TD.chime('badge'); TD.confetti(); }, 700);
  };
  TD.hud = bump => {
    const s = TD.state, L = TD.level();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('hud-lv', L.n); set('hud-name', L.name); set('hud-xp', s.xp); set('hud-streak', s.streak);
    const bar = document.getElementById('hud-bar'); if (bar) bar.style.width = Math.round(L.pct * 100) + '%';
    document.body.classList.toggle('has-xp', s.xp > 0 || s.signedIn);
    const hud = document.getElementById('hud'); if (hud) { if (bump && !reduced) { hud.classList.remove('bump'); void hud.offsetWidth; hud.classList.add('bump'); } }
  };

  /* toasts (queued so they never pile up) */
  const tq = []; let tBusy = false;
  function toast(title, sub, ic) { tq.push([title, sub, ic]); if (!tBusy) nextToast(); }
  function nextToast() {
    const it = tq.shift(); if (!it) { tBusy = false; return; } tBusy = true;
    const box = document.getElementById('toasts'); const el = document.createElement('div'); el.className = 'toast';
    el.innerHTML = '<span class="ic">' + esc(it[2] || '✓') + '</span><span>' + esc(it[0]) + (it[1] ? '<small>' + esc(it[1]) + '</small>' : '') + '</span>';
    box.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => { el.remove(); nextToast(); }, 380); }, tq.length ? 1700 : 2800);
  }
  TD.toast = toast;
  function levelUp(L) {
    const o = document.getElementById('levelup'); $('#levelup-name').textContent = L.name; $('#levelup-sub').textContent = 'Level ' + L.n + ' reached. The view gets better from here.';
    o.hidden = false; TD.chime('level'); TD.confetti(); setTimeout(() => { o.hidden = true; }, 2300);
    o.onclick = () => { o.hidden = true; };
  }

  /* confetti (pastel), rendered on the shared clock */
  const cf = document.getElementById('confetti'), cctx = cf.getContext('2d'); let parts = [];
  const COLS = ['#9FD4FF', '#5EDDEB', '#FFA9C4', '#B5DC92', '#FFB77A', '#FFE3EC', '#FFFFFF'];
  TD.confetti = (x, y) => {
    if (reduced) return;
    const dpr = Math.min(2, devicePixelRatio || 1); cf.width = innerWidth * dpr; cf.height = innerHeight * dpr; cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    x = x == null ? innerWidth / 2 : x; y = y == null ? innerHeight * .35 : y;
    for (let i = 0; i < (tier === 2 ? 140 : 80); i++) { const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 9; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, r: 4 + Math.random() * 6, c: COLS[i % COLS.length], rot: Math.random() * 6, vr: (Math.random() - .5) * .4, life: 1 }); }
  };
  TD.subs.add(() => {
    if (!parts.length) return;
    cctx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(p => p.life > 0 && p.y < innerHeight + 40);
    parts.forEach(p => { p.vy += .32; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= .006; cctx.save(); cctx.globalAlpha = Math.max(0, p.life); cctx.translate(p.x, p.y); cctx.rotate(p.rot); cctx.fillStyle = p.c; cctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); cctx.restore(); });
    if (!parts.length) cctx.clearRect(0, 0, innerWidth, innerHeight);
  });

  /* chimes (WebAudio; Settings → interactive audio feedback) */
  let actx = null;
  TD.chime = kind => {
    if (!TD.state.settings.audio) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const notes = { good: [660, 880], bad: [330, 262], quest: [523, 659, 784], badge: [784, 988, 1175], level: [523, 659, 784, 1047], tap: [880] }[kind] || [660];
      notes.forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * .09; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.07, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .32); o.connect(g).connect(actx.destination); o.start(t); o.stop(t + .34); });
    } catch (e) { /* audio unavailable */ }
  };

  /* ---------- modal ---------- */
  let lastFocus = null;
  TD.modal = (html, mount) => {
    const m = $('#modal'), c = $('#modal-card'); lastFocus = document.activeElement;
    c.innerHTML = '<button type="button" class="x" data-close aria-label="Close" style="position:absolute;right:14px;top:14px;background:var(--line)">×</button>' + html;
    m.hidden = false; document.body.style.overflow = 'hidden';
    const f = c.querySelector('input,select,textarea,button:not(.x)'); setTimeout(() => (f || c.querySelector('.x')).focus(), 50);
    mount && mount(c);
  };
  TD.closeModal = () => { const m = $('#modal'); if (m.hidden) return; m.hidden = true; document.body.style.overflow = ''; lastFocus && lastFocus.focus && lastFocus.focus(); };
  document.addEventListener('click', e => { if (e.target.closest('[data-close]')) TD.closeModal(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { TD.closeModal(); TD.emit('escape'); }
    if (e.key === 'Tab' && !$('#modal').hidden) { const f = $$('#modal-card button,#modal-card input,#modal-card select,#modal-card textarea,#modal-card a[href]').filter(x => !x.disabled); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  });

  /* ---------- router (hash views with an animated wipe) ---------- */
  TD.routes = {};
  TD.route = (name, def) => { TD.routes[name] = def; };
  const PARAM = ['topic', 'lesson', 'quiz'];
  function parse() {
    let h = decodeURIComponent(location.hash.slice(1)) || 'home';
    for (const p of PARAM) if (h.indexOf(p + '-') === 0 && TD.routes[p]) return { name: p, param: h.slice(p.length + 1) };
    if (!TD.routes[h]) return { name: 'home', param: null, anchor: h };
    return { name: h, param: null };
  }
  TD.cleanups = [];
  let first = true, busy = false, pendingAnchor = null;
  function render() {
    const r = parse(), def = TD.routes[r.name];
    TD.cleanups.forEach(fn => { try { fn(); } catch (e) { } }); TD.cleanups = [];
    const view = $('#view');
    try { view.innerHTML = def.render(r.param) || ''; }
    catch (e) { console.error(e); view.innerHTML = '<section class="sec" data-tone="pink"><div class="wrap"><h1 class="h-m">That screen tripped.</h1><p class="lede mt">Something went wrong while drawing this view. <a class="link" href="#home">Back to home</a></p></div></section>'; }
    document.body.classList.toggle('in-app', !!def.app);
    document.body.dataset.route = r.name;
    document.title = (def.title ? (typeof def.title === 'function' ? def.title(r.param) : def.title) + ' · ' : '') + 'TO DIRECT — Learn Before You Invest';
    $$('[data-nav]').forEach(a => { if (a.dataset.nav === r.name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $$('.side a').forEach(a => { const n = a.getAttribute('href').slice(1); if (n === r.name || (def.side && def.side === n)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    try { def.mount && def.mount(view, r.param); } catch (e) { console.error(e); }
    TD.enhance(view);
    if (!reduced) { view.classList.remove('view-enter'); void view.offsetWidth; view.classList.add('view-enter'); }
    const anchor = r.anchor || pendingAnchor; pendingAnchor = null;
    const target = anchor && document.getElementById(anchor);
    if (target) setTimeout(() => target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }), first ? 400 : 60); else window.scrollTo(0, 0);
    if (!first) view.focus({ preventScroll: true });
    TD.state.seen[r.name] = 1; TD.save();
    TD.emit('route', r);
    first = false;
  }
  TD.go = h => { if (location.hash === h) render(); else location.hash = h; };
  TD.goAnchor = (h, a) => { pendingAnchor = a; TD.go(h); };
  function onHash() {
    if (first || reduced) return render();
    if (busy) return; busy = true;
    const w = $('#wipe'); w.className = 'in';
    setTimeout(() => { render(); w.className = 'out'; setTimeout(() => { w.className = ''; busy = false; const r = parse(); if (document.body.dataset.route !== r.name) render(); }, 620); }, 420);
  }
  TD.start = () => { addEventListener('hashchange', onHash); render(); };
  document.addEventListener('click', e => { const a = e.target.closest('[data-scroll-to]'); if (!a) return; e.preventDefault(); TD.goAnchor(a.getAttribute('href'), a.dataset.scrollTo); });

  /* ---------- per-view enhancements: reveal, counters, tilt, magnetic ---------- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return; const el = en.target; io.unobserve(el); el.classList.add('in');
    if (el.hasAttribute('data-count')) countUp(el);
    $$('[data-count]', el).forEach(countUp);
    $$('.bar i[data-w]', el).concat(el.matches('.bar i[data-w]') ? [el] : []).forEach(b => { b.style.setProperty('--w', b.dataset.w); });
  }), { rootMargin: '0px 0px -8% 0px', threshold: .08 }) : null;
  function countUp(el) {
    if (el.dataset.counted) return; el.dataset.counted = 1;
    const to = parseFloat(el.dataset.count), dp = +(el.dataset.dp || 0), pre = el.dataset.pre || '', suf = el.dataset.suf || '', inrFmt = el.hasAttribute('data-inr');
    const fmt = v => pre + (inrFmt ? Number(v).toLocaleString('en-IN', { maximumFractionDigits: dp, minimumFractionDigits: dp }) : v.toFixed(dp)) + suf;
    if (reduced) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), dur = 1300;
    const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 4); el.textContent = fmt(to * e); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  TD.enhance = root => {
    $$('[data-r]', root).forEach((el, i) => { if (io) { el.style.transitionDelay = (el.dataset.d || 0) + 'ms'; io.observe(el); } else el.classList.add('in'); });
    $$('[data-count]', root).forEach(el => { if (!el.closest('[data-r]')) { if (io) io.observe(el); else countUp(el); } });
    $$('.bar i[data-w]', root).forEach(b => { if (!b.closest('[data-r]')) { if (io) io.observe(b); else b.style.setProperty('--w', b.dataset.w); } });
    if (fine && !reduced) $$('[data-tilt]', root).forEach(tilt);
  };
  function tilt(el) {
    let raf = 0;
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { el.style.transform = 'perspective(900px) rotateY(' + (x * 7) + 'deg) rotateX(' + (-y * 7) + 'deg) translateY(-4px)'; }); });
    el.addEventListener('pointerleave', () => { cancelAnimationFrame(raf); el.style.transform = ''; });
  }

  /* ---------- custom cursor (fine pointers only) ---------- */
  if (fine && !reduced) {
    document.documentElement.classList.add('has-cursor');
    const cur = $('#cur'), dot = $('.cur__dot'), ring = $('.cur__ring'), lab = $('.cur__label'); let rx = 0, ry = 0;
    TD.subs.add(() => { if (!TD.P.has) return; cur.style.opacity = 1; dot.style.transform = 'translate(' + TD.P.x + 'px,' + TD.P.y + 'px)'; rx += (TD.P.x - rx) * .2; ry += (TD.P.y - ry) * .2; ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)'; });
    document.addEventListener('pointerover', e => { const t = e.target.closest('[data-cursor]'); cur.classList.toggle('big', !!t); lab.textContent = t ? t.dataset.cursor : ''; });
  }

  /* ---------- nav behaviour ---------- */
  let lastY = 0;
  TD.subs.add(() => {
    const y = TD.S.y; const nav = $('#nav'); if (!nav) return;
    nav.classList.toggle('solid', y > 10 || document.body.classList.contains('in-app'));
    const hide = y > 400 && y > lastY + 2 && !document.body.classList.contains('in-app');
    if (y < lastY - 2 || y < 400) nav.classList.remove('hide'); else if (hide) nav.classList.add('hide');
    lastY = y;
  });

  /* ---------- small UI helpers used by views ---------- */
  TD.spark = (hist, w, h, up) => {
    const mn = Math.min(...hist), mx = Math.max(...hist), rng = mx - mn || 1;
    const pts = hist.map((v, i) => [i / (hist.length - 1) * w, h - 3 - (v - mn) / rng * (h - 6)]);
    const d = 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
    const col = up ? 'var(--cream-ink)' : 'var(--pink-ink)';
    return '<svg class="spark" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true"><path class="area" d="' + d + 'L' + w + ' ' + h + 'L0 ' + h + 'Z" fill="' + col + '"/><path d="' + d + '" stroke="' + col + '"/></svg>';
  };
  TD.icon = n => ({
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    learn: '<path d="M2 7l10-4 10 4-10 4z"/><path d="M6 9v5c0 1.5 3 3 6 3s6-1.5 6-3V9"/>',
    practice: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
    coach: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/>',
    play: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h2M12 18h4"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01"/>',
    profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    admin: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>', trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>', pie: '<path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>', spark: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
    news: '<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M7 9h10M7 13h10M7 17h6"/>', play2: '<path d="M8 5v14l11-7z"/>'
  }[n] || '');
  TD.svg = (n, cls) => '<svg viewBox="0 0 24 24" class="' + (cls || '') + '" aria-hidden="true">' + TD.icon(n) + '</svg>';
})();
