/* TO DIRECT · living contour terrain (Canvas 2D, marching squares over Perlin noise)
   Pastel contour map behind every view: breathes, rises under the cursor, ripples on tap.
   Each section draws its own tone; app screens get one quiet layer. */
(function () {
  'use strict';
  const TD = window.TD; if (!TD) return;
  const T = {
    cell: TD.tier === 2 ? 16 : 22,       // px per grid cell
    levels: TD.tier === 2 ? 15 : 11,     // contour count
    dprCap: TD.tier === 2 ? 1.5 : 1,
    frameSkip: TD.tier === 2 ? 1 : 2,    // tier 1 renders at ~30fps
    freq: 0.0021, speed: 0.000045,
    bumpAmp: 0.62, bumpR: 170,
    rippleMax: 4
  };

  /* Perlin improved noise (Ken Perlin 2002) */
  const p = new Uint8Array(512);
  (function seed() { const a = []; for (let i = 0; i < 256; i++) a[i] = i; let s = 20260; for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) p[i] = a[i & 255]; })();
  const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a, b, t) => a + t * (b - a);
  function grad(h, x, y, z) { h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : (h === 12 || h === 14 ? x : z); return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); }
  function noise(x, y, z) {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
    x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
    const u = fade(x), v = fade(y), w = fade(z);
    const A = p[X] + Y, AA = p[A] + Z, AB = p[A + 1] + Z, B = p[X + 1] + Y, BA = p[B] + Z, BB = p[B + 1] + Z;
    return lerp(lerp(lerp(grad(p[AA], x, y, z), grad(p[BA], x - 1, y, z), u), lerp(grad(p[AB], x, y - 1, z), grad(p[BB], x - 1, y - 1, z), u), v),
      lerp(lerp(grad(p[AA + 1], x, y, z - 1), grad(p[BA + 1], x - 1, y, z - 1), u), lerp(grad(p[AB + 1], x, y - 1, z - 1), grad(p[BB + 1], x - 1, y - 1, z - 1), u), v), w);
  }

  const cvs = document.getElementById('terrain');
  const ctx = cvs.getContext('2d', { alpha: true });
  if (!ctx) return;
  let W = 0, H = 0, gw = 0, gh = 0, field = new Float32Array(0), dpr = 1;
  function resize() {
    dpr = Math.min(T.dprCap, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cvs.width = Math.round(W * dpr); cvs.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gw = Math.ceil(W / T.cell) + 1; gh = Math.ceil(H / T.cell) + 1;
    field = new Float32Array(gw * gh);
    needs = true;
  }

  // pointer hill (lerped) + tap ripples
  const hill = { x: -999, y: -999, a: 0 };
  const ripples = [];
  addEventListener('pointerdown', e => {
    if (TD.reduced) return;
    if (e.target.closest('a,button,input,textarea,select,label,[role=slider],.drawer,.modal')) return;
    ripples.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    if (ripples.length > T.rippleMax) ripples.shift();
  }, { passive: true });

  function sample(x, y, t, scrollOff) {
    const nx = x * T.freq, ny = y * T.freq + scrollOff;
    let v = noise(nx, ny, t) * 0.95 + noise(nx * 2.3 + 7.1, ny * 2.3, t * 1.4) * 0.32;
    if (hill.a > 0.01) { const dx = x - hill.x, dy = y - hill.y; v += hill.a * T.bumpAmp * Math.exp(-(dx * dx + dy * dy) / (T.bumpR * T.bumpR)); }
    return v;
  }

  let needs = true, fcount = 0, lastScrollY = -1;
  // line colour per section tone (light / dark), alpha
  const TONES = {
    light: { sky: [95, 170, 240, .30], cream: [120, 180, 80, .30], lav: [30, 185, 205, .28], pink: [240, 120, 160, .28], orange: [255, 150, 80, .30], white: [255, 160, 110, .20], app: [240, 140, 150, .13] },
    dark: { sky: [120, 195, 250, .22], cream: [160, 210, 130, .2], lav: [80, 215, 230, .22], pink: [250, 160, 190, .2], orange: [255, 180, 120, .2], white: [255, 180, 130, .16], app: [250, 170, 170, .12] }
  };
  let secs = [], mode = 'light';
  function collect() { secs = Array.from(document.querySelectorAll('#view .sec[data-tone]')); mode = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; needs = true; }
  TD.on('route', () => setTimeout(collect, 30)); TD.on('theme', collect);

  function draw(now) {
    const t = now * T.speed;
    const scrollOff = TD.S.y * 0.0007;
    const climb = 0;

    // pointer hill follows fine pointer only
    const P = TD.P, wantHill = P.has && P.type === 'mouse' && !document.body.classList.contains('in-app');
    hill.x += ((wantHill ? P.x : hill.x) - hill.x) * 0.12; hill.y += ((wantHill ? P.y : hill.y) - hill.y) * 0.12;
    hill.a += ((wantHill ? 1 : 0) - hill.a) * 0.05;

    // ripples: expanding rings that decay
    const rp = []; for (let i = ripples.length - 1; i >= 0; i--) { const age = (now - ripples[i].t) / 1000; if (age > 2.2) ripples.splice(i, 1); else rp.push([ripples[i].x, ripples[i].y, age]); }

    const c = T.cell;
    for (let j = 0; j < gh; j++) {
      const y = j * c;
      for (let i = 0; i < gw; i++) {
        const x = i * c;
        let v = sample(x, y, t, scrollOff) - climb * 0.35;
        for (let r = 0; r < rp.length; r++) {
          const dx = x - rp[r][0], dy = y - rp[r][1], d = Math.sqrt(dx * dx + dy * dy), age = rp[r][2];
          const front = age * 420;
          v += Math.sin((d - front) * 0.045) * 0.22 * Math.exp(-Math.abs(d - front) / 90) * (1 - age / 2.2);
        }
        field[j * gw + i] = v;
      }
    }

    ctx.clearRect(0, 0, W, H);
    const lo = -0.85, step = 1.7 / T.levels;
    // each visible section gets its own line colour, clipped to its bounds
    const app = document.body.classList.contains('in-app');
    const regions = app ? [{ top: 0, bot: H, tone: 'app' }] : [];
    if (!app) for (let si = 0; si < secs.length; si++) {
      const r = secs[si].getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= H || secs[si].dataset.noTerrain != null) continue;
      regions.push({ top: Math.max(0, r.top), bot: Math.min(H, r.bottom), tone: secs[si].dataset.tone });
    }
    for (let si = 0; si < regions.length; si++) {
      const th = TONES[mode][regions[si].tone] || TONES[mode].white;
      const top = regions[si].top, bot = regions[si].bot;
      const j0 = Math.max(0, Math.floor(top / c)), j1 = Math.min(gh - 1, Math.ceil(bot / c));
      const col = th[0] + ',' + th[1] + ',' + th[2]; const lineA = th[3];
      ctx.save(); ctx.beginPath(); ctx.rect(0, top, W, bot - top); ctx.clip();
      for (let L = 0; L < T.levels; L++) {
        const lv = lo + L * step;
        const index = L % 5 === 2;
        ctx.beginPath();
        for (let j = j0; j < j1; j++) {
          const row = j * gw, y0 = j * c, y1 = y0 + c;
          for (let i = 0; i < gw - 1; i++) {
            const a = field[row + i], b = field[row + i + 1], cc = field[row + gw + i + 1], d = field[row + gw + i];
            const k = (a > lv ? 8 : 0) | (b > lv ? 4 : 0) | (cc > lv ? 2 : 0) | (d > lv ? 1 : 0);
            if (k === 0 || k === 15) continue;
            const x0 = i * c, x1 = x0 + c;
            const tX = x0 + c * (lv - a) / (b - a), rY = y0 + c * (lv - b) / (cc - b);
            const bX = x0 + c * (lv - d) / (cc - d), lY = y0 + c * (lv - a) / (d - a);
            switch (k) {
              case 1: case 14: ctx.moveTo(x0, lY); ctx.lineTo(bX, y1); break;
              case 2: case 13: ctx.moveTo(bX, y1); ctx.lineTo(x1, rY); break;
              case 3: case 12: ctx.moveTo(x0, lY); ctx.lineTo(x1, rY); break;
              case 4: case 11: ctx.moveTo(tX, y0); ctx.lineTo(x1, rY); break;
              case 6: case 9: ctx.moveTo(tX, y0); ctx.lineTo(bX, y1); break;
              case 7: case 8: ctx.moveTo(x0, lY); ctx.lineTo(tX, y0); break;
              case 5: ctx.moveTo(x0, lY); ctx.lineTo(tX, y0); ctx.moveTo(bX, y1); ctx.lineTo(x1, rY); break;
              case 10: ctx.moveTo(tX, y0); ctx.lineTo(x1, rY); ctx.moveTo(x0, lY); ctx.lineTo(bX, y1); break;
            }
          }
        }
        ctx.strokeStyle = 'rgba(' + col + ',' + (index ? lineA * 1.9 : lineA) + ')';
        ctx.lineWidth = index ? 1.4 : 0.9;
        ctx.stroke();
      }
      ctx.restore();
    }

  }

  resize(); collect();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 120); }, { passive: true });

  if (TD.reduced) {
    // tier 0: static terrain (t = 0), repainted only when the page actually scrolls or resizes
    let lastY = -1;
    TD.subs.add(() => { if (TD.S.y !== lastY || needs) { lastY = TD.S.y; needs = false; draw(0); } });
    return;
  }
  TD.subs.add(now => {
    if (document.hidden) return;
    const scrolling = TD.S.y !== lastScrollY; lastScrollY = TD.S.y;
    if (++fcount % T.frameSkip && !needs && !scrolling) return;
    needs = false;
    draw(now);
  });
})();
