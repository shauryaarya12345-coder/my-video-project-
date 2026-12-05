/* TO DIRECT · Finn, the uncle guide.
   PREVIEW: scripted, syllabus-grounded answers. No AI model is connected here.
   Phase 2 swaps `answer()` for a server endpoint (key held server-side, never in this file). */
(function () {
  'use strict';
  const TD = window.TD; if (!TD) return;
  const { $, $$ } = TD;
  const drawer = $('#finn-drawer'), msgs = $('#msgs'), chips = $('#chips'), form = $('#ask'), inp = $('#ask-in');
  const btn = $('#finn-btn'), tip = $('#finn-tip');
  const TOPICS = ['Money Foundations', 'Saving & Compounding', 'Inflation & Purchasing Power', 'Investment Vehicles', 'Risk & Diversification', 'Mutual Funds & ETFs', 'Stock Markets & Decision-Making'];
  const MINS = [25, 30, 25, 35, 30, 35, 40];

  /* Socratic flows (each step: Finn says → user chips) */
  const FLOWS = {
    fd: [
      { f: 'Good question, beta. An 8% FD is steady. But tell me first: if prices rise 6% a year, what does your money really gain?', c: [['About 8%?', 1], ['About 2%?', 2]] },
      { f: 'That 8% is the number on the receipt. Prices also rose 6%, so the extra you can actually buy is only about 2%. And we haven\'t even counted tax yet. Shall we?', c: [['Yes, count the tax', 2]] },
      { f: 'Right instinct. Now tax: in the 30% slab, 8% interest becomes 5.6% after tax. Against 6% inflation, your buying power <b>shrinks</b> a little each year. Want to see it in the time machine?', c: [['Show me', 'go:#lab'], ['What else could I do?', 3]] },
      { f: 'I won\'t tell you what to buy. But ask: how much do you need safe and liquid (an emergency buffer), and how much can wait 5+ years? Topic 05 on diversification walks through that thinking.', c: [['Open the syllabus', 'go:#curriculum']] }
    ],
    penny: [
      { f: 'A ₹20 share and a ₹2,000 share. Which company is bigger?', c: [['The ₹2,000 one', 1], ['Can\'t tell from price', 2]] },
      { f: 'Careful. Price alone tells you nothing about size. A company with many cheap shares can be worth more than one with few costly shares.', c: [['So what tells me size?', 2]] },
      { f: 'Market capitalisation: share price × number of shares. "Cheap" is about value versus what the business earns, never just a low price tag. Topic 07 goes deeper into valuation basics.', c: [['Open Topic 07', 'go:#tp-7']] }
    ],
    fomo: [
      { f: 'Everyone\'s buying it, haan? Before anything else: what do you actually know about why it went up?', c: [['A friend said so', 1], ['I saw it on reels', 1]] },
      { f: 'That is a story, not evidence. Ask three things: Who gains if I buy? What would make this fall? Could I hold it if it dropped 30% tomorrow?', c: [['How do I practise that?', 2]] },
      { f: 'Exactly what the ₹10,000 sandbox is for. Try the equity sell-off stress test and notice how your mix rides it out, with zero real money.', c: [['Open the sandbox', 'go:#sandbox']] }
    ]
  };
  const STARTERS = [['Should I put all my savings into an 8% fixed deposit?', 'flow:fd'], ['Is a ₹20 penny stock cheap?', 'flow:penny'], ['Everyone\'s buying this. Should I?', 'flow:fomo'], ['What should I do next?', 'next']];

  /* grounded quick answers (keyword intents over the TO DIRECT syllabus) */
  const INTENTS = [
    [/\b(tip|which stock|what (stock|share)|buy now|multibagger|recommend)/i, 'I never give stock tips or product picks, beta. That is a promise. I can help you judge any idea yourself: what the business earns, how much risk it adds, and whether you could hold it through a fall.'],
    [/inflation|purchasing power|cpi|real return/i, 'Inflation is prices rising over time, so each rupee buys a bit less. Real return ≈ (1 + your return) ÷ (1 + inflation) − 1. Try it live in the time machine.', '#lab'],
    [/\bfd\b|fixed deposit/i, 'An FD gives a fixed interest rate and steadiness. Interest is taxed at your slab, so compare the after-tax rate with inflation before calling it "safe growth".', '#lab'],
    [/compound|rule of 72|doubl/i, 'Compounding is earning returns on your returns. Rule of 72: years to double ≈ 72 ÷ annual rate. At 8%, about 9 years. Play with it at the Learn camp.', '#route'],
    [/\bsip\b|systematic/i, 'A SIP (systematic investment plan) means investing a fixed amount at regular intervals. It builds discipline and averages your buying price over time. It is a method, not a guarantee.', '#tp-6'],
    [/mutual fund|\betf\b|index fund|expense ratio|passive/i, 'A mutual fund pools money from many investors. An index fund or ETF simply tracks an index like the Nifty 50. Watch the expense ratio: it is charged every year, whatever the market does.', '#tp-6'],
    [/diversif|risk|correlat|allocation/i, 'Diversification spreads money across assets that don\'t all fall together. It reduces unsystematic (single-company) risk; systematic (whole-market) risk remains. Build a mix in the sandbox and stress-test it.', '#sandbox'],
    [/emergency|buffer/i, 'An emergency buffer is cash you can reach quickly for surprises. TO DIRECT\'s lessons use a 6-month buffer as the target before investing for the long term.', '#tp-1'],
    [/50.?30.?20|budget/i, 'The 50/30/20 rule: about 50% of income for needs, 30% for wants, 20% for saving and investing. With a small allowance, even 20% of ₹2,000 is a real start.', '#tp-1'],
    [/demat|broker|account|kyc/i, 'A Demat account holds securities electronically, opened through a SEBI-registered depository participant after KYC. Finish the curriculum and sandbox first, then open one when you understand what you\'d put in it. I won\'t recommend a broker.', '#curriculum'],
    [/gold|sgb|sovereign/i, 'Gold often behaves differently from shares, which is why many portfolios hold some as a cushion. In the sandbox, Sovereign Gold Bonds sit on the defensive side.', '#sandbox'],
    [/penny|cheap|market cap/i, 'Price alone doesn\'t tell you if a stock is cheap. Market cap = price × shares. "Cheap" means low value relative to what the business earns.', '#tp-7'],
    [/credit score|cibil|credit card/i, 'A credit score summarises how reliably you repay. Paying the full card bill on time, every time, builds it. Missing payments drags it down for years.', '#who'],
    [/hello|hi\b|namaste|hey/i, 'Namaste, beta! I\'m Finn. Ask me about FDs, inflation, SIPs, risk, or tap "What should I do next?"']
  ];

  /* what to do / learn next */
  function nextStep() {
    const q = TD.QUESTS.find(q => !TD.G.done[q.id] && q.tip);
    const n = Object.keys(TD.G.done).length; const ti = Math.min(6, Math.floor(n / 1.5));
    return { q, topic: `Topic ${String(ti + 1).padStart(2, '0')} · ${TOPICS[ti]} (${MINS[ti]} min)` };
  }
  function nextText() {
    const { q, topic } = nextStep();
    return q ? `${q.tip} After that, learn <b>${topic}</b>.` : `You've done every quest, beta. Proud of you! Next to learn: <b>${topic}</b>.`;
  }

  /* chat rendering */
  let busy = false;
  function add(who, html, act) {
    const m = document.createElement('div'); m.className = 'm m--' + who;
    if (who === 'u') m.textContent = html; else m.innerHTML = html;
    if (act) { const a = document.createElement('a'); a.className = 'act'; a.href = act; a.textContent = 'Take me there →'; m.appendChild(document.createElement('br')); m.appendChild(a); }
    msgs.appendChild(m); msgs.scrollTop = msgs.scrollHeight;
  }
  function say(html, act, then) {
    busy = true;
    const t = document.createElement('div'); t.className = 'm m--f typing'; t.innerHTML = '<i></i><i></i><i></i>';
    msgs.appendChild(t); msgs.scrollTop = msgs.scrollHeight;
    document.querySelectorAll('.finn__art, .drawer__av').forEach(s => s.classList.add('talking'));
    setTimeout(() => {
      t.remove(); add('f', html, act); busy = false;
      document.querySelectorAll('.talking').forEach(s => s.classList.remove('talking'));
      if (then) then();
    }, TD.reduced ? 0 : Math.min(1400, 450 + html.length * 6));
  }
  function setChips(list) {
    chips.innerHTML = '';
    list.forEach(([label, val]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.addEventListener('click', () => pick(label, val)); chips.appendChild(b); });
  }
  let flow = null;
  function runFlow(name, step) {
    flow = name; const s = FLOWS[name][step];
    say(s.f, null, () => setChips(s.c.concat([['Something else', 'menu']])));
  }
  function pick(label, val) {
    if (busy) return;
    add('u', label); TD.complete('finn');
    if (typeof val === 'number') return runFlow(flow, val);
    if (val === 'menu') return say('Ask me anything, beta. Or pick one:', null, () => setChips(STARTERS));
    if (val === 'next') { const { q } = nextStep(); return say(nextText(), q && q.go, () => setChips(STARTERS)); }
    if (val.startsWith('flow:')) return runFlow(val.slice(5), 0);
    if (val.startsWith('go:')) { const target = val.slice(3); say('Chalo, let\'s go.', target, () => setChips(STARTERS)); return; }
  }
  function answer(text) {
    for (const [re, a, go] of INTENTS) if (re.test(text)) return { a, go };
    return { a: 'That one needs the full Finn brain, which isn\'t connected in this preview. Try asking about FDs, inflation, compounding, SIPs, index funds, risk or Demat accounts.' };
  }
  form.addEventListener('submit', e => {
    e.preventDefault(); const v = inp.value.trim(); if (!v || busy) return;
    inp.value = ''; add('u', v); TD.complete('finn');
    const r = answer(v); say(r.a, r.go, () => setChips(STARTERS));
  });

  /* open / close */
  let greeted = false;
  function open(opener) {
    TD.openDrawer(drawer, opener); tip.hidden = true;
    if (!greeted) { greeted = true; say(`Namaste! I'm <b>Finn</b>, your money uncle. I won't give stock tips, only better questions. ${nextText()}`, null, () => setChips(STARTERS)); }
  }
  btn.addEventListener('click', () => drawer.hidden ? open(btn) : TD.closeDrawer(drawer));
  $('#finn-open-2').addEventListener('click', e => open(e.currentTarget));
  $('#finn-x').addEventListener('click', () => TD.closeDrawer(drawer));
  drawer.addEventListener('click', e => { if (e.target.closest('a.act')) TD.closeDrawer(drawer); });

  /* nudges: Finn pops up with what to do next (not too often) */
  let lastNudge = 0;
  function nudge(force) {
    if (!drawer.hidden) return;
    const now = Date.now(); if (!force && now - lastNudge < 25000) return; lastNudge = now;
    const { q } = nextStep(); if (!q) return;
    tip.innerHTML = `<b>Finn suggests</b>${q.tip}`; tip.hidden = false;
    clearTimeout(nudge.t); nudge.t = setTimeout(() => { tip.hidden = true; }, 7000);
  }
  setTimeout(() => nudge(true), 4200);
  document.addEventListener('td:progress', () => setTimeout(nudge, 3600));
})();
