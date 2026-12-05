/* TO DIRECT · learner workspace + admin. Every screen from the client's draft, rebuilt. */
(function () {
  'use strict';
  const TD = window.TD, D = TD.D, $ = TD.$, $$ = TD.$$, esc = TD.esc, inr = TD.inr, clamp = TD.clamp;
  const pad = n => String(n).padStart(2, '0');
  const TONES = ['orange', 'sky', 'pink', 'cream', 'lav'];
  const ARR = '<span class="arr" aria-hidden="true">→</span>';
  const S = () => TD.state;

  /* ---------------------------------------------------------------- shell */
  const NAV = [['app', 'Home', 'home'], ['app-learn', 'Learning Dashboard', 'learn'], ['app-practice', 'Practical Learning', 'practice'], ['app-coach', 'Finn AI Coach', 'coach'], ['app-playground', 'Playground', 'play'], ['app-quizzes', 'Quizzes', 'quiz'], ['app-profile', 'Profile', 'profile'], ['app-settings', 'Settings', 'settings']];
  function shell(body, opts) {
    const s = S(); opts = opts || {};
    if (!s.signedIn) { s.signedIn = true; TD.save(); }
    const m = TD.mastery();
    return `<div class="shell">
      <nav class="side" aria-label="Workspace">
        ${NAV.map(n => `<a href="#${n[0]}" aria-label="${n[1]}" data-cursor="${n[1].split(' ')[0]}">${TD.svg(n[2])}<span>${n[1]}</span></a>`).join('')}
        <div class="side__sep"></div><a href="#admin" aria-label="Admin portal">${TD.svg('admin')}<span>Admin portal</span></a>
        <button type="button" class="side__ask" data-finn><b>Ask Finn Coach</b><small>Concept clarity in 1 click</small></button>
        <div class="side__user"><span class="av">G</span><div><b>${esc(s.user.name)}</b><small>🔥 ${s.streak} day streak</small></div></div>
      </nav>
      <div class="main">
        <div class="topbar"><div class="stagepill"><span>Stage: <b>LEARN</b></span><span class="bar"><i style="--w:${m}%"></i></span><span>${m}% mastery</span></div>
          <div class="row"><button type="button" class="btn btn--soft btn--sm" data-log>Today’s quests · ${Object.keys(s.quests).length}/${TD.QUESTS.length}</button><a class="btn btn--ghost btn--sm" href="#home">← Website</a></div></div>
        ${opts.head ? `<header class="page-h">${opts.head}</header>` : ''}
        ${body}
      </div></div>`;
  }
  const appRoute = (name, def) => TD.route(name, Object.assign({ app: true }, def));

  /* -------------------------------------------------------- helpers */
  const activeLesson = () => {
    const s = S(), last = TD.lesson(s.lastLesson || 'sc-1'); const t = TD.topic(last.moduleId);
    return t.lessons.find(l => !s.done.includes(l.id)) || TD.nextLesson();
  };
  function questList() {
    const s = S();
    return TD.QUESTS.map(q => `<div class="quest ${s.quests[q[0]] ? 'done' : ''}"><span class="cb" aria-hidden="true">${s.quests[q[0]] ? '✓' : ''}</span><span>${esc(q[1])}</span><span class="mono muted">+${q[2]} XP</span></div>`).join('');
  }
  function badgeGrid() {
    const s = S();
    return D.BADGES.map(b => { const has = s.badges.includes(b.id); return `<div class="badge ${has ? '' : 'locked'}" title="${esc(b.description)}"><span class="badge__ic">${TD.svg(b.glyph)}</span><b>${esc(b.title)}</b><small>${has ? esc(b.category) : 'Locked'}</small></div>`; }).join('');
  }
  TD.logHTML = () => { const L = TD.level(), s = S(); return `<div class="card card--tone" data-tone="lav"><div class="row between"><b>Level ${L.n} · ${L.name}</b><span class="mono">${s.xp} XP</span></div><div class="bar mt-s"><i style="--w:${Math.round(L.pct * 100)}%"></i></div><p class="muted mt-s" style="font-size:.86rem">${L.next ? L.toNext + ' XP to ' + L.next : 'You reached the Summit.'}</p></div><div><h3 class="h-s" style="font-size:1rem">Quests</h3>${questList()}</div><div><h3 class="h-s" style="font-size:1rem;margin-bottom:10px">Badges</h3><div class="grid" style="grid-template-columns:repeat(2,1fr)">${badgeGrid()}</div></div>`; };

  function donut(parts, size) {
    let off = 25; return `<svg class="donut" viewBox="0 0 42 42" style="width:${size || 150}px;height:${size || 150}px" aria-hidden="true"><circle cx="21" cy="21" r="15.9" stroke="var(--line)"/>${parts.map(p => { const v = Math.max(0, p[0] * 100); const c = `<circle cx="21" cy="21" r="15.9" stroke="${p[1]}" stroke-dasharray="${v} ${100 - v}" stroke-dashoffset="${off}"/>`; off -= v; return c; }).join('')}</svg>`;
  }
  const CATCOL = { equity: 'var(--sky-400)', debt: 'var(--lav-300)', gold: 'var(--orange-300)', liquid: 'var(--cream-300)', cash: 'var(--pink-300)' };

  /* =============================================================== APP HOME */
  appRoute('app', {
    title: 'Learner dashboard',
    render: () => {
      const s = S(), al = activeLesson(), at = TD.topic(al.moduleId), p = TD.pf(), pct = TD.coursePct();
      const hr = new Date().getHours(), greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
      const ai = at.lessons.indexOf(al) + 1;
      const vid = s.video;
      return shell(`
      <div class="bento">
        <div class="card welcome s8" data-r><span class="mono" style="color:#3E4863">${greet}</span><h1 class="h-m mt-s" style="max-width:16ch">${greet.split(' ')[1] === 'morning' ? 'Ready to learn,' : 'Welcome back,'} ${esc(s.user.name)}?</h1>
          <p class="muted mt-s" style="max-width:46ch"><b>Current goal:</b> ${esc(s.user.goal)}</p>
          <div class="qlinks mt"><a class="qlink" href="#app-practice">₹10K Sandbox</a><a class="qlink" href="#app" data-scroll-to="news">${TD.svg('news').replace('<svg', '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"')} Market news &amp; IPOs</a><button type="button" class="qlink" data-finn>💬 Ask Finn</button></div>
          <svg class="welcome__finn" viewBox="0 0 200 220" aria-hidden="true"><use href="#finn"/></svg></div>
        <div class="card s4" data-r data-d="60" style="display:grid;justify-items:center;text-align:center;gap:10px"><span class="mono muted">Curriculum completion</span><div class="ring" style="--p:${pct};--sz:132px"><b>${pct}%</b></div><p><b>${s.done.length} of ${TD.allLessons.length}</b> lessons</p><div class="row" style="justify-content:center"><a class="btn btn--sm" href="#lesson-${al.id}">Resume lesson ${ARR}</a><a class="btn btn--ghost btn--sm" href="#quiz-${at.id}">Take concept quiz</a></div></div>

        <div class="card s7" data-r data-tone="sky"><div class="row between"><span class="tag">Active topic · Topic ${pad(at.order)}</span><span class="mono muted">Lesson ${ai} of ${at.lessons.length}</span></div>
          <h2 class="h-s mt">Currently studying “${esc(al.title)}”</h2><p class="muted mt-s">${esc(al.summary)}</p>
          <div class="widget mt" id="r72mini"><div class="row between"><span class="label">Doubling formula</span><span class="formula" style="padding:6px 12px;font-size:.86rem">t ≈ 72 / r</span></div>
            <div class="slider-row mt-s"><label for="r72m">Annual return</label><output id="r72m-o">12%</output><input class="range" id="r72m" type="range" min="1" max="24" value="12"></div>
            <p class="mt-s">At <b id="r72m-r">12%</b> annual return, invested capital doubles every <b class="out" style="font-size:1.4rem" id="r72m-y">6.0</b> years</p></div>
          <div class="row mt"><a class="btn btn--sm" href="#lesson-${al.id}">Resume lesson ${ARR}</a><span class="mono muted">Next checkpoint: Scenario Quiz on APY vs APR</span></div></div>

        <div class="card s5" data-r data-d="60"><span class="mono muted">Recently watched</span><button type="button" class="video mt-s" id="vid" style="border:0;width:100%" aria-label="Resume playback of Rule of 72 Compounding Mechanics">
            <svg class="video__f" viewBox="0 0 320 180" preserveAspectRatio="none" aria-hidden="true"><path d="M0 170 C80 168 140 150 190 110 S270 30 320 8" fill="none" stroke="#FF8A5C" stroke-width="3"/><path d="M0 170 L320 140" stroke="#00A3B8" stroke-width="2" stroke-dasharray="6 6"/></svg>
            <svg class="big" viewBox="0 0 24 24" fill="#24304A" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="rgba(255,255,255,.75)"/><path d="M10 8v8l6-4z"/></svg>
            <span id="vid-cap" style="position:absolute;left:14px;right:14px;bottom:16px;font-size:.86rem;font-weight:600;text-align:left"></span>
            <span class="video__bar"><i id="vid-bar" style="--w:${vid / 500 * 100}%"></i></span></button>
          <b class="mt-s" style="display:block">Rule of 72 Compounding Mechanics</b><p class="muted" style="font-size:.86rem">Lesson 2.2 • 8m 20s • Stopped at <span id="vid-at">${fmtT(vid)}</span> (<span id="vid-pc">${Math.round(vid / 500 * 100)}</span>% completed)</p>
          <button type="button" class="link mt-s" style="border:0;background:none;padding:0" id="vid-go">Resume playback (${fmtT(vid)}) →</button>
          <p class="mono muted mt-s" style="font-size:.6rem">Preview player: animated explainer stands in until lesson videos are produced.</p></div>

        <div class="card s4" data-r data-tone="lav"><div class="row between"><b>Today’s quests</b><span class="tag">${Object.keys(s.quests).length}/${TD.QUESTS.length}</span></div><div class="mt-s">${questList()}</div></div>
        <div class="card s8" data-r data-d="60" id="srs"><div class="row between"><div><span class="mono muted">Smart revision</span><h2 class="h-s mt-s">Concept Notes &amp; Clarification</h2></div><span class="tag tag--pink">${D.SRS.length} sheets due</span></div>
          <p class="muted mt-s">Welcome to your Smart Revision System (SRS)! Flip each card, recall the idea, then rate yourself.</p>
          <div class="grid g3 mt" id="srs-cards"></div></div>

        <div class="card s7" data-r><div class="row between"><div><span class="mono muted">Sandbox Portfolio</span><h2 class="h-s mt-s"><span id="hp-total">${inr(p.total, 2)}</span></h2></div><a class="btn btn--sm" href="#app-practice">Open sandbox ${ARR}</a></div>
          <div class="row mt" style="gap:24px;flex-wrap:nowrap"><div id="hp-donut">${donut(p.pos.map(x => [x.w, CATCOL[x.ins.category]]).concat([[p.cash / p.total, CATCOL.cash]]), 130)}</div>
          <dl class="kv" style="flex:1"><dt>Available cash</dt><dd id="hp-cash">${inr(p.cash, 2)}</dd><dt>Invested</dt><dd id="hp-inv">${inr(p.inv, 2)}</dd><dt>Positions</dt><dd>${p.pos.length} active</dd><dt>Unrealised P&amp;L</dt><dd id="hp-pnl" class="${p.pnl >= 0 ? 'up' : 'down'}">${p.pnl >= 0 ? '+' : ''}${inr(p.pnl, 2)}</dd></dl></div></div>
        <div class="card s5" data-r data-d="60"><span class="mono muted">Remaining topics</span><div class="mini-list mt-s">${D.TOPICS.map((t, i) => { const d = TD.topicDone(t); return `<a class="mini" href="#topic-${t.id}" data-tone="${TONES[i % 5]}"><span class="n">${pad(t.order)}</span><span><b>${esc(t.title)}</b><small>${d} of ${t.lessons.length} lessons</small></span><span class="bar" style="width:60px"><i style="--w:${d / t.lessons.length * 100}%"></i></span></a>`; }).join('')}</div></div>

        ${s.settings.news ? `<div class="card s12" id="news" data-r><div class="row between"><div><span class="mono muted">Market news &amp; IPOs</span><h2 class="h-s mt-s">This week’s briefing</h2></div><span class="demo">Sample briefing · not a live feed</span></div>
          <div class="grid g4 mt">${D.NEWS.map((n, i) => `<article class="card card--tone" data-tone="${TONES[i]}"><span class="tag">${esc(n.tag)}</span><h3 class="mt-s" style="font-size:1rem;line-height:1.25">${esc(n.title)}</h3><p class="muted" style="font-size:.86rem">${esc(n.body)}</p>${n.when ? `<p class="mono mt-s" style="color:var(--tone-ink)">${esc(n.when)}</p>` : ''}<button type="button" class="link mt-s" style="border:0;background:none;padding:0;font-size:.86rem" data-finn="What does this mean for a beginner: ${esc(n.title)}">Ask Finn what it means →</button></article>`).join('')}</div></div>` : ''}
      </div>`);
    },
    mount: root => {
      const r = $('#r72m', root);
      const upd = () => { const v = +r.value; $('#r72m-o', root).textContent = v + '%'; $('#r72m-r', root).textContent = v + '%'; $('#r72m-y', root).textContent = (72 / v).toFixed(1); };
      r.oninput = upd;
      // SRS flashcards
      const box = $('#srs-cards', root);
      box.innerHTML = D.SRS.slice(0, 3).map((c, i) => `<button type="button" class="card card--hover srs" data-tone="${TONES[i]}" style="text-align:left;min-height:150px;display:grid;align-content:space-between;gap:10px;background:var(--tone)" aria-pressed="false"><span class="mono muted">Sheet ${i + 1} · tap to flip</span><b class="srs__f" style="font-size:1.15rem">${esc(c.t)}</b><span class="srs__b" hidden>${c.f ? `<span class="formula" style="display:block;font-size:.8rem;padding:8px 10px;margin-bottom:8px">${esc(c.f)}</span>` : ''}<span style="font-size:.9rem">${esc(c.d)}</span></span></button>`).join('');
      box.onclick = e => { const c = e.target.closest('.srs'); if (!c) return; const on = c.getAttribute('aria-pressed') !== 'true'; c.setAttribute('aria-pressed', on); $('.srs__f', c).hidden = on; $('.srs__b', c).hidden = !on; if (!TD.reduced) c.animate([{ transform: 'rotateY(90deg)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); if (on && !c.dataset.got) { c.dataset.got = 1; if ($$('.srs[data-got]', box).length === 3) TD.award(15, 'Revision round complete', '+15 XP · 3 sheets recalled'); } };
      // video preview player
      const go = () => playVideo(root); $('#vid', root).onclick = go; $('#vid-go', root).onclick = go;
      // live portfolio numbers
      TD.cleanups.push(TD.on('tick', () => { const p = TD.pf(); const set = (id, v) => { const e = $(id, root); if (e) e.textContent = v; }; set('#hp-total', inr(p.total, 2)); set('#hp-inv', inr(p.inv, 2)); const pl = $('#hp-pnl', root); if (pl) { pl.textContent = (p.pnl >= 0 ? '+' : '') + inr(p.pnl, 2); pl.className = p.pnl >= 0 ? 'up' : 'down'; } }));
    }
  });
  function fmtT(s) { return Math.floor(s / 60) + ':' + pad(Math.floor(s % 60)); }
  function playVideo(root) {
    const s = S(), cap = $('#vid-cap', root), bar = $('#vid-bar', root); if (playVideo.on) return; playVideo.on = true;
    const caps = [[400, 'If you earn 12% a year…'], [430, '72 ÷ 12 = 6 years to double'], [455, '₹1L → ₹2L → ₹4L → ₹8L in 18 years'], [480, 'Start early. Time is the multiplier.']];
    let t = s.video >= 500 ? 0 : s.video; const t0 = performance.now(), from = t;
    const task = now => {
      t = Math.min(500, from + (now - t0) / 1000 * 10);
      bar.style.setProperty('--w', t / 5 + '%'); const c = caps.filter(x => x[0] <= t).pop(); cap.textContent = c ? c[1] : 'Playing…';
      $('#vid-at', root).textContent = fmtT(t); $('#vid-pc', root).textContent = Math.round(t / 5);
      if (t >= 500) { TD.subs.delete(task); playVideo.on = false; s.video = 500; TD.save(); cap.textContent = 'Finished · Rule of 72 Compounding Mechanics'; TD.award(20, 'Video finished', '+20 XP · Lesson 2.2 watched'); }
    };
    TD.subs.add(task); TD.cleanups.push(() => { TD.subs.delete(task); playVideo.on = false; s.video = Math.round(t); TD.save(); });
  }

  /* ========================================================= LEARN CATALOG */
  appRoute('app-learn', {
    title: 'Learning Dashboard',
    render: () => shell(`<div class="grid g2">${D.TOPICS.map((t, i) => { const d = TD.topicDone(t), q = S().quiz[t.id]; return `
      <article class="card card--hover" data-tone="${TONES[i % 5]}" data-r data-d="${(i % 2) * 70}" style="display:grid;gap:12px">
        <div class="row between"><span class="mono muted">Topic ${pad(t.order)} · ${esc(t.level)}</span>${d === t.lessons.length ? '<span class="tag tag--cream">✓ Certified</span>' : q && q.best ? '<span class="tag tag--lav">Quiz passed</span>' : ''}</div>
        <h2 class="h-s">${esc(t.title)}</h2><p class="muted">${esc(t.tagline)}</p>
        <div class="bar"><i style="--w:${d / t.lessons.length * 100}%"></i></div><span class="mono muted">${d} of ${t.lessons.length} lessons finished · ${t.duration}</span>
        <div class="row"><a class="btn btn--sm" href="#topic-${t.id}">View lessons (${t.lessons.length}) ${ARR}</a><a class="btn btn--ghost btn--sm" href="#quiz-${t.id}">Take module quiz</a></div></article>`; }).join('')}</div>`,
      { head: `<span class="mono muted">Learning dashboard</span><h1>7-Topic Learning Path</h1><p class="muted">Complete every lesson in a topic to earn its Certified tag.</p>` })
  });

  /* ============================================================ TOPIC VIEW */
  appRoute('topic', {
    side: 'app-learn', title: id => (TD.topic(id) || {}).title || 'Topic',
    render: id => {
      const t = TD.topic(id); if (!t) return shell('<p>Topic not found. <a class="link" href="#app-learn">Back to topics</a></p>');
      const i = D.TOPICS.indexOf(t), s = S();
      return shell(`<div class="card" data-tone="${TONES[i % 5]}" style="background:var(--tone)" data-r><p class="muted">${esc(t.overview)}</p><h2 class="h-s mt" style="font-size:1rem">Demonstrated Learning Outcomes</h2><ul class="ticks mt-s">${t.outcomes.map(o => `<li>${esc(o)}</li>`).join('')}</ul></div>
        <div class="mini-list mt">${t.lessons.map((l, k) => { const done = s.done.includes(l.id); return `<a class="card card--hover" href="#lesson-${l.id}" data-r data-d="${k * 60}" style="display:grid;grid-template-columns:auto 1fr auto;gap:16px;align-items:center;text-decoration:none"><span class="stage__n" style="width:56px;height:56px;border-radius:18px;font-size:1.1rem;${done ? 'background:var(--cream-200);color:#3F6420' : ''}">${done ? '✓' : pad(k + 1)}</span><span><b>${esc(l.title)}</b><small class="muted" style="display:block">${esc(l.summary)}</small></span><span class="mono muted">${done ? '✓ Completed' : l.duration}</span></a>`; }).join('')}</div>
        <div class="row mt"><a class="btn" href="#quiz-${t.id}">Take module quiz ${ARR}</a><a class="btn btn--ghost" href="#app-learn">← All topics</a></div>`,
        { head: `<span class="mono muted">Topic ${pad(t.order)} · ${esc(t.level)} · ${t.duration}</span><h1>${esc(t.title)}</h1><p class="muted">${esc(t.tagline)}</p>` });
    }
  });

  /* =========================================================== LESSON VIEW */
  appRoute('lesson', {
    side: 'app-learn', title: id => (TD.lesson(id) || {}).title || 'Lesson',
    render: id => {
      const l = TD.lesson(id); if (!l) return shell('<p>Lesson not found. <a class="link" href="#app-learn">Back</a></p>');
      const t = TD.topic(l.moduleId), k = t.lessons.indexOf(l), s = S(), done = s.done.includes(l.id);
      const nxt = t.lessons[k + 1];
      return shell(`<div class="bento">
        <article class="s8 stack">
          <div class="card lesson-body" data-r>${l.content.map(p => `<p>${esc(p)}</p>`).join('')}</div>
          ${l.formula ? `<div data-r><span class="mono muted">Formula</span><div class="formula mt-s">${esc(l.formula)}</div></div>` : ''}
          <div class="widget" data-r id="wg"><div class="row between"><b>Interactive Formula Sandbox</b><span class="tag tag--lav">Move the sliders</span></div><div id="wg-body" class="mt"></div></div>
          ${l.example ? `<div class="card" data-tone="cream" style="background:var(--tone)" data-r><span class="tag">Case Study</span><p class="mt" style="font-weight:700">${esc(l.example.scenario)}</p><p class="muted mt-s">${esc(l.example.calculation)}</p><div class="note note--good mt">${esc(l.example.insight)}</div></div>` : ''}
        </article>
        <aside class="s4 stack" style="align-content:start">
          <div class="card card--tone" data-tone="sky" data-r><span class="mono">Core Takeaway</span><p class="mt-s" style="font-family:var(--f-s);font-size:1.35rem;line-height:1.3">${esc(l.takeaway)}</p></div>
          <div class="card" data-r data-d="60"><button type="button" class="btn btn--block ${done ? 'btn--soft' : ''}" id="ls-done" ${done ? 'disabled' : ''}>${done ? '✓ Completed' : 'Mark as understood &amp; completed'}</button>
            <a class="btn btn--ghost btn--block mt-s" href="#quiz-${t.id}">Test understanding in quiz →</a>
            <button type="button" class="link mt" style="border:0;background:none;padding:0" data-finn="${esc('Explain simply: ' + l.title)}">Unclear about this lesson? Ask Finn →</button></div>
          <div class="card" data-r data-d="120"><span class="mono muted">In this topic</span><div class="mini-list mt-s">${t.lessons.map((x, j) => `<a class="mini" href="#lesson-${x.id}" data-tone="${x.id === l.id ? 'lav' : 'white'}"><span class="n">${s.done.includes(x.id) ? '✓' : j + 1}</span><span><b style="font-size:.88rem">${esc(x.title)}</b><small>${x.duration}</small></span></a>`).join('')}</div>
            ${nxt ? `<a class="btn btn--sm mt" href="#lesson-${nxt.id}">Next lesson ${ARR}</a>` : ''}</div>
        </aside></div>`,
        { head: `<a class="link mono" href="#topic-${t.id}">← Topic ${pad(t.order)} · ${esc(t.title)}</a><h1>${esc(l.title)}</h1><p class="muted">Lesson ${k + 1} of ${t.lessons.length} • ${l.duration} • ${esc(l.summary)}</p>` });
    },
    mount: (root, id) => {
      const l = TD.lesson(id); if (!l) return; S().lastLesson = id; TD.save();
      const w = WIDGETS[l.widget || 'cashflow']; const body = $('#wg-body', root);
      body.innerHTML = w.html; const run = () => w.calc(body); body.oninput = run; run();
      let used = false; body.addEventListener('input', () => { if (!used) { used = true; TD.chime('tap'); } }, { once: true });
      const btn = $('#ls-done', root);
      btn && (btn.onclick = () => {
        const s = S(); if (s.done.includes(id)) return; s.done.push(id); TD.save();
        btn.textContent = '✓ Completed'; btn.disabled = true; btn.classList.add('btn--soft', 'complete-burst');
        const r = btn.getBoundingClientRect(); TD.confetti(r.left + r.width / 2, r.top); TD.chime('good');
        if (!TD.quest('lesson', l.title)) TD.award(40, 'Lesson complete', '+40 XP · ' + l.title);
        const t = TD.topic(l.moduleId); if (TD.topicDone(t) === t.lessons.length) setTimeout(() => TD.toast('Topic certified · ' + t.title, 'Every lesson completed', '✓'), 900);
      });
    }
  });

  /* lesson widgets: sliders in, live maths out */
  const sl = (id, label, min, max, step, val, fmt) => `<div class="slider-row"><label for="${id}">${label}</label><output id="${id}-o" data-fmt="${fmt || ''}"></output><input class="range" type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></div>`;
  const v = (b, id) => { const e = $('#' + id, b), o = $('#' + id + '-o', b), x = +e.value; const f = o.dataset.fmt; o.textContent = f === 'inr' ? inr(x) : f === '%' ? x + '%' : f === 'y' ? x + ' yrs' : f === 'm' ? x + ' months' : x; return x; };
  const big = (a, b) => `<div class="calc-out mt">${a.map(x => `<div><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div>${b ? `<p class="muted mt-s" style="font-size:.9rem">${b}</p>` : ''}`;
  const lakh = n => n >= 1e7 ? '₹' + (n / 1e7).toFixed(2) + ' Cr' : n >= 1e5 ? '₹' + (n / 1e5).toFixed(2) + ' L' : inr(Math.round(n));
  const sip = (m, r, yrs) => { const i = r / 1200, n = yrs * 12; return i ? m * ((Math.pow(1 + i, n) - 1) / i) * (1 + i) : m * n; };
  const WIDGETS = {
    cashflow: { html: sl('w-in', 'Monthly income', 5000, 150000, 1000, 35000, 'inr') + sl('w-out', 'Monthly spending', 5000, 150000, 1000, 30000, 'inr') + '<div id="w-o"></div>',
      calc: b => { const i = v(b, 'w-in'), o = v(b, 'w-out'), d = i - o; $('#w-o', b).innerHTML = big([['Monthly delta', (d >= 0 ? '+' : '') + inr(d)], ['Saved in a year', inr(Math.max(0, d * 12))], ['Months of freedom / yr', d > 0 ? (d * 12 / o).toFixed(1) : '0']], d <= 0 ? 'Outflows match or beat inflows: one emergency away from crisis.' : 'Wealth is time: each year of saving buys this many months of living if income stopped.'); } },
    budget: { html: sl('w-in', 'Monthly take-home', 10000, 200000, 1000, 35000, 'inr') + '<label class="switch" style="border:0"><span><b>High-rent city mode</b><small>60 / 20 / 20</small></span><input type="checkbox" class="tgl" id="w-city"></label><div id="w-o"></div>',
      calc: b => { const i = v(b, 'w-in'), c = $('#w-city', b).checked, sp = c ? [60, 20, 20] : [50, 30, 20]; $('#w-o', b).innerHTML = `<div class="wbar mt-s"><span style="flex-grow:${sp[0]};background:var(--sky-300)">Needs ${sp[0]}%</span><span style="flex-grow:${sp[1]};background:var(--lav-300)">Wants ${sp[1]}%</span><span style="flex-grow:${sp[2]};background:var(--cream-300)">Savings ${sp[2]}%</span></div>` + big([['Needs', inr(i * sp[0] / 100)], ['Wants', inr(i * sp[1] / 100)], ['Savings / buffer', inr(i * sp[2] / 100)]], 'Automate the savings transfer on payday, before lifestyle inflation takes over.'); } },
    buffer: { html: sl('w-ex', 'Mandatory monthly expenses', 5000, 80000, 1000, 22000, 'inr') + sl('w-mo', 'Months of cover', 3, 6, 1, 3, 'm') + sl('w-sv', 'Saved so far', 0, 400000, 1000, 3000, 'inr') + '<div id="w-o"></div>',
      calc: b => { const e = v(b, 'w-ex'), m = v(b, 'w-mo'), s = v(b, 'w-sv'), t = e * m, p = clamp(s / t, 0, 1); $('#w-o', b).innerHTML = `<div class="bar mt" style="height:14px"><i style="--w:${p * 100}%;width:${p * 100}%"></i></div>` + big([['Target buffer', inr(t)], ['Gap to close', inr(Math.max(0, t - s))], ['Funded', Math.round(p * 100) + '%']], 'Park it in a high-yield savings account or overnight liquid fund, never in speculative equities.'); } },
    debt: { html: sl('w-b', 'Credit card balance', 5000, 100000, 1000, 20000, 'inr') + sl('w-r', 'Monthly interest', 1, 4, 0.5, 3, '%') + sl('w-n', 'Months of minimum-only payments', 6, 36, 1, 24, 'm') + '<div id="w-o"></div>',
      calc: b => { const bal = v(b, 'w-b'), r = v(b, 'w-r'), n = v(b, 'w-n'), f = bal * Math.pow(1 + r / 100, n); $('#w-o', b).innerHTML = big([['Annual rate (APR)', (Math.pow(1 + r / 100, 12) * 100 - 100).toFixed(0) + '%'], ['If left to compound', inr(f)], ['Doubles in', (72 / r).toFixed(0) + ' months']], 'Compounding now works against you. Clear toxic debt before investing a rupee.'); } },
    compound: { html: sl('w-m', 'Monthly investment', 500, 20000, 500, 5000, 'inr') + sl('w-r', 'Annual return', 4, 15, 0.5, 12, '%') + sl('w-y', 'Years', 1, 40, 1, 25, 'y') + '<div id="w-o"></div>',
      calc: b => { const m = v(b, 'w-m'), r = v(b, 'w-r'), y = v(b, 'w-y'), fv = sip(m, r, y), inv = m * y * 12; $('#w-o', b).innerHTML = `<div class="wbar mt-s"><span style="flex-grow:${inv};background:var(--sky-300)">You</span><span style="flex-grow:${Math.max(0, fv - inv)};background:var(--pink-300)">Compounding</span></div>` + big([['You invest', lakh(inv)], ['Final value', lakh(fv)], ['Returns on returns', (fv / inv).toFixed(1) + 'x money']], 'Try cutting 5 years off the horizon and watch the pink shrink.'); } },
    r72: { html: sl('w-r', 'Annual interest rate', 1, 24, 0.5, 12, '%') + '<div id="w-o"></div>',
      calc: b => { const r = v(b, 'w-r'), y = 72 / r, ex = Math.log(2) / Math.log(1 + r / 100), dbl = Math.floor(24 / y); $('#w-o', b).innerHTML = big([['Rule of 72', y.toFixed(1) + ' yrs'], ['Exact maths', ex.toFixed(1) + ' yrs'], ['In 24 years', Math.pow(2, dbl) + 'x (' + dbl + ' doublings)']], 'Works in reverse for inflation: at 6% inflation, purchasing power halves every 12 years.'); } },
    savers: { html: sl('w-m', 'Monthly SIP each', 1000, 10000, 500, 3000, 'inr') + sl('w-r', 'Annual return', 6, 15, 0.5, 12, '%') + '<div id="w-o"></div>',
      calc: b => { const m = v(b, 'w-m'), r = v(b, 'w-r'); const rahul = sip(m, r, 10) * Math.pow(1 + r / 1200, 360), karan = sip(m, r, 30); const mx = Math.max(rahul, karan); $('#w-o', b).innerHTML = `<div class="stack mt"><div><div class="row between"><b>Rahul · invests age 21–30, then stops</b><span>${lakh(rahul)}</span></div><div class="bar" style="height:12px"><i style="width:${rahul / mx * 100}%;--w:${rahul / mx * 100}%"></i></div><small class="muted">Put in ${lakh(m * 120)}</small></div><div><div class="row between"><b>Karan · invests age 30–60</b><span>${lakh(karan)}</span></div><div class="bar" style="height:12px"><i style="width:${karan / mx * 100}%;--w:${karan / mx * 100}%"></i></div><small class="muted">Put in ${lakh(m * 360)}</small></div></div><p class="muted mt-s" style="font-size:.86rem">Monthly compounding, both valued at age 60. Time in the market trumps timing the market.</p>`; } },
    real: { html: sl('w-n', 'Nominal return (FD rate)', 0, 15, 0.5, 7, '%') + sl('w-i', 'Inflation', 0, 12, 0.5, 6, '%') + '<div class="slider-row"><span class="label">Income tax slab</span><span></span><div class="seg" role="group" aria-label="Tax slab" id="w-t">' + [0, 5, 10, 20, 30].map(x => `<button type="button" aria-pressed="${x === 20}" data-t="${x}">${x}%</button>`).join('') + '</div></div><div id="w-o"></div>',
      calc: b => { const n = v(b, 'w-n'), inf = v(b, 'w-i'), t = +($('#w-t [aria-pressed=true]', b) || { dataset: { t: 20 } }).dataset.t, post = n * (1 - t / 100), real = post - inf; if (!b.dataset.seg) { b.dataset.seg = 1; $('#w-t', b).onclick = e => { const x = e.target.closest('button'); if (!x) return; $$('#w-t button', b).forEach(y => y.setAttribute('aria-pressed', y === x)); WIDGETS.real.calc(b); }; } $('#w-o', b).innerHTML = big([['Post-tax return', post.toFixed(1) + '%'], ['Real return', '<span class="' + (real >= 0 ? 'up' : 'down') + '">' + (real >= 0 ? '+' : '') + real.toFixed(1) + '%</span>'], ['₹1L buys next year', inr(100000 * (1 + real / 100))]], real < 0 ? 'Your balance grew on paper, but you lost real purchasing power.' : 'You are beating inflation after tax. That is the bar.'); } },
    ownlend: { html: sl('w-e', 'Equity (ownership) share', 0, 100, 10, 60, '%') + '<div id="w-o"></div><p class="mono muted mt-s" style="font-size:.62rem">Illustrative long-run assumptions: equity ~12% with −35% bad years; debt ~7% with −2% bad years.</p>',
      calc: b => { const e = v(b, 'w-e') / 100, d = 1 - e; $('#w-o', b).innerHTML = `<div class="wbar mt-s"><span style="flex-grow:${e * 100 || .01};background:var(--sky-300)">Own ${Math.round(e * 100)}%</span><span style="flex-grow:${d * 100 || .01};background:var(--lav-300)">Lend ${Math.round(d * 100)}%</span></div>` + big([['Expected return', (e * 12 + d * 7).toFixed(1) + '%'], ['A bad year', '<span class="down">' + (e * -35 + d * -2).toFixed(1) + '%</span>'], ['Suits horizon', e > .6 ? '7+ yrs' : e > .3 ? '5+ yrs' : '1–3 yrs']]); } },
    diversify: { html: sl('w-n', 'Number of companies held (across sectors)', 1, 50, 1, 1, '') + '<div id="w-o"></div>',
      calc: b => { const n = v(b, 'w-n'), loss = 100 / n; $('#w-o', b).innerHTML = `<div class="row mt-s" style="gap:4px">${Array.from({ length: n }, (_, k) => `<span style="width:14px;height:14px;border-radius:4px;background:${k === 0 ? 'var(--pink-ink)' : 'var(--sky-300)'}"></span>`).join('')}</div>` + big([['One company collapses', '<span class="down">−' + loss.toFixed(1) + '%</span>'], ['Portfolio survives', (100 - loss).toFixed(1) + '%'], ['Risk removed', n > 1 ? 'Company-specific' : 'None']], 'You cannot diversify away a recession, but you can remove single-company failure.'); } },
    fees: { html: sl('w-m', 'Monthly SIP', 1000, 20000, 500, 5000, 'inr') + sl('w-y', 'Years', 5, 35, 1, 25, 'y') + sl('w-a', 'Active fund expense ratio', 0.5, 2.5, 0.1, 1.8, '%') + '<div id="w-o"></div>',
      calc: b => { const m = v(b, 'w-m'), y = v(b, 'w-y'), a = v(b, 'w-a'), idx = sip(m, 12 - 0.1, y), act = sip(m, 12 - a, y); $('#w-o', b).innerHTML = big([['Index fund (0.1%)', lakh(idx)], ['Active fund (' + a + '%)', lakh(act)], ['Lost to fees', '<span class="down">' + lakh(idx - act) + ' (' + Math.round((idx - act) / idx * 100) + '%)</span>']], 'Assumes the same 12% gross return for both. Fees compound just like returns.'); } },
    cycle: { html: '<p class="muted">The market drops 18% over two weeks. Your SIP is due tomorrow. What do you do?</p><div class="row mt-s" id="w-c"><button type="button" class="btn btn--sm" data-c="hold">Keep the SIP running</button><button type="button" class="btn btn--ghost btn--sm" data-c="panic">Sell everything, rebuy after recovery</button></div><div id="w-o"></div>',
      calc: b => { const c = $('#w-c', b); if (c.dataset.on) return; c.dataset.on = 1; c.onclick = e => { const x = e.target.closest('[data-c]'); if (!x) return; const path = [100, 104, 99, 86, 82, 88, 95, 103, 110, 116], hold = x.dataset.c === 'hold'; const end = hold ? 100 * 116 / 100 * 1.08 : 100 * 82 / 100 * 116 / 110; const pts = path.map((p, k) => (k * 32) + ',' + (130 - p)).join(' '); $('#w-o', b).innerHTML = `<svg viewBox="0 0 300 70" class="chart mt" style="height:110px" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="var(--blue)" stroke-width="2.5"/>${hold ? '' : '<circle cx="128" cy="48" r="5" fill="var(--pink-ink)"/><circle cx="256" cy="20" r="5" fill="var(--cream-ink)"/>'}</svg>` + big([['Your choice', hold ? 'Hold + SIP' : 'Panic sell'], ['₹100 became', inr(end)], ['Verdict', hold ? '<span class="up">Weighing machine wins</span>' : '<span class="down">Sold low, bought high</span>']], hold ? 'Rupee-cost averaging bought extra units at the dip.' : 'Selling locked in the loss; buying back after recovery meant paying more.'); TD.chime(hold ? 'good' : 'bad'); }; } }
  };

  /* ============================================================= QUIZ VIEW */
  appRoute('quiz', {
    side: 'app-quizzes', title: id => 'Quiz · ' + ((TD.topic(id) || {}).title || ''),
    render: id => {
      const t = TD.topic(id); if (!t) return shell('<p>Quiz not found. <a class="link" href="#app-quizzes">Back</a></p>');
      const q = t.questions[0], rec = S().quiz[id];
      return shell(`<div class="card qcard" data-r><div class="qprog"><span class="tag tag--lav"><i></i>Misconception detection active</span><span class="mono muted">Scenario Assessment${rec ? ' · attempt ' + (rec.attempts + 1) : ''}</span></div>
        <h2 class="h-s mt" style="line-height:1.35;font-stretch:100%">${esc(q.scenario)}</h2>
        <div class="opts" role="group" aria-label="Answer options">${q.options.map(o => `<button type="button" class="opt" aria-pressed="false" data-id="${o.id}"><span class="k">${o.id}</span>${esc(o.text)}</button>`).join('')}</div>
        <div id="qz-fb" aria-live="polite"></div>
        <div class="row between mt"><a class="link" href="#topic-${t.id}">← Review lessons</a><button type="button" class="btn" id="qz-go" disabled>Submit answer ${ARR}</button></div></div>`,
        { head: `<span class="mono muted">Concept Check · Topic ${pad(t.order)}</span><h1>${esc(t.title)}</h1>` });
    },
    mount: (root, id) => {
      const t = TD.topic(id); if (!t) return; const q = t.questions[0]; let pick = null, done = false;
      root.querySelector('.opts').onclick = e => { const o = e.target.closest('.opt'); if (!o || done) return; pick = o.dataset.id; $$('.opt', root).forEach(x => x.setAttribute('aria-pressed', x === o)); $('#qz-go', root).disabled = false; };
      $('#qz-go', root).onclick = () => {
        if (done) { TD.go('#app-quizzes'); return; }
        if (!pick) return; done = true; const o = q.options.find(x => x.id === pick), s = S();
        const rec = s.quiz[id] = s.quiz[id] || { best: 0, attempts: 0 }; rec.attempts++; rec.last = o.ok ? 100 : 0;
        $$('.opt', root).forEach(x => { x.disabled = true; const oo = q.options.find(y => y.id === x.dataset.id); if (oo.ok) x.classList.add('good'); else if (x.dataset.id === pick) x.classList.add('bad'); });
        $('#qz-fb', root).innerHTML = `<div class="note ${o.ok ? 'note--good' : 'note--bad'} fb mt"><b>${o.ok ? 'Demonstrated understanding validated' : 'Cognitive bias detected: ' + esc(o.misconception)}</b><br>${esc(o.explanation)}</div>`;
        s.hist = s.hist || []; s.hist.unshift({ when: 'Just now', topic: t.title, outcome: o.ok ? 'Validated on first submission' : 'Misconception flagged', bias: o.ok ? 'None' : o.misconception, score: o.ok ? 100 : 0 });
        if (o.ok) {
          s.streakRun = (s.streakRun || 0) + 1; const first = !rec.best; rec.best = 1; TD.save(); TD.chime('good'); const r = $('#qz-go', root).getBoundingClientRect(); TD.confetti(r.left + r.width / 2, r.top);
          if (!TD.quest('quiz', t.title) && first) TD.award(60, 'Concept check passed', '+60 XP · ' + t.title);
          if (id === 'saving-compounding') TD.badge('compounding-scholar'); if (id === 'inflation-purchasing-power') TD.badge('inflation-shield'); if (s.streakRun >= 3) TD.badge('bias-breaker');
        } else { s.streakRun = 0; s.mis.unshift({ t: o.misconception, when: 'Just now', topic: t.title }); TD.save(); TD.chime('bad'); }
        TD.save(); const b = $('#qz-go', root); b.innerHTML = 'Back to quizzes ' + ARR;
        if (!o.ok) { const r = document.createElement('button'); r.type = 'button'; r.className = 'btn btn--ghost'; r.textContent = 'Try again'; r.onclick = () => TD.go('#quiz-' + id); b.before(r); }
      };
    }
  });

  /* ============================================================== QUIZZES */
  appRoute('app-quizzes', {
    title: 'Quizzes',
    render: () => shell(`<div class="tabs" role="tablist" aria-label="Quiz sections"><button role="tab" id="qt-0" aria-selected="true" aria-controls="qpanel" data-t="0">Topic tests &amp; scores</button><button role="tab" id="qt-1" aria-selected="false" aria-controls="qpanel" data-t="1">Live adaptive test</button><button role="tab" id="qt-2" aria-selected="false" aria-controls="qpanel" data-t="2">Quiz history</button></div><div id="qpanel" role="tabpanel" aria-labelledby="qt-0"></div>`,
      { head: `<span class="mono muted">Assessment centre</span><h1>Quizzes</h1><p class="muted">Concept checks that detect the mental shortcut behind a wrong answer.</p>` }),
    mount: root => {
      const p = $('#qpanel', root);
      const tabs = [
        () => `<div class="grid g4"><div class="card stat" data-tone="sky" style="background:var(--tone)"><span>Average score</span><b data-count="80.1" data-dp="1" data-suf="%">0%</b></div><div class="card stat" data-tone="cream" style="background:var(--tone)"><span>Mastered</span><b>2/7</b></div><div class="card stat" data-tone="pink" style="background:var(--tone)"><span>Needs attention</span><b style="font-size:1.1rem;line-height:1.2">2 Topics: Inflation &amp; Stock Valuation</b></div><div class="card stat" data-tone="lav" style="background:var(--tone)"><span>Probes answered</span><b data-count="24">0</b></div></div>
          <p class="mono muted mt-s"><span class="demo">Demo learner history</span></p>
          <div class="grid g2 mt">${D.TOPICS.map((t, i) => { const q = D.QUIZ_SCORES[i], st = q.status, mine = S().quiz[t.id]; return `<div class="card card--hover" style="display:grid;gap:10px"><div class="row between"><span class="tag ${st === 'Mastered' ? 'tag--cream' : st === 'Proficient' ? 'tag--sky' : 'tag--amber'}">${st}</span><span class="mono muted">${q.qs} Qs · ${q.attempts + (mine ? mine.attempts : 0)} attempts</span></div><div class="row between" style="flex-wrap:nowrap;gap:16px"><div><b style="font-size:1.1rem">${esc(t.title)}</b><p class="muted" style="font-size:.88rem">${esc(q.blurb)}</p></div><div class="ring" style="--p:${q.score};--sz:76px;flex:none"><b style="font-size:1.05rem">${q.score}%</b></div></div><div class="row between"><span class="mono muted">Badge: ${esc(q.badge)}</span><a class="btn btn--sm ${st === 'Needs Review' ? '' : 'btn--soft'}" href="#quiz-${t.id}">${st === 'Needs Review' ? 'Retake now' : 'Practice again'} ${ARR}</a></div></div>`; }).join('')}</div>`,
        () => `<div class="card qcard" id="adp"></div>`,
        () => { const rows = (S().hist || []).concat(D.QUIZ_HISTORY); return `<div class="tablewrap"><table class="cmp"><thead><tr><th scope="col">When</th><th scope="col">Topic</th><th scope="col">Outcome</th><th scope="col">Bias detected</th><th scope="col">Score</th></tr></thead><tbody>${rows.map(r => `<tr><td class="mono" style="background:none;font-weight:400">${esc(r.when)}</td><td style="background:none">${esc(r.topic)}</td><td class="muted" style="background:none;font-weight:400">${esc(r.outcome)}</td><td style="background:none"><span class="tag ${r.bias === 'None' ? 'tag--cream' : 'tag--pink'}">${esc(r.bias)}</span></td><td style="background:none"><b>${r.score}%</b></td></tr>`).join('')}</tbody></table></div>`; }
      ];
      const show = i => { $$('[role=tab]', root).forEach(b => b.setAttribute('aria-selected', b.dataset.t == i)); p.setAttribute('aria-labelledby', 'qt-' + i); p.innerHTML = tabs[i](); TD.enhance(p); if (i === 1) adaptive($('#adp', p)); };
      $('.tabs', root).onclick = e => { const b = e.target.closest('[role=tab]'); if (b) show(+b.dataset.t); };
      $('.tabs', root).onkeydown = e => { if (!/Arrow(Left|Right)/.test(e.key)) return; const cur = +$('[aria-selected=true]', root).dataset.t, n = (cur + (e.key === 'ArrowRight' ? 1 : 2)) % 3; show(n); $('#qt-' + n).focus(); };
      show(0);
    }
  });
  function adaptive(box) {
    let qi = 0;
    const start = () => {
      const A = D.ADAPTIVE[qi];
      box.innerHTML = `<div class="qprog"><span class="tag tag--lav"><i></i>Live adaptive test · ${esc(A.topic)}</span><span class="mono muted">${esc(A.level)} · Probe 1 of 2</span></div><h2 class="h-s mt" style="line-height:1.35;font-stretch:100%">${esc(A.q)}</h2><details class="mt-s"><summary class="link" style="cursor:pointer;display:inline">Show hint</summary><p class="note mt-s">${esc(A.hint)}</p></details>
        <div class="opts">${A.o.map((o, k) => `<button type="button" class="opt" data-k="${k}"><span class="k">${'abc'[k]}</span>${esc(o.t)}</button>`).join('')}</div><div id="adp-fb" aria-live="polite"></div>`;
      $('.opts', box).onclick = e => {
        const b = e.target.closest('.opt'); if (!b || b.disabled) return; const o = A.o[+b.dataset.k];
        $$('.opt', box).forEach(x => { x.disabled = true; }); b.classList.add(o.ok ? 'good' : 'bad'); TD.chime(o.ok ? 'good' : 'bad');
        const fb = $('#adp-fb', box);
        fb.innerHTML = `${o.mis ? `<div class="note note--bad fb mt"><b>Cognitive bias detected:</b> ${esc(o.mis)}</div>` : ''}<div class="card card--tone fb mt" data-tone="sky"><span class="mono">Depth probe · 2 of 2</span><p class="mt-s" style="font-weight:700">${esc(o.probe.q)}</p><div class="opts">${o.probe.o.map((x, k) => `<button type="button" class="opt" data-k="${k}"><span class="k">${'abc'[k]}</span>${esc(x[0])}</button>`).join('')}</div><div id="adp-fb2"></div></div>`;
        $('.opts', fb).onclick = ev => {
          const c = ev.target.closest('.opt'); if (!c || c.disabled) return; const x = o.probe.o[+c.dataset.k], ok = x[1] === 1;
          $$('.opt', fb).forEach(y => { y.disabled = true; if (o.probe.o[+y.dataset.k][1]) y.classList.add('good'); }); if (!ok) c.classList.add('bad'); TD.chime(ok ? 'good' : 'bad');
          const score = (o.ok ? 50 : 0) + (ok ? 50 : 0), s = S(); s.hist = s.hist || []; s.hist.unshift({ when: 'Just now', topic: A.topic, outcome: o.ok && ok ? 'Cleared both primary and depth probe' : !o.ok && ok ? 'Trap identified & corrected on follow-up' : 'Needs another pass', bias: o.mis ? o.mis.split(':')[0] + (ok ? ' (Resolved)' : '') : 'None', score }); TD.save();
          $('#adp-fb2', fb).innerHTML = `<div class="note ${ok ? 'note--good' : 'note--bad'} fb mt">${esc(x[2])}</div><div class="row between mt"><b>Probe score: ${score}%</b><button type="button" class="btn btn--sm" id="adp-n">${qi < D.ADAPTIVE.length - 1 ? 'Next adaptive question' : 'Restart test'} ${ARR}</button></div>`;
          if (ok) TD.quest('adaptive', A.topic);
          $('#adp-n', fb).onclick = () => { qi = (qi + 1) % D.ADAPTIVE.length; start(); box.querySelector('h2').setAttribute('tabindex', '-1'); box.querySelector('h2').focus(); };
        };
      };
    };
    start();
  }

  /* ======================================================= PRACTICAL LEARNING */
  appRoute('app-practice', {
    title: 'Practical Learning',
    render: () => { const p = TD.pf(); return shell(`
      <div class="grid g4" id="pf-stats">${[['Total portfolio value', p.total, 'sky'], ['Available cash buffer', p.cash, 'cream'], ['Invested assets value', p.inv, 'lav']].map(x => `<div class="card stat" data-tone="${x[2]}" style="background:var(--tone)"><span>${x[0]}</span><b data-k="${x[0]}">${inr(x[1], 2)}</b></div>`).join('')}<div class="card stat" data-tone="pink" style="background:var(--tone)"><span>Active positions</span><b>${p.pos.length}</b></div></div>
      <div class="bento mt">
        <div class="card s5" data-r><div class="row between"><b>Allocation</b><button type="button" class="btn btn--sm" id="new-trade">+ Place new trade</button></div><div class="row mt" style="flex-wrap:nowrap;gap:18px" id="pf-alloc"></div><div id="pf-warn"></div></div>
        <div class="card s7" data-r data-d="60"><b>Holdings</b><div id="pf-hold" class="mt-s"></div></div>
        <div class="s12" data-r><div class="row between"><h2 class="h-s">Sandbox instruments</h2><span class="mono muted">Simulated prices · update every few seconds</span></div><div class="grid g3 mt-s" id="pf-ins">${D.INSTRUMENTS.map(TD.insCard).join('')}</div></div>
        <div class="card s12" data-r><b>Trade journal</b><p class="muted" style="font-size:.88rem">Every order carries its written rationale, the habit that separates investors from gamblers.</p><div id="pf-trades" class="mt-s"></div></div>
        <div class="card s12" data-r id="apex" data-tone="lav"></div>
      </div>
      <div class="note note--warn mt"><b>Educational Simulation Disclosure</b> · Virtual currency only. Prices are simulated and do not represent any real security.</div>`,
      { head: `<span class="mono muted">Practical learning</span><h1>₹10,000 Virtual Sandbox</h1><p class="muted">Experience real-world asset allocation and market fluctuations before opening a real Demat account.</p>` }); },
    mount: root => {
      const draw = () => {
        const p = TD.pf();
        $$('#pf-stats b[data-k]', root).forEach((b, i) => { b.textContent = inr([p.total, p.cash, p.inv][i], 2); });
        const parts = p.pos.map(x => [x.w, CATCOL[x.ins.category], x.ins.name]).concat([[p.cash / p.total, CATCOL.cash, 'Cash buffer']]);
        $('#pf-alloc', root).innerHTML = donut(parts, 150) + `<div class="stack" style="flex:1;font-size:.88rem">${parts.map(x => `<div class="row between" style="flex-wrap:nowrap"><span class="row" style="gap:8px;flex-wrap:nowrap"><i style="width:10px;height:10px;border-radius:3px;background:${x[1]};flex:none"></i>${esc(x[2])}</span><b>${(x[0] * 100).toFixed(1)}%</b></div>`).join('')}</div>`;
        const big = p.pos.find(x => x.w > .6), eq = p.pos.filter(x => x.ins.category === 'equity').reduce((a, x) => a + x.w, 0);
        $('#pf-warn', root).innerHTML = big ? `<div class="note note--warn mt"><b>Concentration risk alert</b><br>${esc(big.ins.name)} is ${(big.w * 100).toFixed(0)}% of your portfolio. Above 60% in one instrument, its bad year becomes your bad year (unsystematic risk).</div>` : `<div class="note note--good mt"><b>Prudent diversification metric</b><br>Equity: ${(eq * 100).toFixed(0)}% | Defensive: ${(100 - eq * 100).toFixed(0)}%. Complies with risk guardrails.</div>`;
        $('#pf-hold', root).innerHTML = p.pos.length ? p.pos.map(x => { const pl = (TD.px[x.id].p - x.avg) * x.u; return `<div class="trade-row"><span><b>${esc(x.ins.name)}</b><small>${x.u} units · avg ${inr(x.avg, 2)}</small></span><span class="mono">${inr(x.v, 2)}</span><span class="${pl >= 0 ? 'up' : 'down'}" style="font-weight:800">${pl >= 0 ? '+' : ''}${inr(pl, 2)}</span><button type="button" class="btn btn--ghost btn--sm" data-trade="${x.id}" data-side="SELL">Sell</button></div>`; }).join('') : '<p class="muted">No positions yet. All ₹10,000 is in cash.</p>';
        $('#pf-trades', root).innerHTML = S().pf.trades.map(t => { const ins = D.INSTRUMENTS.find(i => i.id === t.id); return `<div class="trade-row"><span><b><span class="tag ${t.side === 'BUY' ? 'tag--cream' : 'tag--pink'}">${t.side}</span> ${t.u} × ${esc(ins.name)}</b><small>“${esc(t.why || 'No rationale recorded')}”</small></span><span class="mono">${inr(t.u * t.px, 2)}</span><span class="mono muted">${esc(t.when)}</span><span></span></div>`; }).join('');
      };
      draw(); TD.cleanups.push(TD.on('tick', () => { draw(); TD.liveIns(root); }), TD.on('trade', draw));
      root.addEventListener('click', e => { const b = e.target.closest('[data-trade]'); if (b) trade(b.dataset.trade, b.dataset.side); if (e.target.closest('#new-trade')) trade(); });
      apex($('#apex', root));
    }
  });

  function trade(id, side) {
    const s = S(); id = id || 'nifty50'; side = side || 'BUY'; let units = 1;
    TD.modal(`<span class="mono muted">Place new trade</span><h2 id="modal-title" class="h-m mt-s">Execute Virtual Order</h2>
      <form class="stack mt" id="tr-f" novalidate>
        <div class="field"><label for="tr-i">Instrument</label><select class="input" id="tr-i">${D.INSTRUMENTS.map(i => `<option value="${i.id}" ${i.id === id ? 'selected' : ''}>${esc(i.name)} · ${i.ticker}</option>`).join('')}</select></div>
        <div class="field"><span class="label" id="tr-ol">Order type</span><div class="seg" role="group" aria-labelledby="tr-ol" id="tr-s"><button type="button" data-s="BUY" aria-pressed="${side === 'BUY'}">Buy</button><button type="button" data-s="SELL" aria-pressed="${side === 'SELL'}">Sell</button></div></div>
        <div class="field"><label for="tr-u">Units</label><input class="input" id="tr-u" type="number" min="1" step="1" value="1" inputmode="numeric"></div>
        <div class="field"><label for="tr-w">Investment rationale ${s.settings.rationale ? '(Required)' : '(Optional)'}</label><textarea class="input" id="tr-w" maxlength="240" placeholder="Why are you allocating here? (e.g. 5-yr compounding horizon)"></textarea></div>
        <div class="card card--tone" data-tone="sky" style="padding:16px"><div class="row between"><span>Total order cost</span><b id="tr-c" style="font-size:1.3rem"></b></div><p class="muted" id="tr-m" style="font-size:.84rem"></p></div>
        <div id="tr-g"></div>
        <button class="btn btn--lg" type="submit">Confirm &amp; execute virtual order →</button>
      </form>`, c => {
      const f = $('#tr-f', c), upd = () => {
        id = $('#tr-i', c).value; units = Math.max(0, Math.floor(+$('#tr-u', c).value || 0)); const px = TD.px[id].p, cost = px * units, h = s.pf.h[id];
        $('#tr-c', c).textContent = inr(cost, 2);
        $('#tr-m', c).textContent = side === 'BUY' ? 'Cash available: ' + inr(s.pf.cash, 2) + ' · price ' + inr(px, 2) : 'You hold ' + (h ? h.u : 0) + ' units · price ' + inr(px, 2);
        const p = TD.pf(), cur = (h ? h.u : 0) * px, nw = side === 'BUY' ? (cur + cost) / p.total : (cur - cost) / p.total;
        $('#tr-g', c).innerHTML = side === 'BUY' && nw > .6 ? `<div class="note note--warn"><b>Concentration risk alert</b><br>After this order, ${(nw * 100).toFixed(0)}% of your portfolio would sit in one instrument.</div>` : '';
      };
      f.oninput = upd; $('#tr-s', c).onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; side = b.dataset.s; $$('#tr-s button', c).forEach(x => x.setAttribute('aria-pressed', x === b)); upd(); };
      upd();
      f.onsubmit = e => {
        e.preventDefault(); const why = $('#tr-w', c).value.trim(), px = TD.px[id].p, cost = px * units, h = s.pf.h[id] = s.pf.h[id] || { u: 0, avg: px };
        const bad = (el, msg) => { el.classList.remove('err'); void el.offsetWidth; el.classList.add('err'); el.setAttribute('aria-invalid', 'true'); el.focus(); TD.toast(msg, '', '!'); };
        if (!units) return bad($('#tr-u', c), 'Enter at least 1 unit');
        if (side === 'BUY' && cost > s.pf.cash) return bad($('#tr-u', c), 'Not enough virtual cash');
        if (side === 'SELL' && units > h.u) return bad($('#tr-u', c), 'You only hold ' + h.u + ' units');
        if (s.settings.rationale && why.length < 8) return bad($('#tr-w', c), 'Write a one-sentence rationale first');
        if (side === 'BUY') { h.avg = (h.avg * h.u + cost) / (h.u + units); h.u += units; s.pf.cash -= cost; } else { h.u -= units; s.pf.cash += cost; }
        const ins = D.INSTRUMENTS.find(i => i.id === id);
        s.pf.trades.unshift({ id, side, u: units, px, why, when: new Date().toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) }); TD.save();
        TD.closeModal(); TD.toast('Successfully executed ' + side + ' of ' + units + ' units', ins.name + ' · ' + inr(cost, 2), '✓'); TD.chime('good');
        TD.quest('trade');
        const p = TD.pf(); if (p.pos.length >= 3 && p.pos.every(x => x.w <= .6) && p.cash / p.total >= .1) TD.badge('balanced-allocator');
        TD.emit('trade');
        if (document.body.dataset.route !== 'app-practice') TD.go('#app-practice');
      };
    });
  }

  function apex(box) {
    const A = D.APEX, s = S();
    box.innerHTML = `<div class="row between"><div><span class="mono muted">Paper Company Analysis</span><h2 class="h-s mt-s">${esc(A.name)}</h2><p class="muted">${esc(A.sector)} · ${esc(A.mcap)} · ${esc(A.price)}</p></div><span class="tag"><i></i>Case study · fictional company</span></div>
      <div class="bento mt"><div class="s5 stack"><dl class="kv card" style="grid-template-columns:auto 1fr">${A.metrics.map(m => `<dt>${esc(m[0])}</dt><dd>${esc(m[1])}</dd>`).join('')}</dl><div class="note note--good"><b>Moat</b><br>${esc(A.moat)}</div><div class="note note--warn"><b>Red flags in the filing</b><br>${esc(A.flags)}</div></div>
      <form class="s7 stack" id="ap-f" novalidate><div class="field"><label for="ap-m">1. What is Apex’s competitive moat?</label><textarea class="input" id="ap-m" required></textarea></div><div class="field"><label for="ap-d">2. How healthy is the balance sheet &amp; debt?</label><textarea class="input" id="ap-d" required></textarea></div>
        <div class="field"><span class="label" id="ap-vl">3. Your verdict</span><div class="seg" role="group" aria-labelledby="ap-vl" id="ap-v">${['BUY', 'HOLD', 'AVOID'].map(x => `<button type="button" aria-pressed="false" data-v="${x}">${x}</button>`).join('')}</div></div>
        <div class="field"><label for="ap-s">4. One-paragraph summary</label><textarea class="input" id="ap-s" required></textarea></div>
        <button class="btn" type="submit">Submit report for Socratic AI audit →</button><div id="ap-out" aria-live="polite"></div></form></div>`;
    let verdict = null;
    $('#ap-v', box).onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; verdict = b.dataset.v; $$('#ap-v button', box).forEach(x => x.setAttribute('aria-pressed', x === b)); };
    $('#ap-f', box).onsubmit = e => {
      e.preventDefault(); const f = ['#ap-m', '#ap-d', '#ap-s'].map(x => $(x, box)); const empty = f.find(x => x.value.trim().length < 5);
      if (empty) { empty.classList.remove('err'); void empty.offsetWidth; empty.classList.add('err'); empty.focus(); TD.toast('Complete every field', 'The audit needs all 4 answers', '!'); return; }
      if (!verdict) { TD.toast('Pick a verdict', 'BUY, HOLD or AVOID', '!'); return; }
      const out = $('#ap-out', box); out.innerHTML = `<div class="note mt"><span class="typing" style="padding:0 8px 0 0"><i></i><i></i><i></i></span>AI Auditor examining balance sheet &amp; report...</div>`;
      setTimeout(() => {
        const txt = f.map(x => x.value).join(' '), debt = /debt|leverag|interest|coverage|1\.45|borrow/i.test(txt), pe = /p\/?e|valuation|38|expensive|stretched|multiple/i.test(txt), fcf = /cash ?flow|fcf/i.test(txt);
        const g = debt && verdict !== 'BUY' ? 'A-' : debt ? 'B' : 'C+';
        out.innerHTML = `<div class="card mt" style="display:grid;grid-template-columns:auto 1fr;gap:20px;align-items:start"><span class="grade ${g === 'C+' ? 'c' : ''}">${g}</span><div class="stack"><b>Socratic audit verdict</b>
          <div><span class="mono muted">What you got right</span><ul class="ticks mt-s">${A.good.map(x => `<li>${esc(x)}</li>`).join('')}${pe ? `<li>${esc(A.warnPE)}</li>` : ''}</ul></div>
          ${debt ? '' : `<div class="note note--bad">${esc(A.missDebt)}</div>`}${fcf ? '' : `<div class="note note--warn">${esc(A.missFCF)}</div>`}
          <div><span class="mono muted">Recommended lessons</span><ul class="mt-s" style="padding-left:18px">${A.lessons.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
          <p class="mono muted" style="font-size:.6rem">Preview: rule-based audit. The live AI auditor connects in Phase 2.</p></div></div>`;
        s.apex = g; TD.save(); TD.chime(g === 'C+' ? 'bad' : 'good'); TD.quest('apex', 'Grade ' + g);
      }, TD.reduced ? 100 : 1800);
    };
  }

  /* ============================================================ FINN COACH */
  appRoute('app-coach', {
    title: 'Finn AI Coach',
    render: () => shell(`<div class="bento">
      <div class="s8"><div class="chatbox" style="display:flex;flex-direction:column;height:min(620px,calc(100vh - 260px));min-height:440px"><div class="chatbox__h"><svg viewBox="0 0 200 220" aria-hidden="true"><use href="#finn"/></svg><div><b>Finn Coach</b><span class="mono">Socratic AI companion · Grounded in syllabus</span></div><span class="tag tag--cream" style="margin-left:auto"><i></i>Anti-speculation guardrails</span></div>
        <div class="msgs" id="cc-msgs" role="log" aria-live="polite" style="flex:1"></div>
        <div class="chips" id="cc-chips" style="padding:0 16px 10px"></div>
        <form class="ask" id="cc-ask" autocomplete="off"><label class="sr" for="cc-in">Ask Finn</label><input id="cc-in" maxlength="200" placeholder="Ask Finn about cashflow, compounding, inflation, risk..."><button class="btn btn--sm" type="submit">Ask Finn</button></form></div>
        <p class="mono muted mt-s" style="font-size:.62rem">Preview: Finn answers from a syllabus-grounded script. The live AI model connects in Phase 2.</p></div>
      <aside class="s4 stack" style="align-content:start">
        <div class="card" data-tone="lav" style="background:var(--tone);text-align:center"><svg viewBox="0 0 200 220" style="width:140px;margin:0 auto" aria-hidden="true"><use href="#finn"/></svg><b class="mt-s" style="display:block">Finn, your money uncle</b><p class="muted" style="font-size:.88rem">Asks before he tells. Never sells you anything.</p></div>
        <div class="card"><b>Socratic rigor</b><p class="muted" style="font-size:.86rem">How hard should Finn push back?</p><div class="seg mt-s" role="group" aria-label="Socratic rigor" id="cc-rig">${['gentle', 'standard', 'rigorous'].map(r => `<button type="button" data-r="${r}" aria-pressed="${S().settings.rigor === r}">${r[0].toUpperCase() + r.slice(1)}</button>`).join('')}</div></div>
        <div class="card"><b>Finn will never</b><ul class="ticks crosses mt-s" style="font-size:.9rem"><li>Recommend specific stocks or crypto tokens.</li><li>Predict market tops, bottoms, or price targets.</li><li>Encourage leveraged options or day-trading.</li></ul></div>
      </aside></div>`,
      { head: `<span class="mono muted">Finn AI coach</span><h1>Meet Finn, Your Learning Coach</h1><p class="muted">Interactive Socratic dialogue that probes high-yield promises and builds first-principles judgment without stock tips</p>` }),
    mount: root => {
      const T = TD.finn.thread($('#cc-msgs', root), $('#cc-chips', root)); T.add('f', TD.finn.GREET);
      $('#cc-ask', root).onsubmit = e => { e.preventDefault(); const i = $('#cc-in', root); T.ask(i.value); i.value = ''; };
      $('#cc-rig', root).onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; S().settings.rigor = b.dataset.r; TD.save(); $$('#cc-rig button', root).forEach(x => x.setAttribute('aria-pressed', x === b)); TD.toast('Socratic rigor: ' + b.textContent, 'Finn adapts his follow-ups', '⚙'); };
    }
  });

  /* ============================================================ PLAYGROUND */
  const CALCS = [
    ['1. Loan EMI', 'Loan EMI Parameters', sl('c-p', 'Loan amount', 50000, 10000000, 25000, 500000, 'inr') + sl('c-r', 'Interest rate (% p.a.)', 1, 20, 0.25, 8.5, '%') + sl('c-n', 'Loan tenure', 1, 30, 1, 5, 'y'),
      b => { const P = v(b, 'c-p'), r = v(b, 'c-r') / 1200, n = v(b, 'c-n') * 12, e = P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1); $('#c-n-o', b).textContent = n / 12 + ' Years (' + n + ' Months)'; return [['Monthly installment (EMI)', inr(Math.round(e)), 'per month'], ['Total interest payable', inr(Math.round(e * n - P))], ['Total payment (Principal + Interest)', inr(Math.round(e * n))], 'Longer tenures lower your monthly EMI but dramatically inflate total interest paid to the bank.']; }],
    ['2. Mutual Fund SIP', 'Systematic Investment Plan (SIP) Inputs', sl('c-m', 'Monthly investment', 500, 100000, 500, 5000, 'inr') + sl('c-r', 'Expected annual return rate (CAGR)', 1, 30, 0.5, 12, '%') + sl('c-y', 'Time horizon', 1, 40, 1, 10, 'y'),
      b => { const m = v(b, 'c-m'), r = v(b, 'c-r'), y = v(b, 'c-y'), fv = sip(m, r, y), inv = m * y * 12; return [['Expected maturity wealth', inr(Math.round(fv)), inr(Math.round(fv - inv)) + ' in pure compounding returns'], ['Total invested capital', inr(inv)], ['Estimated returns (gains)', inr(Math.round(fv - inv)) + ' · ' + (fv / inv).toFixed(2) + 'x capital'], 'In a 10-year SIP with discipline, your compounding returns often surpass your total principal contributions.']; }],
    ['3. Stock CAGR', 'Stock Purchase & Exit Metrics', sl('c-b', 'Buy price (₹)', 10, 5000, 5, 500, 'inr') + sl('c-s', 'Selling / target price (₹)', 10, 10000, 5, 1000, 'inr') + sl('c-q', 'Quantity (shares)', 1, 1000, 1, 10, '') + sl('c-y', 'Holding period', 1, 30, 1, 10, 'y'),
      b => { const bu = v(b, 'c-b'), se = v(b, 'c-s'), q = v(b, 'c-q'), y = v(b, 'c-y'), g = (se - bu) * q, cagr = (Math.pow(se / bu, 1 / y) - 1) * 100; return [['Compound annual growth (CAGR)', cagr.toFixed(2) + '%', 'per year over ' + y + ' yrs'], ['Absolute profit / loss', (g >= 0 ? '+' : '') + inr(g)], ['Total return', ((se / bu - 1) * 100).toFixed(1) + '%'], 'A 100% gain over 10 years is ~7.2% CAGR, while over 3 years it is ~26% CAGR. Always normalize with holding duration.']; }],
    ['4. Dividend Yield', 'Dividend Income Inputs', sl('c-px', 'Share price (₹)', 10, 5000, 5, 1200, 'inr') + sl('c-dv', 'Annual dividend per share (₹)', 0, 200, 0.5, 36, 'inr') + sl('c-q', 'Shares held', 1, 2000, 1, 100, ''),
      b => { const px = v(b, 'c-px'), dv = v(b, 'c-dv'), q = v(b, 'c-q'), y = dv / px * 100; return [['Dividend yield', y.toFixed(2) + '%', 'on current price'], ['Annual dividend income', inr(dv * q)], ['Monthly equivalent', inr(Math.round(dv * q / 12))], 'Reinvesting dividends back into acquiring shares compounds cashflow exponentially over long investment horizons.']; }]
  ];
  appRoute('app-playground', {
    title: 'Playground',
    render: () => shell(`<div class="tabs" role="tablist" aria-label="Calculators">${CALCS.map((c, i) => `<button role="tab" id="pt-${i}" aria-selected="${i === 0}" aria-controls="ppanel" data-t="${i}">${c[0]}</button>`).join('')}</div><div id="ppanel" role="tabpanel" aria-labelledby="pt-0"></div>`,
      { head: `<span class="mono muted">Financial calculators</span><h1>Learning Playground</h1><p class="muted">Simulate loan EMIs, mutual fund compounding, stock CAGRs, and dividend cashflows</p>` }),
    mount: root => {
      const p = $('#ppanel', root); let used = false;
      const show = i => {
        $$('[role=tab]', root).forEach(b => b.setAttribute('aria-selected', b.dataset.t == i)); p.setAttribute('aria-labelledby', 'pt-' + i);
        p.innerHTML = `<div class="bento"><div class="card s7"><b>${esc(CALCS[i][1])}</b><div class="stack mt">${CALCS[i][2]}</div></div><div class="card s5" data-tone="sky" style="background:linear-gradient(150deg,var(--sky-100),var(--lav-100));border:0" id="pc-o" aria-live="polite"></div></div>`;
        const run = () => { const r = CALCS[i][3](p); $('#pc-o', p).innerHTML = `<span class="mono muted">${esc(r[0][0])}</span><div class="out" style="font-size:clamp(2rem,4vw,3rem);font-weight:900;font-stretch:115%;letter-spacing:-.03em">${r[0][1]}</div><p class="muted">${esc(r[0][2] || '')}</p><dl class="kv mt" style="grid-template-columns:1fr auto">${r.slice(1, 3).map(x => `<dt>${esc(x[0])}:</dt><dd>${esc(x[1])}</dd>`).join('')}</dl><div class="note mt" data-tone="lav"><b>Insight:</b> ${esc(r[3])}</div>`; };
        p.oninput = () => { run(); if (!used) { used = true; TD.quest('calc'); } }; run();
      };
      $('.tabs', root).onclick = e => { const b = e.target.closest('[role=tab]'); if (b) show(+b.dataset.t); };
      $('.tabs', root).onkeydown = e => { if (!/Arrow(Left|Right)/.test(e.key)) return; const cur = +$('[aria-selected=true]', root).dataset.t, n = (cur + (e.key === 'ArrowRight' ? 1 : 3)) % 4; show(n); $('#pt-' + n).focus(); };
      show(0);
    }
  });

  /* =============================================================== PROFILE */
  appRoute('app-profile', {
    title: 'Profile',
    render: () => {
      const s = S(), L = TD.level(), q = s.quiz;
      const sc = id => (q[id] && q[id].best ? 15 : 0);
      const axes = [['Cashflow', clamp(55 + TD.topicDone(D.TOPICS[0]) * 10 + sc('money-foundations'), 0, 100)], ['Compounding', clamp(50 + TD.topicDone(D.TOPICS[1]) * 12 + sc('saving-compounding'), 0, 100)], ['Risk', clamp(35 + TD.topicDone(D.TOPICS[4]) * 25 + sc('risk-diversification'), 0, 100)], ['Valuation', clamp(25 + TD.topicDone(D.TOPICS[6]) * 25 + sc('stock-markets-decision-making') + (s.apex ? 15 : 0), 0, 100)]];
      const pt = (i, r) => { const a = -Math.PI / 2 + i * Math.PI / 2; return [100 + Math.cos(a) * r * .7, 100 + Math.sin(a) * r * .7]; };
      const shape = axes.map((a, i) => pt(i, a[1]).join(',')).join(' ');
      return shell(`<div class="bento">
        <div class="card s4" data-r style="text-align:center;display:grid;justify-items:center;gap:8px"><span class="av" style="width:84px;height:84px;font-size:2rem">G</span><h2 class="h-s">${esc(s.user.name)}</h2><p class="muted">${esc(s.user.email)}</p><span class="tag tag--sky">${esc((D.TRACKS.find(t => t.id === s.user.track) || D.TRACKS[0]).title)}</span>
          <dl class="kv mt" style="text-align:left"><dt>Baseline</dt><dd>${s.baselineScore != null ? s.baselineScore : 80}%</dd><dt>Mastery</dt><dd>${TD.mastery()}%</dd><dt>Streak</dt><dd>🔥 ${s.streak} days</dd></dl></div>
        <div class="card s4" data-r data-d="60"><b>Understanding radar</b><p class="muted" style="font-size:.84rem">Demonstrated reasoning, not video clicks.</p>
          <svg class="radar mt-s" viewBox="0 0 200 200" role="img" aria-label="${axes.map(a => a[0] + ' ' + a[1] + '%').join(', ')}">${[25, 50, 75, 100].map(r => `<polygon class="grid-l" points="${axes.map((_, i) => pt(i, r).join(',')).join(' ')}"/>`).join('')}${axes.map((_, i) => `<line class="grid-l" x1="100" y1="100" x2="${pt(i, 100)[0]}" y2="${pt(i, 100)[1]}"/>`).join('')}<polygon class="shape" points="${shape}"/>${axes.map((a, i) => { const p = pt(i, 122); return `<text x="${p[0]}" y="${p[1] + 3}" text-anchor="middle">${a[0]} ${a[1]}</text>`; }).join('')}</svg></div>
        <div class="card s4" data-r data-d="120" data-tone="lav" style="background:var(--tone)"><b>Trail level</b><div class="stat mt"><b>${L.name}</b><span>Level ${L.n} · ${s.xp} XP</span></div><div class="bar mt"><i style="--w:${Math.round(L.pct * 100)}%"></i></div><p class="muted mt-s" style="font-size:.86rem">${L.next ? L.toNext + ' XP to ' + L.next : 'Summit reached.'}</p>
          <div class="mini-list mt">${TD.LEVELS.map((l, i) => `<div class="mini" data-tone="white" style="${i > L.i ? 'border:1.5px dashed var(--line-2);background:transparent' : ''}"><span class="n">${i + 1}</span><span><b style="font-size:.88rem">${l[0]}</b><small>${l[1]} XP</small></span><span>${i <= L.i ? '✓' : '<span class="mono muted">Locked</span>'}</span></div>`).join('')}</div></div>
        <div class="card s7" data-r><b>Skill badges</b><div class="grid mt" style="grid-template-columns:repeat(auto-fill,minmax(130px,1fr))">${badgeGrid()}</div></div>
        <div class="card s5" data-r data-d="60"><b>Misconceptions log</b><p class="muted" style="font-size:.84rem">Mental shortcuts Finn has caught, so you can watch for them.</p><div class="mini-list mt-s">${s.mis.slice(0, 6).map(m => `<div class="mini" data-tone="pink"><span class="n">!</span><span><b style="font-size:.9rem">${esc(m.t)}</b><small>${esc(m.topic || '')} · ${esc(m.when)}</small></span></div>`).join('') || '<p class="muted">None yet.</p>'}</div></div>
      </div>`, { head: `<span class="mono muted">Learner profile</span><h1>Your Understanding Tracker</h1>` });
    }
  });

  /* ============================================================== SETTINGS */
  appRoute('app-settings', {
    title: 'Settings',
    render: () => { const s = S(), st = s.settings; return shell(`<div class="bento">
      <div class="card s6" data-r><b>Appearance</b><p class="muted" style="font-size:.86rem">Theme</p><div class="seg mt-s" role="group" aria-label="Theme" id="st-theme">${['light', 'dark', 'system'].map(t => `<button type="button" data-v="${t}" aria-pressed="${st.theme === t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div>
        <p class="muted mt" style="font-size:.86rem">Socratic rigor</p><div class="seg mt-s" role="group" aria-label="Socratic rigor" id="st-rig">${['gentle', 'standard', 'rigorous'].map(t => `<button type="button" data-v="${t}" aria-pressed="${st.rigor === t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div></div>
      <div class="card s6" data-r data-d="60"><b>Learning preferences</b>${[['rationale', 'Mandatory trade rationale', 'Every sandbox order needs a written reason'], ['audio', 'Interactive audio feedback (chimes)', 'Soft sounds for correct answers and quests'], ['srs', 'Daily SRS reminder', 'Nudge to revise concept sheets each day'], ['news', 'Live financial news & IPOs', 'Show the market briefing on your home']].map(x => `<label class="switch"><span><b>${x[1]}</b><small>${x[2]}</small></span><input type="checkbox" class="tgl" data-k="${x[0]}" ${st[x[0]] ? 'checked' : ''}></label>`).join('')}</div>
      <form class="card s6" data-r id="st-acc" novalidate><b>Account</b><div class="field mt"><label for="st-n">Display name</label><input class="input" id="st-n" value="${esc(s.user.name)}" maxlength="40"></div><div class="field mt-s"><label for="st-e">Email</label><input class="input" id="st-e" type="email" value="${esc(s.user.email)}"></div><button class="btn mt" type="submit">Save preferences</button></form>
      <div class="card s6" data-r data-d="60"><b>Your data (DPDP)</b><p class="muted" style="font-size:.86rem">Export your progress records or erase everything.</p><div class="row mt"><button type="button" class="btn btn--soft btn--sm" id="st-x">Export progress (JSON)</button><button type="button" class="btn btn--ghost btn--sm" id="st-r">Reset progress</button><a class="btn btn--ghost btn--sm" href="#privacy" data-scroll-to="erase">DPDP erasure →</a></div></div>
    </div>`, { head: `<span class="mono muted">Preferences</span><h1>Settings</h1>` }); },
    mount: root => {
      const s = S();
      $('#st-theme', root).onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; s.settings.theme = b.dataset.v; TD.save(); TD.applyTheme(); $$('#st-theme button', root).forEach(x => x.setAttribute('aria-pressed', x === b)); };
      $('#st-rig', root).onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; s.settings.rigor = b.dataset.v; TD.save(); $$('#st-rig button', root).forEach(x => x.setAttribute('aria-pressed', x === b)); };
      $$('.tgl[data-k]', root).forEach(t => t.onchange = () => { s.settings[t.dataset.k] = t.checked; TD.save(); if (t.dataset.k === 'audio' && t.checked) TD.chime('good'); });
      $('#st-acc', root).onsubmit = e => { e.preventDefault(); const n = $('#st-n', root).value.trim(), m = $('#st-e', root).value.trim(); if (!n || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) { TD.toast('Check name and email', '', '!'); return; } s.user.name = n; s.user.email = m; TD.save(); TD.toast('Preferences saved', 'Stored in this browser', '✓'); };
      $('#st-x', root).onclick = () => { const json = JSON.stringify(s, null, 2); TD.modal(`<h2 id="modal-title" class="h-s">Your progress export</h2><p class="muted mt-s">Copy this JSON to keep a portable record of your learning data.</p><textarea class="input mt" readonly style="min-height:240px;font-family:var(--f-m);font-size:.74rem" aria-label="Progress JSON">${esc(json)}</textarea><button class="btn mt" type="button" id="cp">Copy JSON</button>`, c => { $('#cp', c).onclick = () => TD.copy(json, 'Progress JSON copied'); }); };
      $('#st-r', root).onclick = () => TD.modal(`<h2 id="modal-title" class="h-s">Reset all progress?</h2><p class="muted mt-s">XP, quests, badges, lessons and sandbox return to the demo starting point.</p><div class="row mt"><button class="btn" type="button" id="rs">Reset</button><button class="btn btn--ghost" type="button" data-close>Cancel</button></div>`, c => { $('#rs', c).onclick = () => { TD.reset(); S().signedIn = true; TD.save(); TD.applyTheme(); TD.hud(); TD.closeModal(); TD.toast('Progress reset', 'Fresh start', '↺'); TD.go('#app'); }; });
    }
  });

  /* ================================================================= ADMIN */
  TD.route('admin', {
    app: true, title: 'Admin portal',
    render: () => { const h = S().admin.hidden; return shell(`<div class="note note--warn" style="margin-bottom:18px"><b>Demo figures.</b> Cohort numbers below are illustrative placeholders from the draft, not real platform data.</div>
      <div class="grid g4">${D.ADMIN.stats.map((x, i) => `<div class="card stat" data-tone="${TONES[i]}" style="background:var(--tone)" data-r data-d="${i * 60}"><span>${esc(x[0])}</span><b>${esc(x[1])}</b><span>${esc(x[2])}</span></div>`).join('')}</div>
      <div class="bento mt"><div class="card s6" data-r><b>Curriculum Module Visibility Manager</b><div class="mt-s">${D.TOPICS.map(t => `<div class="adm-row"><span><b style="font-size:.92rem">${pad(t.order)} · ${esc(t.title)}</b><small class="muted" style="display:block">${t.lessons.length} lessons · SEBI-aligned review</small></span><span class="tag ${h[t.id] ? 'tag--pink' : 'tag--cream'}" data-st="${t.id}">${h[t.id] ? 'Hidden' : 'Published'}</span><input type="checkbox" class="tgl" data-t="${t.id}" aria-label="Publish ${esc(t.title)}" ${h[t.id] ? '' : 'checked'}></div>`).join('')}</div></div>
      <div class="card s6" data-r data-d="60"><b>Calibrated Question Bank</b><p class="muted" style="font-size:.86rem">Every distractor is tagged with the misconception it detects.</p><div class="stack mt-s">${D.TOPICS.map(t => { const q = t.questions[0]; return `<details class="card" style="padding:14px 16px"><summary style="cursor:pointer;font-weight:700">${esc(t.title)}</summary><p class="mt-s" style="font-size:.9rem">${esc(q.scenario)}</p><div class="chips mt-s">${q.options.filter(o => !o.ok).map(o => `<span class="tag tag--pink">${esc(o.misconception)}</span>`).join('')}</div></details>`; }).join('')}</div></div></div>
      <a class="btn mt" href="#app">Return to Learner Workspace ${ARR}</a>`, { head: `<span class="mono muted">Admin portal</span><h1>Platform Overview</h1>` }); },
    mount: root => { $$('.tgl[data-t]', root).forEach(t => t.onchange = () => { const h = S().admin.hidden; h[t.dataset.t] = !t.checked; TD.save(); const tag = $('[data-st="' + t.dataset.t + '"]', root); tag.textContent = t.checked ? 'Published' : 'Hidden'; tag.className = 'tag ' + (t.checked ? 'tag--cream' : 'tag--pink'); }); }
  });

  TD.app = { trade };
})();
