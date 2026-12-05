/* TO DIRECT · core: config, one animation clock, theme, game engine, cursor, nav, loader */
(function () {
  'use strict';

  /* ── TUNABLES (one place) ─────────────────────────────── */
  const CONFIG = {
    contactEmail: '',          // client to supply; empty = sign-up shows an honest "not connected" message
    storageKey: 'todirect.v1',
    loaderMinMs: 900,
    themes: {                  // [r,g,b]
      paper: { bg: [238, 241, 222], ink: [11, 30, 63], muted: [74, 82, 96], accent: [31, 95, 214], line: [107, 122, 46], lineA: 0.30 },
      sage:  { bg: [220, 229, 195], ink: [11, 30, 63], muted: [62, 70, 82], accent: [92, 106, 36], line: [31, 157, 107], lineA: 0.30 },
      navy:  { bg: [11, 30, 63], ink: [246, 245, 238], muted: [175, 192, 218], accent: [37, 196, 216], line: [37, 196, 216], lineA: 0.22 }
    },
    levels: [
      { xp: 0, name: 'Base Camp' }, { xp: 50, name: 'Trailhead' }, { xp: 110, name: 'Ridge' },
      { xp: 180, name: 'Col' }, { xp: 250, name: 'High Camp' }, { xp: 310, name: 'Summit' }
    ],
    streakBonus: 15
  };

  const QUESTS = [
    { id: 'arrive', t: 'Arrive at base camp', xp: 10, go: '#top', badge: null },
    { id: 'fog', t: 'Clear the fog', xp: 40, go: '#fork', badge: 'Fog Cutter', tip: 'Drag the fog away and watch the old way of learning money dissolve.' },
    { id: 'route', t: 'Walk the whole route', xp: 40, go: '#route', badge: 'Trail Walker', tip: 'Walk the route from Assess to Practise. It runs sideways, beta.' },
    { id: 'quiz', t: 'Answer a scenario', xp: 30, go: '#route', badge: 'Sharp Instinct', tip: 'There is an FD question waiting at the Test camp. Try your instinct.' },
    { id: 'lab', t: 'Catch inflation in the act', xp: 30, go: '#lab', badge: 'Inflation Slayer', tip: 'Open the time machine. Find the setting where your money grows but buys less.' },
    { id: 'lock', t: 'Lock a portfolio with a rationale', xp: 60, go: '#sandbox', badge: 'Portfolio Architect', tip: 'Build your ₹10,000 mix in the sandbox, then write down why.' },
    { id: 'finn', t: 'Ask Finn a question', xp: 30, go: null, badge: "Finn's Friend", tip: 'Ask me anything about FDs, inflation, SIPs. I don\'t bite.' },
    { id: 'topic', t: 'Open a syllabus topic', xp: 20, go: '#curriculum', badge: 'Syllabus Scout', tip: 'Peek at the 7 topics. Start with Money Foundations.' },
    { id: 'who', t: 'Pick your trailhead', xp: 10, go: '#who', badge: 'Trailblazer', tip: 'Tell me who you are: student, first job, or aspiring investor?' },
    { id: 'flag', t: 'Find the hidden flag', xp: 40, go: '#top', badge: 'Flag Finder', tip: 'Someone left an orange flag at base camp. Spotted it?' }
  ];

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = mqReduce.matches;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  // tier 0: reduced motion · tier 1: phones / low-power · tier 2: full
  const tier = reduced ? 0 : (innerWidth < 760 || cores <= 4 || mem <= 4) ? 1 : 2;
  if (reduced) document.documentElement.classList.add('reduced');

  /* ── one animation clock ──────────────────────────────── */
  const subs = new Set();
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(64, now - last); last = now;
    subs.forEach(fn => { try { fn(now, dt); } catch (e) { subs.delete(fn); console.warn('[td] frame task removed', e); } });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ── scroll state (single passive listener) ───────────── */
  const S = { y: scrollY, vh: innerHeight, vw: innerWidth, dir: 0 };
  addEventListener('scroll', () => { const y = scrollY; S.dir = y > S.y ? 1 : -1; S.y = y; }, { passive: true });
  addEventListener('resize', () => { S.vh = innerHeight; S.vw = innerWidth; }, { passive: true });

  /* ── theme lerp per section ───────────────────────────── */
  const root = document.documentElement;
  const cur = JSON.parse(JSON.stringify(CONFIG.themes.paper));
  let target = CONFIG.themes.paper;
  const sections = $$('[data-theme]');
  const rgb = a => `rgb(${a[0] | 0},${a[1] | 0},${a[2] | 0})`;
  let themeDirty = true;
  function pickTheme() {
    const mid = 60; // theme of whatever sits under the sticky nav
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) { const t = CONFIG.themes[s.dataset.theme]; if (t && t !== target) { target = t; themeDirty = true; } return; }
    }
  }
  function themeTick(_, dt) {
    pickTheme();
    if (!themeDirty) return;
    const k = reduced ? 1 : 1 - Math.pow(0.0025, dt / 1000 * 1.6);
    let moving = false;
    ['bg', 'ink', 'muted', 'accent', 'line'].forEach(key => {
      for (let i = 0; i < 3; i++) {
        const d = target[key][i] - cur[key][i];
        if (Math.abs(d) > 0.4) { cur[key][i] += d * k; moving = true; } else cur[key][i] = target[key][i];
      }
    });
    cur.lineA += (target.lineA - cur.lineA) * k;
    root.style.setProperty('--bg', rgb(cur.bg));
    root.style.setProperty('--ink', rgb(cur.ink));
    root.style.setProperty('--muted', rgb(cur.muted));
    root.style.setProperty('--accent', rgb(cur.accent));
    if (!moving) themeDirty = false;
  }
  subs.add(themeTick);

  /* ── storage (never throws) ───────────────────────────── */
  const mem0 = {};
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(CONFIG.storageKey)) || null; } catch (e) { return mem0.v || null; } },
    set(v) { try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(v)); } catch (e) { mem0.v = v; } }
  };

  /* ── game engine ──────────────────────────────────────── */
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const yesterday = () => { const d = new Date(Date.now() - 864e5); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  let G = store.get() || { xp: 0, done: {}, streak: 0, lastDay: null };
  if (typeof G.xp !== 'number' || typeof G.done !== 'object') G = { xp: 0, done: {}, streak: 0, lastDay: null };

  function levelOf(xp) { let i = 0; CONFIG.levels.forEach((l, j) => { if (xp >= l.xp) i = j; }); return i; }
  function hud(bump) {
    const li = levelOf(G.xp), L = CONFIG.levels, next = L[li + 1];
    $('#hud-lv').textContent = li + 1;
    $('#hud-name').textContent = L[li].name;
    $('#hud-xp').textContent = G.xp;
    $('#hud-streak').textContent = G.streak || 1;
    const pct = next ? (G.xp - L[li].xp) / (next.xp - L[li].xp) * 100 : 100;
    $('#hud-bar').style.width = Math.max(4, pct) + '%';
    $('#log-sub').textContent = `Level ${li + 1} · ${L[li].name} · ${G.xp} XP`;
    if (bump) { const h = $('#hud'); h.classList.remove('bump'); void h.offsetWidth; h.classList.add('bump'); }
    renderLog();
  }

  // toasts are queued so bursts never stack into a tower
  const tq = []; let tBusy = false;
  function toast(big, text, sub) { if (tq.length < 6) tq.push([big, text, sub]); if (!tBusy) nextToast(); }
  function nextToast() {
    const it = tq.shift(); if (!it) { tBusy = false; return; }
    tBusy = true;
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = '<b></b><span></span>';
    el.firstChild.textContent = it[0]; el.lastChild.textContent = it[1];
    if (it[2]) { const sm = document.createElement('small'); sm.textContent = it[2]; el.lastChild.appendChild(sm); }
    const box = $('#toasts'); while (box.children.length >= 2) box.firstChild.remove();
    box.appendChild(el);
    setTimeout(() => el.remove(), 3300);
    setTimeout(nextToast, 1100);
  }

  function addXP(n, why, sub) {
    const before = levelOf(G.xp);
    G.xp += n; store.set(G); hud(true);
    toast('+' + n + ' XP', why, sub);
    const after = levelOf(G.xp);
    if (after > before) levelUp(after);
  }

  function complete(id) {
    const q = QUESTS.find(q => q.id === id);
    if (!q || G.done[id]) return false;
    G.done[id] = Date.now();
    addXP(q.xp, 'Quest · ' + q.t, q.badge ? 'Badge unlocked · ' + q.badge : '');
    document.dispatchEvent(new CustomEvent('td:progress', { detail: { id } }));
    return true;
  }

  function levelUp(i) {
    const L = CONFIG.levels[i];
    const box = $('#levelup');
    $('#levelup-name').textContent = L.name;
    $('#levelup-sub').textContent = i === CONFIG.levels.length - 1 ? 'You reached the summit. Now the real learning begins.' : `Level ${i + 1} reached. Keep climbing.`;
    box.hidden = false; box.style.animation = 'none'; void box.offsetWidth; box.style.animation = '';
    clearTimeout(levelUp.t); levelUp.t = setTimeout(() => { box.hidden = true; }, 2000);
    confetti();
  }

  // streak
  (function streak() {
    const t = today();
    if (G.lastDay === t) return;
    if (G.lastDay === yesterday()) { G.streak = (G.streak || 1) + 1; G.lastDay = t; store.set(G); setTimeout(() => addXP(CONFIG.streakBonus, `Day ${G.streak} streak`), 2400); }
    else { G.streak = 1; G.lastDay = t; store.set(G); }
  })();

  /* trail log */
  const BADGE_GLYPHS = {
    'Fog Cutter': 'M14 30h36M18 38h28M22 22h20', 'Trail Walker': 'M14 42q10-16 18-8t18-12', 'Sharp Instinct': 'M32 14l6 14h-12zM32 32v16',
    'Inflation Slayer': 'M16 44l10-12 8 6 14-18', 'Portfolio Architect': 'M18 44V30h8v14M28 44V22h8v22M38 44V34h8v10', "Finn's Friend": 'M18 22h28v16H30l-8 6v-6h-4z',
    'Syllabus Scout': 'M20 18h18l6 6v22H20zM26 30h12M26 36h12', 'Trailblazer': 'M32 14v36M32 16h14l-4 6 4 6H32', 'Flag Finder': 'M22 14v36M22 16h20l-6 7 6 7H22'
  };
  function badgeSVG(name) {
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4l24 14v28L32 60 8 46V18z" fill="#0B1E3F"/><path d="M32 9l20 11.5v23L32 55 12 43.5v-23z" fill="none" stroke="#25C4D8" stroke-width="1.5"/><path d="${BADGE_GLYPHS[name] || ''}" fill="none" stroke="#FF7A1A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  function renderLog() {
    const ql = $('#quests'), bl = $('#badges');
    if (!ql) return;
    ql.innerHTML = QUESTS.map(q => `<li class="${G.done[q.id] ? 'done' : ''}"><i></i><span>${q.t}</span><small>+${q.xp} XP</small></li>`).join('');
    bl.innerHTML = QUESTS.filter(q => q.badge).map(q => `<li class="${G.done[q.id] ? 'got' : ''}">${badgeSVG(q.badge)}${q.badge}</li>`).join('');
  }

  /* drawers (shared open/close with focus return) */
  const openers = new Map();
  function openDrawer(el, opener) {
    $$('.drawer').forEach(d => { if (d !== el) d.hidden = true; });
    el.hidden = false; openers.set(el, opener || document.activeElement);
    const f = el.querySelector('input,button:not(.x)') || el.querySelector('.x'); if (f && fine) f.focus({ preventScroll: true });
    if (opener) opener.setAttribute('aria-expanded', 'true');
  }
  function closeDrawer(el) {
    if (el.hidden) return;
    el.hidden = true; const o = openers.get(el); if (o) { o.setAttribute('aria-expanded', 'false'); o.focus({ preventScroll: true }); }
  }
  addEventListener('keydown', e => { if (e.key === 'Escape') { $$('.drawer').forEach(closeDrawer); closeMenu(); } });

  /* ── confetti (level-ups only) ────────────────────────── */
  const cvs = $('#confetti'), cx = cvs.getContext('2d');
  let parts = [];
  function confetti() {
    if (reduced) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    cvs.width = innerWidth * dpr; cvs.height = innerHeight * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cols = ['#FF7A1A', '#25C4D8', '#1F9D6B', '#1F5FD6', '#F6F5EE', '#6B7A2E'];
    const n = tier === 2 ? 160 : 80;
    for (let i = 0; i < n; i++) parts.push({ x: innerWidth / 2, y: innerHeight * 0.55, vx: (Math.random() - .5) * 16, vy: -Math.random() * 16 - 4, r: Math.random() * 6 + 3, a: Math.random() * 6, va: (Math.random() - .5) * .3, c: cols[i % cols.length], life: 0 });
    if (!subs.has(confettiTick)) subs.add(confettiTick);
  }
  function confettiTick(_, dt) {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    const k = dt / 16;
    parts = parts.filter(p => (p.life += dt) < 2400 && p.y < innerHeight + 40);
    parts.forEach(p => {
      p.vy += .42 * k; p.vx *= .99; p.x += p.vx * k; p.y += p.vy * k; p.a += p.va * k;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c; cx.globalAlpha = Math.max(0, 1 - p.life / 2400);
      cx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); cx.restore();
    });
    if (!parts.length) { subs.delete(confettiTick); cx.clearRect(0, 0, innerWidth, innerHeight); }
  }

  /* ── cursor (fine pointers) ───────────────────────────── */
  const P = { x: innerWidth / 2, y: innerHeight / 2, has: false, type: 'mouse' };
  addEventListener('pointermove', e => { P.x = e.clientX; P.y = e.clientY; P.has = true; P.type = e.pointerType; }, { passive: true });
  if (fine) {
    const c = $('#cur'), dot = $('.cur__dot', c), ring = $('.cur__ring', c), label = $('.cur__label', c);
    let rx = P.x, ry = P.y;
    document.addEventListener('pointerover', e => {
      const t = e.target.closest('[data-cursor]');
      if (t) { label.textContent = t.dataset.cursor; c.classList.add('has-label'); } else c.classList.remove('has-label');
    });
    addEventListener('pointerdown', () => c.classList.add('down'));
    addEventListener('pointerup', () => c.classList.remove('down'));
    document.addEventListener('pointerleave', () => { c.style.opacity = 0; });
    document.addEventListener('pointerenter', () => { c.style.opacity = 1; });
    subs.add((_, dt) => {
      const k = reduced ? 1 : 1 - Math.pow(0.001, dt / 1000 * 2.2);
      rx += (P.x - rx) * k; ry += (P.y - ry) * k;
      dot.style.transform = `translate3d(${P.x}px,${P.y}px,0)`;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    });
    // magnetic buttons
    $$('[data-magnet]').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ── nav ──────────────────────────────────────────────── */
  const nav = $('#nav'), burger = $('#burger'), mnav = $('#mnav');
  let lastY = 0;
  subs.add(() => {
    if (S.y === lastY) return;
    nav.classList.toggle('solid', S.y > 40);
    nav.classList.toggle('hide', S.y > 400 && S.y > lastY && mnav.hidden);
    lastY = S.y;
  });
  function closeMenu() { if (!mnav.hidden) { mnav.hidden = true; burger.setAttribute('aria-expanded', 'false'); } }
  burger.addEventListener('click', () => { const open = mnav.hidden; mnav.hidden = !open; burger.setAttribute('aria-expanded', String(open)); });
  mnav.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });

  // smooth anchors (native scroll; no scroll hijacking)
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = document.querySelector(id); if (!t) return;
    e.preventDefault();
    const body = t.closest('.t__body');
    if (body) { const btn = body.previousElementSibling; if (btn && btn.getAttribute('aria-expanded') === 'false') btn.click(); }
    const y = (body ? body.closest('.topic') : t).getBoundingClientRect().top + scrollY - 70;
    scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
  });

  // HUD / trail log
  $('#hud').addEventListener('click', e => { const l = $('#log'); l.hidden ? openDrawer(l, e.currentTarget) : closeDrawer(l); });
  $('#log-x').addEventListener('click', () => closeDrawer($('#log')));
  $('#reset').addEventListener('click', () => { G = { xp: 0, done: {}, streak: 1, lastDay: today() }; store.set(G); hud(); document.dispatchEvent(new CustomEvent('td:progress', { detail: {} })); toast('Reset', 'Back to base camp'); });

  /* ── hero type split (accessible: one sr copy) ────────── */
  const h1 = $('#hero-h');
  if (h1 && !reduced) {
    const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = 'Learn before you invest.';
    let i = 0;
    const wrap = node => {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          for (const ch of n.textContent) {
            if (!ch.trim()) { frag.appendChild(document.createTextNode(ch)); continue; }
            const w = document.createElement('span'); w.className = 'cw';
            const c = document.createElement('span'); c.className = 'c'; c.style.setProperty('--i', i++); c.textContent = ch;
            w.appendChild(c); frag.appendChild(w);
          }
          n.replaceWith(frag);
        } else if (n.nodeType === 1) wrap(n);
      });
    };
    $$('.hl', h1).forEach(l => { wrap(l); l.setAttribute('aria-hidden', 'true'); });
    h1.removeAttribute('aria-label'); h1.prepend(sr);
  }

  /* ── reveal on view ───────────────────────────────────── */
  const revealSel = '.sec .eyebrow,.sec .h2,.sec .lead,.row,.feat li,.charter p,.topic,.join__h,.assets li,.sbx__grid>*,.lab__chart,.lab__out,.finn__stage,.wp__tag';
  if (!reduced && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$(revealSel).forEach(el => {
      const sib = Array.from(el.parentElement.children).filter(c => c.matches(revealSel));
      el.style.transitionDelay = Math.min(6, sib.indexOf(el)) * 70 + 'ms';
      el.setAttribute('data-reveal', ''); io.observe(el);
    });
  }

  /* ── loader ───────────────────────────────────────────── */
  const loader = $('#loader');
  function go() { document.body.classList.add('go'); setTimeout(() => complete('arrive'), 1400); }
  if (reduced) { loader.remove(); go(); }
  else {
    const n = $('#loader-n'), t0 = performance.now();
    const fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
    let ready = false; fontsReady.then(() => { ready = true; });
    setTimeout(() => { ready = true; }, 2500); // never wait forever
    const tick = now => {
      const p = Math.min(1, (now - t0) / CONFIG.loaderMinMs);
      n.textContent = Math.round((ready ? p : Math.min(p, .9)) * 100);
      if (p >= 1 && ready) { subs.delete(tick); loader.classList.add('out'); go(); setTimeout(() => loader.remove(), 1000); }
    };
    subs.add(tick);
  }

  hud();

  /* public API */
  window.TD = { CONFIG, QUESTS, S, P, subs, tier, reduced, fine, theme: cur, complete, addXP, toast, openDrawer, closeDrawer, get G() { return G; }, $, $$, levelOf };
})();
