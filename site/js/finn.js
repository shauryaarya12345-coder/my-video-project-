/* TO DIRECT · Finn, the uncle-coach. Scripted, syllabus-grounded answers carried over from the
   client's draft (live AI is Phase 2). He also nudges: on every screen he says what to do next. */
(function () {
  'use strict';
  const TD = window.TD, D = TD.D, $ = TD.$, esc = TD.esc;

  const GREET = 'Hello Govardhan! I am Finn, your Socratic finance coach. Ask me about compounding math, inflation mechanics, or let me evaluate your portfolio allocation.';
  const PROBES = ['Explain the Rule of 72 with an example', 'What is real return vs nominal return?', 'Why is putting all savings in an 8% FD risky with inflation?', 'Evaluate my ₹10,000 portfolio diversification', 'Why are penny stocks considered dangerous traps?'];

  function evalPortfolio() {
    const p = TD.pf(); const eq = p.pos.filter(x => x.ins.category === 'equity').reduce((a, x) => a + x.w, 0);
    let s = 'Looking at your sandbox: you have ' + TD.inr(Math.round(p.cash)) + ' in cash and ' + p.pos.length + ' active positions. To maintain prudent diversification, ensure your equity exposure does not exceed 60-70% if you are a beginner, and always maintain an emergency cash buffer!';
    s += ' Right now equity is about ' + Math.round(eq * 100) + '% of your ' + TD.inr(Math.round(p.total)) + '.';
    const big = p.pos.find(x => x.w > .6); if (big) s += ' Careful: ' + big.ins.name + ' is over 60% of the portfolio. That is concentration risk.';
    return s;
  }
  const INTENTS = [
    [/72|doubl/i, () => 'The Rule of 72 is an intuitive mental shortcut: divide 72 by your annual interest rate to find the approximate doubling time. For example, at 12% annual return, your money doubles in ~6 years (72 ÷ 12 = 6). At 6%, it takes 12 years. Notice how a 2x higher return produces 4x more wealth over 24 years!'],
    [/real|nominal/i, () => 'Nominal return is the raw percentage increase printed on your account statement (e.g. 7% in an FD). Real return is what is left after deducting inflation and taxes. If inflation is 6% and taxes take 1.4%, your real return is -0.4%—you are quietly losing purchasing power!'],
    [/\bfd\b|fixed deposit|inflation/i, () => 'Fixed deposits are great for short-term liquidity (like an emergency buffer for the next 12 months), but for a 15-year horizon, inflation will systematically erode the purchasing power of cash. That is why combining debt with index equities is vital.'],
    [/penny|cheap|₹ ?20 share/i, () => 'A ₹20 share price does not mean the stock is \'cheap\'! Price tells you nothing without looking at outstanding shares, earnings, and valuation. Penny stocks usually suffer from illiquidity, opaque financial reporting, and high operator manipulation.'],
    [/diversif|portfolio|allocation|evaluate/i, evalPortfolio],
    [/crypto|10x|tip|which stock|buy now|predict|target|f&o|option|intraday|leverage/i, () => 'I do not predict market prices or recommend specific speculative bets. I can teach you the mechanics of volatility, risk-adjusted returns, and emergency buffers instead.'],
    [/nifty|index fund|etf/i, () => 'A Nifty 50 index fund gives you instant diversification across the top 50 companies in India with ultra-low expense ratios (under 0.1%). It requires a 5+ year horizon to ride out volatility.'],
    [/50\/30\/20|budget|salary|stipend/i, () => '50% essentials, 30% discretionary wants, 20% minimum savings. Adjust to 60/20/20 in high-rent urban centers, but never sacrifice the 20% savings habit. Automating the transfer on payday guarantees the habit before lifestyle inflation takes over.'],
    [/emergency|buffer/i, () => 'Never invest money you will need in the next 12 months. A proper buffer covers 3 to 6 months of mandatory living expenses, parked in a high-yield savings account or overnight liquid fund, never in speculative equities.'],
    [/expense ratio|fee/i, () => 'Fees compound just like returns. Over 25 years, a 1.7% annual fee difference can consume 30% to 40% of your final corpus. Keeping expense ratios low is one of the few guaranteed levers an investor controls.'],
    [/compound/i, () => 'In compounding, the majority of your final wealth comes not from your contributions but from returns earned on previous returns. ₹5,000 a month at 12% for 25 years: you put in ₹15 Lakhs, the fund grows to about ₹95 Lakhs.'],
    [/sip|crash|fall|drop|panic/i, () => 'Market corrections are a natural feature of equity investing. Selling during a downturn locks in paper losses; a disciplined SIP keeps buying more units at lower prices. Have a rule-based plan before the storm, not during it.'],
    [/debt|credit card|loan/i, () => 'Credit card rollover charges (36-42% APR) destroy wealth faster than any investment can build it. Always clear toxic consumer debt before investing in equity markets.']
  ];
  const FOLLOW = { gentle: '', standard: '', rigorous: ' Now you try: can you restate that in one sentence, using your own numbers?' };
  function reply(q) {
    const hit = INTENTS.find(i => i[0].test(q));
    const base = hit ? hit[1]() : 'That is an essential financial concept. Let us break it down into core principles: what is your time horizon, and how does purchasing power factor in?';
    const rig = TD.state.settings.rigor;
    return (rig === 'gentle' && hit ? 'Good question, no judgement here. ' : '') + base + (FOLLOW[rig] || '');
  }

  /* chat renderer shared by the drawer and the Finn Coach page */
  function talk(on) { document.body.classList.toggle('talking', on); }
  function thread(box, chipsBox) {
    const add = (who, text) => {
      const b = document.createElement('div'); b.className = 'bub bub--' + who;
      b.innerHTML = who === 'f' ? '<span class="mono">Finn coach</span>' + esc(text) : esc(text);
      box.appendChild(b); box.scrollTop = box.scrollHeight; return b;
    };
    const ask = q => {
      q = String(q || '').trim().slice(0, 200); if (!q) return;
      add('u', q);
      const t = document.createElement('div'); t.className = 'bub bub--f typing'; t.setAttribute('aria-label', 'Finn is typing'); t.innerHTML = '<i></i><i></i><i></i>';
      box.appendChild(t); box.scrollTop = box.scrollHeight; talk(true);
      setTimeout(() => {
        t.remove(); add('f', reply(q)); talk(false); TD.chime('tap');
        TD.state.chats++; TD.save(); TD.quest('finn');
      }, TD.reduced ? 50 : 650 + Math.random() * 400);
    };
    if (chipsBox) { chipsBox.innerHTML = PROBES.map(p => '<button type="button" class="chip">' + esc(p) + '</button>').join(''); chipsBox.onclick = e => { const c = e.target.closest('.chip'); if (c) ask(c.textContent); }; }
    return { add, ask };
  }

  /* drawer */
  const btn = $('#finn-btn'), dr = $('#finn-drawer'), tip = $('#finn-tip');
  const T = thread($('#drawer-msgs'), $('#drawer-chips'));
  T.add('f', GREET);
  function open(q) {
    dr.hidden = false; btn.setAttribute('aria-expanded', 'true'); tip.hidden = true;
    setTimeout(() => $('#drawer-in').focus(), 60); if (q) T.ask(q);
  }
  function close() { if (dr.hidden) return; dr.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
  btn.addEventListener('click', () => (dr.hidden ? open() : close()));
  $('#finn-x').addEventListener('click', close);
  $('#drawer-ask').addEventListener('submit', e => { e.preventDefault(); const i = $('#drawer-in'); T.ask(i.value); i.value = ''; });
  TD.on('escape', close);
  document.addEventListener('click', e => { const a = e.target.closest('[data-finn]'); if (!a) return; e.preventDefault(); open(a.dataset.finn || ''); });

  /* uncle nudges: what to do / watch next, per screen */
  function nudge(route) {
    const s = TD.state, nl = TD.nextLesson();
    const N = {
      home: s.baselineDone ? ['Welcome back, beta. Your next lesson is ready: “' + nl.title + '”.', '#lesson-' + nl.id] : ['Namaste! I am Finn. Start with the 5-question baseline. Three minutes, zero judgement.', '#baseline'],
      'how-it-works': ['Six stages, one rule: understand first, money later. Stage 1 is the baseline.', '#baseline'],
      curriculum: ['Start with Topic 01. Every topic after it leans on cashflow basics.', '#topic-money-foundations'],
      practice: ['Before you touch the sandbox, read the 3 guardrails. They are there to protect you.', '#app-practice'],
      app: ['Today: finish “' + nl.title + '”, then watch the Rule of 72 video to the end.', '#lesson-' + nl.id],
      'app-learn': ['Pick up where you stopped: ' + nl.title + '.', '#lesson-' + nl.id],
      'app-practice': ['Write the reason before every trade. If you cannot write it, do not place it.', null],
      'app-quizzes': ['Inflation & Stock Valuation need attention. Try the live adaptive test.', null],
      'app-playground': ['Try the SIP calculator with ₹2,000 a month for 20 years. Then double the years.', null],
      lesson: ['Play with the sandbox in this lesson. Numbers you move yourself stick longer.', null],
      quiz: ['Take your time. A wrong answer here is cheaper than a wrong trade later.', null],
      baseline: ['No pressure. This is only to know where to start you.', null]
    }[route];
    if (!N || sessionStorage.getItem('td.n.' + route) || !dr.hidden) return;
    try { sessionStorage.setItem('td.n.' + route, 1); } catch (e) { }
    tip.innerHTML = '<span class="mono">Finn says</span>' + esc(N[0]);
    tip.hidden = false; talk(true); setTimeout(() => talk(false), 1400);
    tip.dataset.go = N[1] || '';
    clearTimeout(nudge.t); nudge.t = setTimeout(() => { tip.hidden = true; }, 8000);
  }
  tip.addEventListener('click', e => { e.stopPropagation(); tip.hidden = true; if (tip.dataset.go) TD.go(tip.dataset.go); else open(); });
  TD.on('route', r => { tip.hidden = true; clearTimeout(nudge.t2); nudge.t2 = setTimeout(() => nudge(r.name), 1800); });

  TD.finn = { open, close, reply, thread, GREET, PROBES, evalPortfolio };
})();
