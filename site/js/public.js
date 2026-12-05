/* TO DIRECT · public views (marketing pages, sign-in, onboarding, baseline). Copy from the client draft. */
(function () {
  'use strict';
  const TD = window.TD, D = TD.D, $ = TD.$, $$ = TD.$$, esc = TD.esc, inr = TD.inr;
  const pad = n => String(n).padStart(2, '0');
  const TONES = ['orange', 'sky', 'pink', 'cream', 'lav'];

  /* ---------- footer ---------- */
  TD.footer = () => `
  <footer class="foot">
    <div class="foot__grid">
      <div class="stack">
        <a class="logo" href="#home"><svg class="logo__mark" aria-hidden="true"><use href="#logo-mark"/></svg><span class="logo__word"><span>to</span><em>direct</em></span></a>
        <p class="muted" style="max-width:38ch">TO DIRECT is a premium financial education platform for college students, beginners, and young professionals. Our mission is simple: learn before you invest.</p>
        <span class="tag tag--cream">Strictly educational • SEBI non-advisory compliant</span>
      </div>
      <div><h4>Curriculum</h4><ul>${D.TOPICS.map(t => `<li><a href="#topic-${t.id}">${t.order}. ${esc(t.title.replace('Decision-Making', 'Psychology'))}</a></li>`).join('')}</ul></div>
      <div><h4>Platform Tools</h4><ul><li><a href="#how-it-works">The 6-Stage Journey</a></li><li><a href="#practice">₹10,000 Sandbox</a></li><li><a href="#how-it-works">Misconception Engine</a></li><li><a href="#app-coach">Finn AI Companion</a></li><li><a href="#baseline">Baseline Diagnostic</a></li></ul></div>
      <div><h4>Trust &amp; Legal</h4><ul><li><a href="#about">Pedagogical Charter</a></li><li><a href="#privacy">Privacy Policy (DPDP Act)</a></li><li><a href="#terms">Terms of Education</a></li><li><a href="#privacy" data-scroll-to="erase">Account Deletion</a></li><li><a href="#curriculum">Curriculum Portal</a></li><li><a href="#admin">Admin Portal (demo)</a></li></ul></div>
    </div>
    <div class="foot__legal">
      <p>© 2026 TO DIRECT Inc. All rights reserved.<br>Disclaimer: TO DIRECT is an educational simulation platform. It does not provide registered investment advice, stock tips, or broker services. Simulated gains in the ₹10,000 sandbox do not guarantee real-world returns.</p>
      <div class="row"><a class="link" href="#privacy">Privacy</a><a class="link" href="#terms">Terms</a><a class="link" href="#about">Safety</a></div>
    </div>
  </footer>`;

  const G = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2-1.9 3.2-4.7 3.2-8z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7H2.1a11 11 0 0 0 0 9.9z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4z"/></svg>';
  const MS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#F25022" d="M2 2h9.5v9.5H2z"/><path fill="#7FBA00" d="M12.5 2H22v9.5h-9.5z"/><path fill="#00A4EF" d="M2 12.5h9.5V22H2z"/><path fill="#FFB900" d="M12.5 12.5H22V22h-9.5z"/></svg>';
  const MAIL = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>';
  const ARR = '<span class="arr" aria-hidden="true">→</span>';

  /* =================================================================== HOME */
  TD.route('home', {
    render: () => `
    <section class="sec hero" data-tone="sky" id="top">
      <div class="wrap hero__grid">
        <div>
          <span class="eyebrow">India's first youth-focused investment learning platform</span>
          <h1 class="h-xl"><span class="ln"><span>Learn before</span></span><span class="ln"><span><span class="serif">you</span></span></span><span class="ln"><span class="hero__inv">Invest.</span></span></h1>
          <p class="hero__sub">India's First Youth Focused Financial Investment Learning Platform.</p>
          <div class="hero__sso">
            <a class="sso" href="#sign-in" data-cursor="Sign up">${G}Sign up with Google${ARR}</a>
            <a class="sso" href="#sign-in" data-cursor="Sign up">${MS}Sign up with Microsoft${ARR}</a>
            <a class="sso" href="#sign-in" data-cursor="Sign up">${MAIL}Sign up with email${ARR}</a>
          </div>
          <p class="hero__fine">• No credit card required</p>
        </div>
        <div class="hero__stage" aria-hidden="true">
          <div class="orbit"></div><div class="orbit orbit--2"></div><div class="orbit orbit--3"></div>
          <svg class="hero__finn" viewBox="0 0 200 220"><use href="#finn"/></svg>
          <div class="hero__bubble" id="hero-bubble"><span class="mono">Finn · your money uncle</span><span id="hero-say">Learn first. Invest later. I'll walk with you.</span></div>
          <div class="float-card fc-1"><span class="ic" style="background:var(--cream-100)">₹</span><span>₹10,000<small>virtual capital</small></span></div>
          <div class="float-card fc-2"><span class="ic" style="background:var(--lav-100)">72</span><span>72 ÷ 12 = 6 yrs<small>Rule of 72</small></span></div>
          <div class="float-card fc-3"><span class="ic" style="background:var(--pink-100)">★</span><span>5 skill badges<small>earned, not bought</small></span></div>
        </div>
      </div>
    </section>
    <div class="marquee" aria-hidden="true"><div class="marquee__t">${[0, 1].map(() => '<span>Learn before you invest</span><span>₹10,000 virtual sandbox</span><span>Zero stock tips</span><span>Misconception detection</span><span>Finn, your Socratic coach</span><span>7 topics · 12 lessons</span>').join('')}</div></div>

    <section class="sec" data-tone="white">
      <div class="wrap">
        <div class="sec-head sec-head--c" data-r><span class="eyebrow">Two roads to your first investment</span><h2 class="h-l">Guesswork, <span class="serif">or</span> a roadmap.</h2></div>
        <div class="fork">
          <div class="fork__col fork__col--old" data-r="l">
            <span class="tag tag--pink">Traditional way</span>
            <h3>High risk &amp; confusion</h3><p class="muted">Unsure where to start, confused by jargon, and forced to risk real money.</p>
            ${D.FORK.map(r => `<div class="fork__row"><span class="ic">✕</span><span><b>${esc(r[0])}:</b><span>${esc(r[1])}</span></span></div>`).join('')}
            <div class="fork__out"><span>Outcome: Costly mistakes &amp; doubt</span><span class="tag tag--pink">High risk</span></div>
          </div>
          <div class="fork__col fork__col--new" data-r data-d="120" data-tilt>
            <div class="row between"><span class="tag tag--sky">TO DIRECT way</span><span class="tag tag--cream"><i></i>Recommended</span></div>
            <h3>A simple youth roadmap</h3><p style="color:#3E4863">A simple youth roadmap to learn first and practice with zero risk.</p>
            ${D.FORK.map(r => `<div class="fork__row" style="border-color:rgba(22,32,58,.1);color:#16203A"><span class="ic">✓</span><span><b>${esc(r[2])}:</b><span style="color:#3E4863">${esc(r[3])}</span></span></div>`).join('')}
            <div class="fork__out"><a class="btn" href="#onboarding" data-cursor="Start">Start learning free ${ARR}</a></div>
          </div>
        </div>
      </div>
    </section>

    <section class="sec" data-tone="cream" id="progression">
      <div class="wrap">
        <div class="sec-head" data-r><span class="eyebrow">Learning progression</span><h2 class="h-l">Built for people whose future runs on <span class="serif">financial clarity.</span></h2>
        <p class="lede">Understanding moves you forward, but market noise and speculative tips can wipe you out. TO DIRECT handles the foundations before, during, and after practice, so you make smart decisions with confidence.</p><div><a class="btn btn--sky" href="#onboarding">Start for free ${ARR}</a></div></div>
        <div class="journey">
          <div class="journey__nav" role="tablist" aria-label="Learning progression">${D.JOURNEY.map((j, i) => `<button class="jstep" role="tab" id="js-${i}" aria-controls="jpanel" aria-selected="${i === 0}" data-i="${i}"><span class="n">${pad(i + 1)}</span><span><b>${j.t}</b><span>${esc(j.h.split(' ').slice(0, 6).join(' '))}…</span></span></button>`).join('')}</div>
          <div class="jpanel" id="jpanel" role="tabpanel" aria-labelledby="js-0" aria-live="polite"></div>
        </div>
      </div>
    </section>

    <section class="sec" data-tone="white">
      <div class="wrap">
        <div class="sec-head" data-r><span class="eyebrow">Pedagogical architecture</span><h2 class="h-l">A complete learning system. <span class="serif">Built to reward true understanding.</span></h2><p class="lede">Everything you need to build financial literacy and develop disciplined, long-term decision making.</p></div>
        <div class="fboard">
          <div class="ftabs" role="tablist" aria-label="Platform features">${D.FEATURES.map((f, i) => `<button class="ftab" role="tab" aria-selected="${i === 2}" aria-controls="fprev" data-i="${i}"><b>${esc(f.t)}</b><span>${esc(f.s)}</span><p>${esc(f.d)}</p><i class="prog"></i></button>`).join('')}</div>
          <div class="fpreview" id="fprev" role="tabpanel" aria-live="polite"></div>
        </div>
      </div>
    </section>

    <section class="sec" data-tone="lav" id="meet-finn">
      <div class="wrap finnspot">
        <div data-r="l">
          <span class="eyebrow">Socratic AI coach</span>
          <h2 class="h-l">Meet Finn. <span class="serif">The coach that teaches reasoning, not stock tips.</span></h2>
          <p class="lede mt">Unlike generic AI chat windows that generate speculative claims, Finn is strictly grounded in proven financial foundations. Finn helps you understand compounding, evaluates your risk profile, and debiases retail FOMO.</p>
          <div class="card mt" id="cap-card" style="background:var(--paper)"></div>
          <div class="row mt"><a class="btn" href="#app-coach">Start learning with Finn ${ARR}</a><a class="link" href="#about" data-scroll-to="guardrails">How guardrails work</a></div>
        </div>
        <div class="chatbox" data-r data-d="100">
          <div class="chatbox__h"><svg viewBox="0 0 200 220" aria-hidden="true"><use href="#finn"/></svg><div><b>Finn</b><span class="mono">Socratic coach · Grounded in SEBI-aligned syllabus</span></div><div class="capnav" style="margin-left:auto"><button type="button" id="cap-prev" aria-label="Previous capability">←</button><button type="button" id="cap-next" aria-label="Next capability">→</button></div></div>
          <div class="chatbox__b" id="cap-chat" aria-live="polite"></div>
          <div class="chatbox__f"><span>Zero unsolicited stock picks • Pure reasoning</span><button type="button" class="link" data-finn style="border:0;background:none">Open Finn drawer →</button></div>
        </div>
      </div>
    </section>

    <section class="sec" data-tone="sky">
      <div class="wrap">
        <div class="sec-head" data-r><span class="eyebrow">Syllabus structure</span><h2 class="h-l">The 7 Core Topics. <span class="serif">Zero jargon. 100% clarity.</span></h2><p class="lede">Sequenced to guide you from absolute beginner to informed investor. Each module includes bite-sized lessons, interactive calculators, and concept check scenarios.</p><div><a class="link" href="#curriculum">View full detailed syllabus →</a></div></div>
        <div class="trail">${D.TOPICS.map((t, i) => `<a class="card card--hover tcard" href="#topic-${t.id}" data-tone="${TONES[i % 5]}" data-r data-d="${i * 60}" data-tilt><span class="tcard__n">Topic<b>${pad(t.order)}</b></span><h3>${esc(t.title)}</h3><p class="muted">${esc(t.tagline)}</p><span class="row">${t.duration} • ${t.lessons.length} lesson${t.lessons.length > 1 ? 's' : ''}<span class="go">Start →</span></span></a>`).join('')}
          <a class="card card--hover tcard" href="#practice" style="background:linear-gradient(140deg,var(--orange-200),var(--pink-200) 60%,var(--lav-200));color:#24304A;border:0" data-r data-d="420"><span class="tcard__n" style="color:inherit;opacity:.7">Capstone simulation<b style="color:#9A4600">₹10K</b></span><h3>₹10,000 Portfolio Sandbox</h3><p style="opacity:.8">Test your understanding across all 7 topics by managing a simulated diversified portfolio with live concentration risk feedback.</p><span class="row" style="color:inherit">Explore sandbox features <span class="go" style="color:inherit">→</span></span></a>
        </div>
      </div>
    </section>

    <section class="sec" data-tone="pink">
      <div class="wrap">
        <div class="sec-head" data-r><span class="eyebrow">Learner reflections</span><h2 class="h-l">Loved by beginners. <span class="serif">Trusted by thoughtful learners.</span></h2><p class="lede">Hear from students and early career professionals who built financial confidence without losing savings to market speculation.</p></div>
        <div class="quotes">${D.TESTIMONIALS.map((t, i) => `<figure class="card quote" data-r data-d="${i * 100}" style="margin:0"><blockquote>${esc(t.q)}</blockquote><figcaption class="who"><span class="av">${t.n[0]}</span><span><b>${esc(t.n)}</b><small>${esc(t.r)} • ${esc(t.o)}</small></span></figcaption></figure>`).join('')}</div>
      </div>
    </section>

    <section class="sec" data-tone="cream">
      <div class="wrap">
        <div class="sec-head" data-r><span class="eyebrow">Tailored for every stage</span><h2 class="h-l">Built for people who want <span class="serif">financial independence, not speculation.</span></h2><p class="lede">Whether you have ₹500 in pocket money or your first full-time paycheck, TO DIRECT meets you where you are.</p></div>
        <div class="personas">${D.PERSONAS.map((p, i) => `<div class="card card--hover persona" data-tone="${TONES[i]}" data-r data-d="${i * 80}"><span class="tag">${esc(p.tag)}</span><h3>${esc(p.title)}</h3><p class="lede">${esc(p.head)}</p><ul class="ticks">${p.pts.map(x => `<li>${esc(x)}</li>`).join('')}</ul><a class="btn btn--soft btn--sm" href="#onboarding" style="margin-top:auto;justify-self:start">Get started ${ARR}</a></div>`).join('')}</div>
      </div>
    </section>

    <section class="sec" data-tone="white">
      <div class="wrap"><div class="cta" data-r="s">
        <span class="cta__blob" style="width:300px;height:300px;left:-80px;top:-80px;background:var(--sky-300)"></span><span class="cta__blob" style="width:260px;height:260px;right:-60px;bottom:-90px;background:var(--pink-300);animation-delay:-3s"></span>
        <span class="eyebrow" style="color:#9A4600">Zero cost, purely educational</span>
        <h2 class="h-l">Build financial confidence <span class="serif">before you invest a single rupee.</span></h2>
        <p class="lede">Join thousands of students and young professionals who learn the mechanics of wealth, asset allocation, and market psychology risk-free.</p>
        <div class="row" style="justify-content:center"><a class="btn btn--lg" href="#onboarding" data-cursor="Start">Get started for free ${ARR}</a><a class="btn btn--ghost btn--lg" href="#curriculum">Explore 7-topic syllabus</a></div>
        <div class="row" style="justify-content:center;font-size:.9rem;font-weight:600"><span>✓ No credit card required</span><span>✓ ₹10,000 virtual balance included</span><span>✓ Zero speculative stock tips</span></div>
      </div></div>
    </section>
    ${TD.footer()}`,
    mount: root => {
      const hero = $('.hero', root); requestAnimationFrame(() => hero.classList.add('on'));
      // Finn speaks in the hero
      const lines = ['Learn first. Invest later. I\'ll walk with you.', 'A ₹40 share is not "cheap". Let me show you why.', 'At 12%, money doubles every 6 years. Rule of 72!', 'Emergency fund first, beta. Then markets.'];
      let li = 0; const bub = $('#hero-bubble'), say = $('#hero-say');
      setTimeout(() => bub.classList.add('on'), 900);
      const iv = setInterval(() => { if (document.hidden) return; bub.classList.remove('on'); setTimeout(() => { li = (li + 1) % lines.length; say.textContent = lines[li]; bub.classList.add('on'); document.body.classList.add('talking'); setTimeout(() => document.body.classList.remove('talking'), 1000); }, 400); }, 4200);
      TD.cleanups.push(() => clearInterval(iv));
      // hero parallax on pointer
      if (TD.fine && !TD.reduced) { const st = $('.hero__stage', root); const task = () => { if (!TD.P.has) return; const x = TD.P.x / innerWidth - .5, y = TD.P.y / innerHeight - .5; st.style.transform = `translate(${x * -18}px,${y * -14}px)`; }; TD.subs.add(task); TD.cleanups.push(() => TD.subs.delete(task)); }

      // journey stepper (auto-advance until the user picks)
      const panel = $('#jpanel', root); let ji = 0, auto = true;
      const showJ = i => {
        ji = i; const j = D.JOURNEY[i];
        $$('.jstep', root).forEach((b, k) => b.setAttribute('aria-selected', k === i));
        panel.setAttribute('aria-labelledby', 'js-' + i);
        panel.innerHTML = `<span class="jpanel__big" aria-hidden="true">${pad(i + 1)}</span><span class="tag tag--cream"><i></i>${esc(j.ready)}</span><h3>${esc(j.h)}</h3><p class="muted">${esc(j.d)}</p><ul class="ticks mt">${j.pts.map(p => `<li>${esc(p)}</li>`).join('')}</ul><div class="row mt"><a class="btn btn--sm" href="${j.go}">Explore step ${ARR}</a><span class="mono muted">Step ${i + 1} of 4</span></div>`;
        panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
      };
      $('.journey__nav', root).addEventListener('click', e => { const b = e.target.closest('.jstep'); if (!b) return; auto = false; showJ(+b.dataset.i); });
      $('.journey__nav', root).addEventListener('keydown', e => { if (!/Arrow(Up|Down|Left|Right)/.test(e.key)) return; e.preventDefault(); auto = false; const n = (ji + (/Down|Right/.test(e.key) ? 1 : 3)) % 4; showJ(n); $('#js-' + n).focus(); });
      showJ(0);
      const jt = setInterval(() => { if (auto && !document.hidden && !TD.reduced) showJ((ji + 1) % 4); }, 5200); TD.cleanups.push(() => clearInterval(jt));

      // feature board with live previews
      const prev = $('#fprev', root); let fi = 2, fauto = true;
      const previews = [
        () => `<div class="card" style="box-shadow:var(--sh-3)"><div class="row between"><b>Your 7-topic path</b><span class="tag tag--sky">${TD.coursePct()}% done</span></div><div class="mini-list mt">${D.TOPICS.slice(0, 5).map((t, i) => `<a class="mini" href="#topic-${t.id}" data-tone="${TONES[i % 5]}"><span class="n">${pad(t.order)}</span><span><b>${esc(t.title)}</b><small>${t.duration} • ${t.level}</small></span><span class="mono">${TD.topicDone(t)}/${t.lessons.length}</span></a>`).join('')}</div><a class="link mt" style="display:inline-block" href="#curriculum">Explore curriculum →</a></div>`,
        () => { const q = D.TOPICS[1].questions[0]; return `<div class="card" style="box-shadow:var(--sh-3)"><span class="tag tag--lav">Concept check · misconception detection active</span><p class="mt" style="font-weight:700">${esc(q.scenario)}</p><div class="opts" id="fp-opts">${q.options.map(o => `<button type="button" class="opt" data-ok="${o.ok}" data-m="${esc(o.misconception || '')}" data-x="${esc(o.explanation)}"><span class="k">${o.id}</span>${esc(o.text)}</button>`).join('')}</div><div id="fp-fb"></div></div>`; },
        () => `<div class="card" style="box-shadow:var(--sh-3)"><div class="row between"><div><b>Virtual Portfolio Sandbox</b><p class="mono muted">Live ₹10,000 Allocation Preview</p></div><span class="tag tag--cream" id="ap-tag"><i></i>Balanced</span></div>
          <div class="row mt" style="gap:22px;align-items:center;flex-wrap:nowrap"><svg class="donut" viewBox="0 0 42 42" aria-hidden="true" id="ap-donut"></svg><div class="alloc" style="flex:1" id="ap-rows"></div></div>
          <div class="note mt" id="ap-note"></div>
          <div class="row between mt"><span>Virtual capital: <b>₹10,000</b></span><a class="btn btn--sm" href="#app-practice">Launch full sandbox ${ARR}</a></div></div>`,
        () => `<div class="chatbox"><div class="chatbox__h"><svg viewBox="0 0 200 220" aria-hidden="true"><use href="#finn"/></svg><div><b>Finn</b><span class="mono">24/7 personal guide</span></div></div><div class="chatbox__b"><div class="bub bub--u">What is real return vs nominal return?</div><div class="bub bub--f"><span class="mono">Finn coach</span>${esc(TD.finn.reply('real return'))}</div></div><div class="chatbox__f"><span>Trained strictly on verified finance syllabus</span><button type="button" class="link" style="border:0;background:none" data-finn>Ask Finn →</button></div></div>`
      ];
      const alloc = { nifty50: 50, sgb: 30, liquid_fd: 20 };
      const drawAlloc = () => {
        const rows = $('#ap-rows', prev); if (!rows) return;
        const names = { nifty50: ['Nifty 50 Index Fund', 'var(--sky-400)'], sgb: ['Sovereign Gold Bonds', 'var(--lav-300)'], liquid_fd: ['Liquid Fixed Deposit', 'var(--cream-300)'] };
        rows.innerHTML = Object.keys(alloc).map(k => `<div class="alloc__row"><label for="ap-${k}" style="font-weight:700;font-size:.9rem">${names[k][0]}</label><b>${inr(alloc[k] * 100)} (${alloc[k]}%)</b><input class="range" id="ap-${k}" type="range" min="0" max="100" step="5" value="${alloc[k]}" data-k="${k}"></div>`).join('');
        let off = 25; $('#ap-donut', prev).innerHTML = '<circle cx="21" cy="21" r="15.9" stroke="var(--line)"/>' + Object.keys(alloc).map(k => { const s = `<circle cx="21" cy="21" r="15.9" stroke="${names[k][1]}" stroke-dasharray="${alloc[k]} ${100 - alloc[k]}" stroke-dashoffset="${off}"/>`; off -= alloc[k]; return s; }).join('');
        const eq = alloc.nifty50, maxW = Math.max(...Object.values(alloc));
        const ok = maxW <= 60, note = $('#ap-note', prev), tag = $('#ap-tag', prev);
        note.className = 'note mt ' + (ok ? 'note--good' : 'note--warn');
        note.innerHTML = ok ? `<b>Prudent diversification metric</b><br>Equity: ${eq}% | Defensive: ${100 - eq}%. Complies with risk guardrails.` : `<b>Concentration risk alert</b><br>${maxW}% sits in a single instrument. Above 60%, one bad year in that asset can sink the whole portfolio (unsystematic risk).`;
        tag.innerHTML = '<i></i>' + (ok ? 'Balanced' : 'Concentrated'); tag.className = 'tag ' + (ok ? 'tag--cream' : 'tag--amber');
      };
      const showF = i => {
        fi = i; $$('.ftab', root).forEach((b, k) => b.setAttribute('aria-selected', k === i));
        prev.innerHTML = previews[i](); prev.firstElementChild.style.animation = TD.reduced ? '' : 'viewIn .55s var(--out)';
        if (i === 2) {
          drawAlloc();
          prev.oninput = e => { const r = e.target.closest('input[data-k]'); if (!r) return; fauto = false; const k = r.dataset.k, v = +r.value, others = Object.keys(alloc).filter(x => x !== k); const rest = 100 - v, sum = others.reduce((a, x) => a + alloc[x], 0) || 1; alloc[k] = v; let acc = 0; others.forEach((x, n) => { alloc[x] = n === others.length - 1 ? rest - acc : Math.round(alloc[x] / sum * rest / 5) * 5; acc += alloc[x]; }); const keep = document.activeElement && document.activeElement.id; drawAlloc(); if (keep) { const el = document.getElementById(keep); el && el.focus(); } };
        } else prev.oninput = null;
        if (i === 1) prev.onclick = e => { const o = e.target.closest('.opt'); if (!o || o.disabled) return; fauto = false; $$('.opt', prev).forEach(x => { x.disabled = true; if (x.dataset.ok === 'true') x.classList.add('good'); }); const ok = o.dataset.ok === 'true'; if (!ok) o.classList.add('bad'); TD.chime(ok ? 'good' : 'bad'); $('#fp-fb', prev).innerHTML = `<div class="note ${ok ? 'note--good' : 'note--bad'} fb"><b>${ok ? 'Demonstrated understanding validated' : 'Cognitive bias detected: ' + esc(o.dataset.m)}</b><br>${esc(o.dataset.x)}</div>`; };
        else prev.onclick = null;
      };
      $('.ftabs', root).addEventListener('click', e => { const b = e.target.closest('.ftab'); if (!b) return; fauto = false; showF(+b.dataset.i); });
      showF(2);
      const ft = setInterval(() => { if (fauto && !document.hidden && !TD.reduced && !prev.contains(document.activeElement)) showF((fi + 1) % 4); }, 7000); TD.cleanups.push(() => clearInterval(ft));

      // Finn capability carousel (1 of 3)
      let ci = 0;
      const showC = i => {
        ci = (i + 3) % 3; const c = D.FINN_CAPS[ci];
        $('#cap-card', root).innerHTML = `<div class="row between"><span class="mono muted">Capability ${ci + 1} of 3</span><span class="dots">${[0, 1, 2].map(k => `<i class="${k === ci ? 'on' : ''}"></i>`).join('')}</span></div><h3 class="mt-s">${esc(c.t)}</h3><p style="font-weight:600">${esc(c.s)}</p><p class="muted mt-s">${esc(c.d)}</p>`;
        const chat = $('#cap-chat', root); chat.innerHTML = `<div class="bub bub--u">${esc(c.u)}</div>`;
        const t = document.createElement('div'); t.className = 'bub bub--f typing'; t.innerHTML = '<i></i><i></i><i></i>'; chat.appendChild(t);
        clearTimeout(showC.t); showC.t = setTimeout(() => { t.className = 'bub bub--f'; t.innerHTML = `<span class="mono">Socratic counter-probe</span>${esc(c.f)}`; }, TD.reduced ? 0 : 900);
      };
      $('#cap-prev', root).onclick = () => showC(ci - 1); $('#cap-next', root).onclick = () => showC(ci + 1);
      showC(0); const ct = setInterval(() => { if (!document.hidden && !TD.reduced) showC(ci + 1); }, 8000); TD.cleanups.push(() => { clearInterval(ct); clearTimeout(showC.t); });
    }
  });

  /* =========================================================== HOW IT WORKS */
  TD.route('how-it-works', {
    title: 'How It Works',
    render: () => `
    <section class="sec phero" data-tone="sky"><div class="wrap"><span class="eyebrow">The proven pedagogy</span><h1 class="h-l">How TO DIRECT turns curiosity into <span class="serif">financial mastery.</span></h1><p class="lede mt">A sequenced 6-stage continuum connecting diagnostics, foundational learning, misconception checking, AI guidance, and simulated practice.</p></div></section>
    <section class="sec" data-tone="white"><div class="wrap"><div class="stages" id="stages">${D.STAGES.map((s, i) => `<div class="stage" data-r data-d="${i * 40}"><span class="stage__n">${pad(i + 1)}</span><div class="card card--hover"><span class="mono muted">Stage ${pad(i + 1)}</span><h3 class="mt-s">${esc(s.t)}</h3><p class="muted">${esc(s.d)}</p><p class="note mt-s" data-tone="${TONES[i % 5]}">${esc(s.n)}</p></div><a class="btn btn--soft btn--sm" href="${s.go}">Try it ${ARR}</a></div>`).join('')}</div></div></section>
    <section class="sec" data-tone="lav"><div class="wrap"><div class="sec-head" data-r><span class="eyebrow">Not another trading app</span><h2 class="h-m">Why We Are Different From Brokerage &amp; Trading Apps</h2></div>
      <div class="tablewrap" data-r><table class="cmp"><thead><tr><th scope="col">Dimension</th><th scope="col">TO DIRECT</th><th scope="col">Brokerage &amp; trading apps</th></tr></thead><tbody>${D.COMPARE.map(r => `<tr><th scope="row" style="text-transform:none;font-family:var(--f-d);font-size:.95rem;color:var(--ink);font-weight:700;letter-spacing:0">${esc(r[0])}</th><td>${esc(r[1])}</td><td class="muted">${esc(r[2])}</td></tr>`).join('')}</tbody></table></div></div></section>
    <section class="sec" data-tone="white"><div class="wrap"><div class="cta" data-r="s"><h2 class="h-m">Ready to experience the learning journey firsthand?</h2><p class="lede">Complete the 5-minute baseline diagnostic and start building real financial confidence today.</p><a class="btn btn--lg" href="#baseline">Start free assessment ${ARR}</a></div></div></section>
    ${TD.footer()}`,
    mount: root => {
      const st = $('#stages', root), items = $$('.stage', root);
      const task = () => { const r = st.getBoundingClientRect(), vh = innerHeight; const p = TD.clamp((vh * .6 - r.top) / r.height, 0, 1); st.style.setProperty('--prog', p); items.forEach(it => { const b = it.getBoundingClientRect(); it.classList.toggle('lit', b.top < vh * .62); }); if (p > .92) TD.quest('tour'); };
      TD.subs.add(task); TD.cleanups.push(() => TD.subs.delete(task));
    }
  });

  /* ============================================================= CURRICULUM */
  TD.route('curriculum', {
    title: 'Curriculum',
    render: () => `
    <section class="sec phero" data-tone="cream"><div class="wrap"><span class="eyebrow">Comprehensive curriculum</span><h1 class="h-l">The 7 Core Topics of <span class="serif">Unshakable Financial Literacy</span></h1><p class="lede mt">Strictly aligned with established personal finance principles and SEBI non-advisory standards. Master each module at your own pace before taking on the ₹10,000 capstone simulation.</p>
      <div class="chips mt" role="navigation" aria-label="Jump to topic">${D.TOPICS.map(t => `<a class="chip" href="#curriculum" data-scroll-to="t-${t.id}" style="text-decoration:none">${pad(t.order)} ${esc(t.title)}</a>`).join('')}</div></div></section>
    <section class="sec" data-tone="white"><div class="wrap">${D.TOPICS.map((t, i) => `
      <article class="topic card" id="t-${t.id}" data-tone="${TONES[i % 5]}" data-r>
        <div><div class="row"><span class="mono muted">Topic ${pad(t.order)}</span><span class="tag">${esc(t.level)}</span></div><h2>${esc(t.title)}</h2><p style="font-weight:600">${esc(t.tagline)}</p><p class="muted mt-s">${esc(t.overview)}</p>
          <div class="row mt" style="gap:26px"><div class="stat"><b>${t.mins}</b><span>mins total</span></div><div class="stat"><b>${t.lessons.length}</b><span>core lessons</span></div></div>
          <a class="btn mt" href="#topic-${t.id}">Start Topic ${pad(t.order)} ${ARR}</a>
          <h3 class="h-s mt-l" style="font-size:1.05rem">Demonstrated Learning Outcomes</h3><ul class="ticks mt-s">${t.outcomes.map(o => `<li>${esc(o)}</li>`).join('')}</ul></div>
        <div><h3 class="h-s" style="font-size:1.05rem;margin-bottom:12px">Lesson Modules (${t.lessons.length})</h3><ol class="lessonlist">${t.lessons.map(l => `<li><span><a href="#lesson-${l.id}" style="font-weight:700;text-decoration:none">${esc(l.title)}</a><small>${esc(l.summary)}</small></span><span class="mono muted">${l.duration}</span></li>`).join('')}</ol></div>
      </article>`).join('')}</div></section>
    <section class="sec" data-tone="pink"><div class="wrap"><div class="cta" data-r="s"><span class="eyebrow" style="color:#A02F58">Capstone</span><h2 class="h-m">Put the 7 topics into practice with ₹10,000</h2><p class="lede">Manage a simulated diversified portfolio with live concentration risk feedback and required trade rationales.</p><a class="btn btn--lg" href="#practice">Explore the sandbox ${ARR}</a></div></div></section>
    ${TD.footer()}`
  });

  /* ======================================================= PRACTICE (public) */
  TD.route('practice', {
    title: '₹10K Sandbox',
    render: () => `
    <section class="sec phero" data-tone="sky"><div class="wrap"><span class="eyebrow">Zero financial risk sandbox</span><h1 class="h-l">The ₹10,000 Virtual <span class="serif">Investment Sandbox</span></h1><p class="lede mt">Experience real-world asset allocation and market fluctuations with ₹10,000 in virtual capital. Build a disciplined investor mindset before opening a real Demat account.</p><a class="btn btn--lg mt" href="#app-practice">Launch my sandbox ${ARR}</a></div></section>
    <section class="sec sec--tight" data-tone="white"><div class="wrap grid g3">${[['Concentration risk guardrails', 'If you allocate more than 60% of your capital to a single high-volatility instrument, the sandbox triggers an educational risk alert explaining unsystematic risk.', 'shield'], ['Required trade rationale', 'Every buy or sell order asks for a 1-sentence reasoning reflection. This simple step eliminates impulse gambling and trains you to think like an owner.', 'coach'], ['Zero leveraged day-trading', 'We prohibit 10x intraday margins, options, and penny stocks. The sandbox is exclusively populated with index ETFs, sovereign bonds, and cash buffers.', 'admin']].map((g, i) => `<div class="card card--hover" data-tone="${TONES[i]}" data-r data-d="${i * 90}"><div class="badge__ic" style="width:52px;height:52px;border-radius:16px">${TD.svg(g[2])}</div><h3 class="mt">${g[0]}</h3><p class="muted">${g[1]}</p></div>`).join('')}</div></section>
    <section class="sec" data-tone="cream"><div class="wrap"><div class="sec-head" data-r><span class="eyebrow">Live simulated prices</span><h2 class="h-m">Available Sandbox Instruments</h2><p class="lede">Realistic asset proxies representing core asset allocation categories</p></div>
      <div class="chips" role="group" aria-label="Filter instruments" id="ins-f">${['all', 'equity', 'debt', 'gold', 'liquid'].map((c, i) => `<button type="button" class="chip" aria-pressed="${i === 0}" data-c="${c}">${c}</button>`).join('')}</div>
      <div class="grid g3 mt" id="ins-grid"></div></div></section>
    <section class="sec sec--tight" data-tone="white"><div class="wrap"><div class="note note--warn" data-r><b>Educational Simulation Disclosure</b><br>The ₹10,000 sandbox uses virtual educational currency. No real money is deposited, exchanged, or withdrawn. Price changes and returns are simulated for instructional purposes and do not represent past, present, or future returns of any real-world security.</div></div></section>
    ${TD.footer()}`,
    mount: root => {
      let cat = 'all';
      const draw = () => { $('#ins-grid', root).innerHTML = D.INSTRUMENTS.filter(i => cat === 'all' || i.category === cat).map(i => insCard(i)).join(''); };
      $('#ins-f', root).onclick = e => { const b = e.target.closest('.chip'); if (!b) return; cat = b.dataset.c; $$('#ins-f .chip', root).forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); };
      $('#ins-grid', root).onclick = e => { const b = e.target.closest('[data-trade]'); if (b) TD.app.trade(b.dataset.trade); };
      draw(); TD.cleanups.push(TD.on('tick', () => liveIns(root)));
    }
  });
  function insCard(i) {
    const c = TD.chg(i.id), up = c >= 0, x = TD.px[i.id];
    return `<div class="card card--hover ins" data-ins="${i.id}"><div class="ins__top"><div><b>${esc(i.name)}</b><div class="row" style="gap:6px;margin-top:4px"><span class="mono muted">${i.ticker}</span><span class="tag tag--${{ equity: 'sky', debt: 'lav', gold: 'orange', liquid: 'cream' }[i.category]}">${i.category}</span></div></div><span class="tag ${i.risk.indexOf('Low') > -1 ? 'tag--cream' : i.risk === 'High' ? 'tag--pink' : 'tag--sky'}">${i.risk} risk</span></div>
      <p class="muted" style="font-size:.9rem">${esc(i.description)}</p>
      <div class="sparkbox">${TD.spark(x.hist, 300, 46, up)}</div>
      <div class="row between"><span class="ins__px">${inr(x.p, 2)}</span><span class="${up ? 'up' : 'down'} chg" style="font-weight:800">${up ? '+' : ''}${c.toFixed(2)}%</span></div>
      <div class="row between"><span class="mono muted">Expense ratio ${i.er}</span><button type="button" class="btn btn--sm" data-trade="${i.id}">Practice trade →</button></div></div>`;
  }
  function liveIns(root) {
    $$('[data-ins]', root).forEach(card => {
      const id = card.dataset.ins, x = TD.px[id], c = TD.chg(id), up = c >= 0;
      $('.ins__px', card).textContent = inr(x.p, 2);
      const ch = $('.chg', card); ch.textContent = (up ? '+' : '') + c.toFixed(2) + '%'; ch.className = (up ? 'up' : 'down') + ' chg';
      $('.sparkbox', card).innerHTML = TD.spark(x.hist, 300, 46, up);
      if (!TD.reduced) { card.classList.remove('flash-up', 'flash-down'); void card.offsetWidth; card.classList.add(x.p >= x.prev ? 'flash-up' : 'flash-down'); }
    });
  }
  TD.insCard = insCard; TD.liveIns = liveIns;

  /* ================================================================== ABOUT */
  TD.route('about', {
    title: 'Pedagogical Charter',
    render: () => `
    <section class="sec phero" data-tone="lav"><div class="wrap"><span class="eyebrow">Our mission &amp; ethics</span><h1 class="h-l">The TO DIRECT <span class="serif">Pedagogical Charter</span></h1><p class="lede mt">We exist to end financial anxiety and speculative gambling among young learners by championing evidence-based understanding before capital commitment.</p></div></section>
    <section class="sec" data-tone="white"><div class="wrap legal">
      ${[['The "Learn Before You Invest" Philosophy', 'The modern financial ecosystem is designed to encourage rapid, high-frequency transactions. Brokerage platforms profit from turnover, not learner comprehension. At TO DIRECT, we reject this incentive structure. Every module, assessment, and simulation feature is structured to ensure learners grasp fundamental concepts like real purchasing power, correlation, and compounding before ever placing real funds at risk.'],
         ['Anti-Speculation & Zero Brokerage Pledge', 'We pledge to never sell retail trading signals, tips, stock picks, or affiliate links to third-party brokerage platforms. We do not receive commissions from fund houses or brokerages. Our metric of success is your demonstrated mastery score, not your trading frequency.']].map((s, i) => `<section class="card" data-r><span class="mono muted">${i + 1}</span><h2 class="mt-s">${esc(s[0])}</h2><p class="muted">${esc(s[1])}</p></section>`).join('')}
      <section class="card" id="guardrails" data-r data-tone="pink" style="background:var(--tone)"><span class="mono muted">3</span><h2 class="mt-s">AI Coach Finn: Strict Educational Guardrails</h2><p class="muted">Our AI coach Finn is built with deterministic system guardrails. Finn is strictly forbidden from:</p>
        <ul class="ticks crosses mt" style="list-style:none;padding:0"><li>Recommending specific individual stocks or cryptocurrency tokens.</li><li>Predicting market tops, bottoms, or short-term price targets.</li><li>Encouraging leveraged options or day-trading derivatives.</li></ul>
        <div class="row mt"><button type="button" class="btn btn--sm" data-finn="Which cryptocurrency or penny stock will 10x next week?">Test the guardrail live ${ARR}</button></div></section>
      <section class="card" data-r><span class="mono muted">4</span><h2 class="mt-s">Regulatory Alignment &amp; SEBI Compliance Stance</h2><p class="muted">TO DIRECT is an educational simulation platform operating in full compliance with Securities and Exchange Board of India (SEBI) guidelines. We are not a Registered Investment Advisor (RIA), Research Analyst (RA), or broker. All curriculum material is purely educational, intended solely to build general financial capability and informed critical thinking.</p></section>
      <section class="card card--tone" id="contact" data-tone="sky" data-r><h2>Have questions or pedagogical feedback?</h2><p class="muted mt-s">Our educational review board welcomes suggestions from academic faculty, financial educators, and students.</p>
        <div class="row mt"><button type="button" class="btn" id="copy-grv">Contact Academic Grievance Officer →</button><span class="mono" id="grv">${esc(D.CONTACT.grievance)}</span></div></section>
    </div></section>
    ${TD.footer()}`,
    mount: root => { $('#copy-grv', root).onclick = () => copy(D.CONTACT.grievance, 'Grievance email copied'); }
  });
  function copy(text, msg) {
    const ok = () => TD.toast(msg, text, '⧉');
    try { navigator.clipboard.writeText(text).then(ok, () => fallback()); } catch (e) { fallback(); }
    function fallback() { const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch (e) { TD.toast('Copy blocked', 'Select the text manually', '!'); } t.remove(); }
  }
  TD.copy = copy;

  /* ================================================================ PRIVACY */
  TD.route('privacy', {
    title: 'Privacy Policy',
    render: () => `
    <section class="sec phero" data-tone="cream"><div class="wrap"><span class="eyebrow">Digital Personal Data Protection (DPDP) Act</span><h1 class="h-l">Privacy Policy &amp; <span class="serif">Data Governance</span></h1><p class="lede mt">We collect the absolute minimum data required to facilitate your learning journey. We do not sell your personal data or browsing habits.</p></div></section>
    <section class="sec" data-tone="white"><div class="wrap legal">
      <section class="card" data-r><h2>1. Information We Collect</h2><p class="muted">When you use TO DIRECT, we collect:</p><ul><li>Profile data (name, email address, declared experience level).</li><li>Learning telemetry (lesson completion timestamps, quiz responses, misconception tags).</li><li>Virtual sandbox transaction records (simulated asset allocations, order logs).</li></ul></section>
      <section class="card" data-r><h2>2. How We Use Your Data</h2><p class="muted">Your data is exclusively utilized to:</p><ul><li>Calculate your understanding score and surface personalized curriculum recommendations.</li><li>Contextualize Finn AI’s Socratic feedback without sending personal identifiers to external advertising networks.</li><li>Maintain your simulated ₹10,000 portfolio sandbox balance and transaction history.</li></ul></section>
      <section class="card" data-r><h2>3. Non-Sale &amp; Anti-Brokering Commitment</h2><p class="muted">We will never sell, rent, or lease learner contact details to banks, credit card issuers, stockbrokers, or lead-generation aggregators.</p></section>
      <section class="card" data-r><h2>4. Your Right to Erasure &amp; Data Portability</h2><p class="muted">Under the Digital Personal Data Protection Act (DPDP), you retain full rights to request an export of your progress records or complete deletion of your account and associated data.</p></section>
      <section class="card" id="erase" data-tone="pink" style="background:var(--tone)" data-r><h2>Request Account &amp; Data Deletion</h2><p class="mono muted mt-s">Self-service DPDP erasure request portal</p><p class="muted mt-s">Submitting this form initiates an automated cryptographic wipe of your learner profile, understanding badges, and ₹10,000 sandbox portfolio.</p>
        <form class="stack mt" id="erase-f" novalidate>
          <div class="field"><label for="er-mail">Account Email Address</label><input class="input" id="er-mail" type="email" autocomplete="email" required placeholder="you@example.com"></div>
          <div class="field"><label for="er-why">Primary Reason for Deletion</label><select class="input" id="er-why"><option>Completed the curriculum</option><option>Privacy preference</option><option>Switching accounts</option><option>Other</option></select></div>
          <p class="mono" style="color:var(--pink-ink);font-size:.66rem">Preview build: this erases the progress saved in this browser. No data leaves your device.</p>
          <button class="btn" type="submit">Submit Permanent Erasure Request →</button>
        </form></section>
    </div></section>
    ${TD.footer()}`,
    mount: root => {
      $('#erase-f', root).onsubmit = e => {
        e.preventDefault(); const m = $('#er-mail', root);
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.value)) { m.classList.remove('err'); void m.offsetWidth; m.classList.add('err'); m.setAttribute('aria-invalid', 'true'); m.focus(); TD.toast('Enter a valid email', 'Needed to locate the account', '!'); return; }
        TD.modal(`<h2 id="modal-title" class="h-s">Erase all progress?</h2><p class="muted mt-s">Your XP, badges, lessons, quiz history and sandbox portfolio stored in this browser will be wiped. This cannot be undone.</p><div class="row mt"><button class="btn" id="er-go" type="button">Yes, erase everything</button><button class="btn btn--ghost" type="button" data-close>Cancel</button></div>`, c => {
          $('#er-go', c).onclick = () => { TD.reset(); TD.applyTheme(); TD.hud(); TD.closeModal(); TD.toast('Erasure complete', 'Your local learner data has been wiped', '✓'); TD.go('#home'); };
        });
      };
    }
  });

  /* ================================================================== TERMS */
  TD.route('terms', {
    title: 'Terms of Education',
    render: () => `
    <section class="sec phero" data-tone="pink"><div class="wrap"><span class="eyebrow">Terms of Use</span><h1 class="h-l">Terms of Education &amp; <span class="serif">Simulation Agreement</span></h1><p class="lede mt">Please review the educational commitments and non-commercial simulation rules governing your TO DIRECT experience.</p></div></section>
    <section class="sec" data-tone="white"><div class="wrap legal">${[
      ['1. Educational Scope Only', 'TO DIRECT is strictly an interactive educational service. No content, lesson, quiz response, AI response from Finn, or simulated performance figure constitutes financial advice, investment advice, tax advice, or a recommendation to purchase or sell any security.'],
      ['2. Virtual Currency & Sandbox Rules', 'The ₹10,000 credit allocated in your portfolio sandbox has zero real-world cash equivalence. It cannot be withdrawn, transferred, converted to fiat currency, or pledged as collateral. It is a mathematical counter designed solely to teach diversification discipline.'],
      ['3. Non-Affiliation with Regulated Brokers', 'TO DIRECT does not execute real-money orders. Any similarities between sandbox instruments and real-world ETFs are for illustrative case studies only.'],
      ['4. User Conduct & Academic Integrity', 'Learners agree to engage in sincere concept mastery. Automated scraping, exploitation of assessment question answers, or malicious abuse of Finn AI is prohibited.']].map(s => `<section class="card" data-r><h2>${esc(s[0])}</h2><p class="muted">${esc(s[1])}</p></section>`).join('')}</div></section>
    ${TD.footer()}`
  });

  /* ================================================================ SIGN IN */
  TD.route('sign-in', {
    title: 'Sign in',
    render: () => `
    <section class="sec auth" data-tone="sky"><div class="card card--glass authcard" data-r="s">
      <a class="logo" href="#home" style="margin-bottom:18px"><svg class="logo__mark" aria-hidden="true"><use href="#logo-mark"/></svg><span class="logo__word"><span>to</span><em>direct</em></span></a>
      <h1 class="h-m">Welcome to TO DIRECT</h1><p class="muted mt-s">Learn before you invest. Sign in to continue your journey.</p>
      <p class="mono muted mt">Instant Demo Access</p>
      <button type="button" class="demo-enter mt-s" id="demo-go"><svg viewBox="0 0 200 220" width="44" height="48" aria-hidden="true"><use href="#finn"/></svg><span>Enter as Demo Learner (Govardhan) →<small>Pre-loaded progress, sandbox and quiz history</small></span></button>
      <div class="divider">or continue with</div>
      <div class="stack"><button type="button" class="sso" data-sso="Google">${G}Continue with Google${ARR}</button><button type="button" class="sso" data-sso="Microsoft">${MS}Continue with Microsoft${ARR}</button></div>
      <div class="divider">or use a magic link</div>
      <form class="stack" id="magic" novalidate><div class="field"><label for="mg-mail">Email address</label><input class="input" id="mg-mail" type="email" autocomplete="email" placeholder="you@college.edu" required></div><button class="btn btn--sky" type="submit">Send Free Magic Link →</button></form>
      <p class="mono muted mt" style="text-align:center">DPDP Act compliant • No passwords needed</p>
    </div></section>`,
    mount: root => {
      $('#demo-go', root).onclick = () => enterDemo();
      $$('[data-sso]', root).forEach(b => b.onclick = () => TD.modal(`<h2 id="modal-title" class="h-s">${b.dataset.sso} sign-in arrives in Phase 2</h2><p class="muted mt-s">Single sign-on needs the production auth backend, which isn't connected in this preview. Use demo access to explore the full learner workspace.</p><div class="row mt"><button type="button" class="btn" id="m-demo">Enter as Demo Learner →</button></div>`, c => { $('#m-demo', c).onclick = () => { TD.closeModal(); enterDemo(); }; }));
      $('#magic', root).onsubmit = e => { e.preventDefault(); const m = $('#mg-mail', root); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.value)) { m.classList.remove('err'); void m.offsetWidth; m.classList.add('err'); m.setAttribute('aria-invalid', 'true'); m.focus(); return; } m.removeAttribute('aria-invalid'); TD.modal(`<h2 id="modal-title" class="h-s">Magic links arrive in Phase 2</h2><p class="muted mt-s">No email was sent: the mail service isn't connected in this preview. Your address was not stored.</p><div class="row mt"><button type="button" class="btn" id="m-demo">Enter as Demo Learner →</button></div>`, c => { $('#m-demo', c).onclick = () => { TD.closeModal(); enterDemo(); }; }); };
    }
  });
  function enterDemo() {
    const s = TD.state; const firstTime = !s.signedIn; s.signedIn = true; s.onboarded = true; TD.save(); TD.hud(true);
    if (firstTime) TD.toast('Signed in as Govardhan', 'Demo learner workspace loaded', 'G');
    TD.go('#app');
  }
  TD.enterDemo = enterDemo;

  /* ============================================================= ONBOARDING */
  TD.route('onboarding', {
    title: 'Onboarding',
    render: () => `<section class="sec auth" data-tone="lav"><div class="card card--glass authcard" style="width:min(640px,100%)" id="ob" data-r="s"></div></section>`,
    mount: root => {
      const box = $('#ob', root), s = TD.state; let step = 1;
      const draw = () => {
        if (step === 1) box.innerHTML = `<div class="steps" aria-hidden="true"><i class="on"></i><i></i></div><span class="mono muted">Step 1 of 2</span><h1 class="h-m mt-s">Tell us about your background</h1><p class="muted mt-s">This helps Finn pitch every explanation at the right level.</p>
          <div class="pick mt" role="group" aria-label="Your background">${D.TRACKS.map((t, i) => `<button type="button" aria-pressed="${s.user.track === t.id}" data-t="${t.id}"><span class="ic">${['🎓', '💼', '🧭'][i]}</span><span><b>${esc(t.title)}</b><small>${esc(t.desc)}</small></span><span class="chk"></span></button>`).join('')}</div>
          <div class="row between mt"><a class="link" href="#home">← Back</a><button class="btn" type="button" id="ob-n">Continue ${ARR}</button></div>`;
        else box.innerHTML = `<div class="steps" aria-hidden="true"><i class="on"></i><i class="on"></i></div><span class="mono muted">Step 2 of 2</span><h1 class="h-m mt-s">What is your primary financial goal?</h1><p class="muted mt-s">We adapt Finn’s explanations and curriculum pacing to your context.</p>
          <div class="pick mt" role="group" aria-label="Your goal">${D.GOALS.map((g, i) => `<button type="button" aria-pressed="${s.user.goal === g}" data-g="${i}"><span class="ic">${['📈', '🛟', '🥧', '🛡️'][i]}</span><span><b>${esc(g)}</b></span><span class="chk"></span></button>`).join('')}</div>
          <div class="row between mt"><button class="link" style="border:0;background:none" type="button" id="ob-b">← Back</button><button class="btn" type="button" id="ob-n">Go to baseline diagnostic ${ARR}</button></div>`;
        const f = box.querySelector('h1'); f && f.setAttribute('tabindex', '-1');
      };
      box.onclick = e => {
        const t = e.target.closest('[data-t]'), g = e.target.closest('[data-g]');
        if (t) { s.user.track = t.dataset.t; $$('[data-t]', box).forEach(b => b.setAttribute('aria-pressed', b === t)); TD.chime('tap'); }
        if (g) { s.user.goal = D.GOALS[+g.dataset.g]; $$('[data-g]', box).forEach(b => b.setAttribute('aria-pressed', b === g)); TD.chime('tap'); }
        if (e.target.closest('#ob-b')) { step = 1; draw(); box.querySelector('h1').focus(); }
        if (e.target.closest('#ob-n')) { if (step === 1) { step = 2; draw(); box.querySelector('h1').focus(); } else { const first = !s.onboarded; s.onboarded = true; TD.save(); if (first) TD.award(20, 'Profile calibrated', '+20 XP · Finn knows your context'); TD.go('#baseline'); } }
        TD.save();
      };
      draw();
    }
  });

  /* =============================================================== BASELINE */
  TD.route('baseline', {
    title: 'Baseline Diagnostic',
    render: () => `<section class="sec auth" data-tone="cream"><div class="card card--glass authcard qcard" style="width:min(760px,100%)" id="bl" data-r="s"></div></section>`,
    mount: root => {
      const box = $('#bl', root); let i = 0, score = 0, picked = null, answered = false;
      const draw = () => {
        const q = D.BASELINE[i];
        box.innerHTML = `<div class="qprog"><span class="mono muted">Baseline diagnostic · Question ${i + 1} of ${D.BASELINE.length}</span><span class="tag tag--cream">No test anxiety</span></div><div class="bar"><i style="--w:${(i / D.BASELINE.length) * 100}%"></i></div>
          <h1 class="h-s mt" tabindex="-1" style="line-height:1.3;font-stretch:100%">${esc(q.q)}</h1>
          <div class="opts" role="group" aria-label="Answer options">${q.o.map((o, k) => `<button type="button" class="opt" data-k="${k}" aria-pressed="false"><span class="k">${'abc'[k]}</span>${esc(o[0])}</button>`).join('')}</div>
          <div id="bl-fb" aria-live="polite"></div>
          <div class="row between mt"><span class="mono muted">Score so far: ${score}/${i}</span><button class="btn" type="button" id="bl-n" disabled>${i < D.BASELINE.length - 1 ? 'Check answer' : 'Check answer'} ${ARR}</button></div>`;
        picked = null; answered = false;
      };
      const result = () => {
        const pct = Math.round(score / D.BASELINE.length * 100), s = TD.state; s.baselineDone = true; s.baselineScore = pct; TD.save();
        box.innerHTML = `<div style="text-align:center;display:grid;justify-items:center;gap:12px"><span class="tag tag--cream"><i></i>Diagnostic complete</span><h1 class="h-m" tabindex="-1">Your Starting Baseline</h1>
          <div class="ring" style="--p:0;--sz:170px" id="bl-ring"><b><span data-count="${pct}" data-suf="%">0%</span></b></div>
          <p class="muted">${score} of ${D.BASELINE.length} correct. ${pct >= 80 ? 'Strong foundations, so we will move you quickly through the basics.' : pct >= 40 ? 'A solid start with a few gaps to close.' : 'Perfect place to begin. Everyone starts somewhere.'}</p></div>
          <div class="note note--good mt"><b>Prescribed Next Action</b><br>Begin with Topic 01: Money Foundations to lock in cashflow and emergency buffers, then advance to Topic 02: Saving &amp; Compounding.</div>
          <div class="row mt" style="justify-content:center"><button type="button" class="btn btn--lg" id="bl-go">Enter learner dashboard ${ARR}</button><button type="button" class="btn btn--ghost" id="bl-re">Retake</button></div>`;
        TD.enhance(box); box.querySelector('h1').focus();
        let p = 0; const ring = $('#bl-ring', box); const anim = () => { p = Math.min(pct, p + 2); ring.style.setProperty('--p', p); if (p < pct) requestAnimationFrame(anim); }; TD.reduced ? ring.style.setProperty('--p', pct) : requestAnimationFrame(anim);
        TD.quest('baseline', 'Baseline ' + pct + '%'); TD.badge('first-step'); TD.confetti();
        $('#bl-go', box).onclick = () => enterDemo(); $('#bl-re', box).onclick = () => { i = 0; score = 0; draw(); };
      };
      box.onclick = e => {
        const o = e.target.closest('.opt');
        if (o && !answered) { picked = +o.dataset.k; $$('.opt', box).forEach(x => x.setAttribute('aria-pressed', x === o)); $('#bl-n', box).disabled = false; return; }
        if (e.target.closest('#bl-n')) {
          if (!answered) {
            if (picked == null) return; answered = true; const q = D.BASELINE[i], ok = q.o[picked][1] === 1; if (ok) score++;
            $$('.opt', box).forEach((x, k) => { x.disabled = true; if (q.o[k][1]) x.classList.add('good'); else if (k === picked) x.classList.add('bad'); });
            $('#bl-fb', box).innerHTML = `<div class="note ${ok ? 'note--good' : 'note--bad'} fb">${esc(q.o[picked][2])}</div>`;
            TD.chime(ok ? 'good' : 'bad'); const n = $('#bl-n', box); n.innerHTML = (i < D.BASELINE.length - 1 ? 'Next question' : 'See my baseline') + ' ' + ARR; n.focus();
          } else if (i < D.BASELINE.length - 1) { i++; draw(); box.querySelector('h1').focus(); } else result();
        }
      };
      draw();
    }
  });
})();
