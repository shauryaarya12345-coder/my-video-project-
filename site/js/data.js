/* TO DIRECT · content layer. Every string below is carried over from the client's draft
   (todirect.vercel.app) unless marked "added". Edit copy here, not in the views. */
window.TDD = (function () {
  'use strict';

  const TOPICS = [
    { id: 'money-foundations', order: 1, title: 'Money Foundations', tagline: 'Cashflow fundamentals, budgeting, and emergency liquidity', duration: '25 mins', mins: 25, level: 'Beginner',
      overview: 'Before investing a single rupee, understand the flow of money. Learn how to allocate income, avoid debt traps, and build an untouchable emergency cushion.',
      outcomes: ['Apply the 50/30/20 budget framework flexibly across stipend or salary levels', 'Distinguish between productive assets, depreciating items, and recurring liabilities', 'Calculate an exact 3-6 month emergency liquidity requirement', 'Identify high-cost debt traps like revolving credit card APRs'],
      lessons: [
        { id: 'mf-1', title: 'Cashflow vs Wealth: The Core Distinction', duration: '6 mins', summary: 'Income is how much flows in; wealth is what stays and works for you.', takeaway: 'High income with high spending creates zero long-term security. Wealth is accumulated through consistent positive cashflow retention.',
          content: ['Most people equate a high salary or large pocket money with being rich. In reality, income is merely raw fuel. If your outflows equal or exceed your inflows, you are one unexpected emergency away from financial crisis.', 'Wealth is measured in time: how many months or years could you sustain your living standards if your primary income source stopped today?', 'The goal of this foundational stage is establishing an automated delta between earnings and expenditures, allowing capital to accumulate before entering investment markets.'] },
        { id: 'mf-2', title: 'The 50/30/20 Rule in the Real World', duration: '7 mins', summary: 'A simple, adaptable framework for dividing needs, wants, and savings.', takeaway: '50% essentials, 30% discretionary wants, 20% minimum savings. Adjust to 60/20/20 in high-rent urban centers, but never sacrifice the 20% savings habit.', formula: 'Net Income = 50% Needs + 30% Wants + 20% Financial Freedom', widget: 'budget',
          example: { scenario: 'A college graduate receives ₹35,000 monthly take-home salary in Pune.', calculation: 'Needs (Rent, groceries, commute) = ₹17,500. Wants (Dining, subscriptions, hobbies) = ₹10,500. Savings/Buffer = ₹7,000.', insight: 'Automating the ₹7,000 transfer on payday guarantees 20% savings habit before lifestyle inflation takes over.' },
          content: ['Budgeting is not about deprivation; it is intentional spending without regret. When you assign every rupee a role before the month begins, discretionary spending feels guilt-free.', 'Needs include non-negotiable living expenses: rent, food, medical essentials, and basic transit. Wants cover lifestyle upgrades, dining out, and entertainment.', 'The 20% allocation goes directly into emergency buffer creation, debt reduction, and systematic learning investments.'] },
        { id: 'mf-3', title: 'Building an Untouchable Emergency Buffer', duration: '6 mins', summary: 'Protecting your future investments from forced premature liquidation.', takeaway: 'Never invest money you will need in the next 12 months. An emergency fund must reside in liquid, capital-safe instruments.', widget: 'buffer',
          content: ['Without an emergency fund, unexpected events like medical emergencies, laptop repairs, or job transitions force you to liquidate investments at market bottoms or take high-interest loans.', 'A proper buffer covers 3 to 6 months of mandatory living expenses. Keep it in a high-yield savings account or overnight liquid debt mutual fund—never in speculative equities.'] },
        { id: 'mf-4', title: 'Toxic Debt vs Productive Leverage', duration: '6 mins', summary: 'Understanding interest rates and how compounding works against you in debt.', takeaway: 'Credit card rollover charges (36-42% APR) destroy wealth faster than any investment can build it.', widget: 'debt',
          content: ['When you borrow at 3% per month, compounding works furiously against you. A ₹20,000 credit card balance can easily double if only minimum payments are made.', 'Always clear toxic consumer debt before attempting to invest in equity markets.'] }
      ],
      questions: [{ id: 'q-mf-1', scenario: 'Priya earns ₹40,000/month. She wants to start investing in high-growth equity funds immediately, but has only ₹3,000 in savings and ₹22,000 in monthly basic living expenses. What is the most financially sound first step?', options: [
        { id: 'a', text: 'Invest ₹10,000 into small-cap equities to double her savings quickly.', ok: false, misconception: 'Speculative Shortcut Bias', explanation: 'Small-cap funds carry high short-term volatility. If a personal emergency strikes during a market correction, Priya would be forced to sell at a severe loss.' },
        { id: 'b', text: 'Build a liquid emergency fund covering at least 3 months of basic expenses (approx ₹66,000) before investing in volatile markets.', ok: true, explanation: 'Correct! An emergency fund prevents forced distress liquidation of long-term investments.' },
        { id: 'c', text: 'Use credit card cash advances to fund high-dividend stocks.', ok: false, misconception: 'Toxic Leverage Fallacy', explanation: 'Credit card interest rates run at 36-42% APR, completely destroying any prospective dividend return.' }] }] },
    { id: 'saving-compounding', order: 2, title: 'Saving & Compounding', tagline: 'The exponential mathematics of time, APY, and the Rule of 72', duration: '30 mins', mins: 30, level: 'Beginner',
      overview: 'Compounding is the engine of long-term wealth. Discover why starting at 20 beats starting at 30, and how compound frequency accelerates growth.',
      outcomes: ['Understand the exponential formula: A = P(1 + r/n)^(nt)', 'Use the Rule of 72 to estimate doubling time in your head', 'Contrast simple interest with compound interest over 10, 20, and 30-year horizons', 'Recognize why early consistent contributions dwarf late lump sums'],
      lessons: [
        { id: 'sc-1', title: 'The Eighth Wonder: Exponential vs Linear Growth', duration: '7 mins', summary: 'Linear thinking fails to grasp how compounding snowballs over decades.', takeaway: 'In compounding, the majority of your final wealth comes not from your capital contributions, but from returns earned on previous returns.', formula: 'A = P * (1 + r/n)^(n*t)', widget: 'compound',
          example: { scenario: 'Investing ₹5,000 monthly at 12% annualized return for 25 years.', calculation: 'Total personal investment = ₹15 Lakhs. Final portfolio value = ~₹95 Lakhs. Compounded returns generated = ~₹80 Lakhs (over 5x your contributions!).', insight: 'Time is the heaviest multiplier in the formula. Delaying by just 5 years cuts the final corpus by nearly half.' },
          content: ['Human brains naturally think linearly: if 1 year gives ₹1,000, 10 years must give ₹10,000. But compound interest is geometric.', 'In year 1, you earn returns on your principal. In year 5, you earn returns on your principal plus four years of accumulated returns. By year 20, the annual return dwarfs your annual contribution.'] },
        { id: 'sc-2', title: 'Mental Math: The Rule of 72', duration: '6 mins', summary: 'Quickly calculate how many years it takes for an investment to double.', takeaway: 'Divide 72 by the annual interest rate to find the approximate doubling time.', formula: 'Doubling Years ≈ 72 / Annual Interest Rate (%)', widget: 'r72',
          example: { scenario: 'Comparing a 6% Fixed Deposit vs a 12% diversified index fund.', calculation: 'At 6%: 72 / 6 = 12 years to double. At 12%: 72 / 12 = 6 years to double.', insight: 'Over a 24-year span, the 6% asset doubles twice (4x total). The 12% asset doubles four times (16x total!). A 2x difference in rate produces a 4x difference in outcome.' },
          content: ['The Rule of 72 provides an instant heuristic for evaluating financial claims.', 'It also works in reverse for inflation: if inflation is 6%, your purchasing power halves every 12 years unless protected.'] },
        { id: 'sc-3', title: 'The High Cost of Waiting: A Tale of Two Savers', duration: '8 mins', summary: 'Why starting with ₹2,000 at age 20 easily beats ₹10,000 at age 35.', takeaway: 'You can never buy back lost compounding years. Early discipline is a superpower.', widget: 'savers',
          content: ['Consider Rahul who invests ₹3,000/month from age 21 to 30 (10 years, ₹3.6 Lakhs total) and never adds another rupee. At 12% return, by age 60 his fund reaches ~₹1.8 Crore.', 'His friend Karan starts at age 30 and invests ₹3,000/month until age 60 (30 years, ₹10.8 Lakhs total). Karan invested 3x more money, yet ends with less than Rahul (~₹1.05 Crore). Time in the market trumps timing the market.'] }
      ],
      questions: [{ id: 'q-sc-1', scenario: 'An investment promises an annual return of 9%. Using the Rule of 72, approximately how long will it take for your initial capital to double?', options: [
        { id: 'a', text: 'Approximately 8 years (72 ÷ 9 = 8).', ok: true, explanation: 'Spot on! 72 divided by 9 equals 8 years.' },
        { id: 'b', text: 'Approximately 12 years.', ok: false, misconception: 'Arithmetic Calculation Error', explanation: '72 ÷ 9 = 8, not 12. 12 years would correspond to a 6% interest rate.' },
        { id: 'c', text: 'Doubling time depends purely on whether you deposit lump sum or monthly.', ok: false, misconception: 'Compounding Independence Fallacy', explanation: 'The doubling period of any fixed sum is determined strictly by its compounded annual growth rate.' }] }] },
    { id: 'inflation-purchasing-power', order: 3, title: 'Inflation & Purchasing Power', tagline: 'Real vs nominal returns, CPI, and the silent wealth erosion', duration: '25 mins', mins: 25, level: 'Beginner',
      overview: 'Keeping money in cash or low-interest accounts feels safe, but inflation guarantees guaranteed loss of purchasing power over time.',
      outcomes: ['Distinguish nominal returns from real (inflation-adjusted) returns', 'Calculate net real yield after adjusting for annual inflation and tax brackets', 'Explain Consumer Price Index (CPI) and lifestyle inflation', 'Select inflation-beating asset classes to preserve multi-decade wealth'],
      lessons: [{ id: 'inf-1', title: 'The Silent Tax: What is Inflation?', duration: '6 mins', summary: 'Inflation is not just rising prices; it is the devaluation of your currency.', takeaway: 'If prices rise by 6% each year, a ₹100 note buys only ₹94 worth of goods next year.', formula: 'Real Return ≈ Nominal Return - Inflation Rate - Taxes', widget: 'real',
        example: { scenario: '₹1 Lakh in a 7% bank fixed deposit with 6% annual inflation and 20% income tax bracket.', calculation: 'Nominal interest = ₹7,000. Post-tax return = ₹5,600 (5.6%). Real return = 5.6% - 6.0% = -0.4% per year.', insight: 'Even though your bank balance increased on paper, you actually lost real purchasing power!' },
        content: ['Cash sitting in a zero-interest savings account is not safe—it is guaranteed to lose purchasing power.', 'To preserve and grow wealth, your portfolio must generate returns that comfortably exceed the prevailing inflation rate after taxes.'] }],
      questions: [{ id: 'q-inf-1', scenario: 'A savings account pays 4% interest per annum. Over the same year, the consumer inflation rate is 6.5%. What happened to your purchasing power?', options: [
        { id: 'a', text: 'It grew by 4% because my rupee balance is higher.', ok: false, misconception: 'Nominal Illusion / Money Illusion', explanation: 'Confusing nominal rupees with real purchasing power is the most common financial illusion. You have more rupees, but they buy less.' },
        { id: 'b', text: 'It decreased by approximately 2.5% because goods became more expensive faster than the savings grew.', ok: true, explanation: 'Exactly right! Real return = 4% - 6.5% = -2.5% purchasing power loss.' },
        { id: 'c', text: 'It remained unaffected because bank accounts are government insured.', ok: false, misconception: 'Insurance vs Purchasing Power Confusion', explanation: 'Deposit insurance protects against bank insolvency, not the economic loss of purchasing power from inflation.' }] }] },
    { id: 'investment-vehicles', order: 4, title: 'Investment Vehicles', tagline: 'Equities, debt, gold, real estate, and government bonds compared', duration: '35 mins', mins: 35, level: 'Intermediate',
      overview: 'Demystify every major asset class. Learn their underlying mechanisms, historical risk-return profiles, liquidity, and ideal time horizons.',
      outcomes: ['Compare equity ownership with debt lending mechanisms', 'Evaluate Sovereign Gold Bonds vs physical gold purity and costs', 'Understand how bond yields move inversely to interest rates', 'Match financial goals to appropriate asset vehicle horizons'],
      lessons: [{ id: 'iv-1', title: 'Ownership vs Lending: Equity vs Debt', duration: '8 mins', summary: 'All financial instruments fundamentally boil down to ownership or debt.', takeaway: 'Equities make you a fractional business owner (higher volatility, long-term growth). Bonds make you a lender (fixed income, capital stability).', widget: 'ownlend',
        content: ['When you buy equity shares, you own a piece of a business. If the business grows profits, you participate via dividends and share price appreciation. However, if the business struggles, your capital can decline.', 'When you buy debt (bonds, fixed deposits, treasury bills), you are loaning money to an institution or government in exchange for predetermined periodic interest payments and principal return.'] }],
      questions: [{ id: 'q-iv-1', scenario: 'You have a non-negotiable financial goal: paying university tuition fees due in 9 months. Which vehicle is most suitable?', options: [
        { id: 'a', text: 'High-growth mid-cap equity mutual funds for maximum upside.', ok: false, misconception: 'Mismatched Time Horizon Risk', explanation: 'Equities require a 5+ year horizon. In a 9-month window, market drawdowns could wipe out funds needed for tuition.' },
        { id: 'b', text: 'High-quality liquid debt fund or bank fixed deposit matching the exact maturity date.', ok: true, explanation: 'Correct! Goals within 1 year require absolute capital safety and liquidity, not equity market risk.' },
        { id: 'c', text: 'Physical gold coins from a jewelry shop.', ok: false, misconception: 'Liquidity & Making Charge Neglect', explanation: 'Physical gold incurs 10-20% making charges, purity spreads, and GST, making it completely ill-suited for short-term tuition payments.' }] }] },
    { id: 'risk-diversification', order: 5, title: 'Risk & Diversification', tagline: 'Systematic vs unsystematic risk, correlation, and asset allocation', duration: '30 mins', mins: 30, level: 'Intermediate',
      overview: 'Diversification is the only free lunch in finance. Learn how combining uncorrelated assets reduces portfolio volatility without sacrificing long-term returns.',
      outcomes: ['Distinguish company-specific (unsystematic) risk from market-wide (systematic) risk', 'Explain how negative and low correlation buffers drawdowns', 'Determine portfolio asset allocation based on risk capacity and horizon', 'Implement disciplined periodic portfolio rebalancing'],
      lessons: [{ id: 'rd-1', title: 'The Only Free Lunch: Why Diversification Works', duration: '7 mins', summary: 'Holding 30 stocks across different sectors protects you from any single corporate bankruptcy.', takeaway: 'You cannot eliminate market risk (recessions affect everyone), but you can eliminate specific company failure risk by holding broad baskets.', widget: 'diversify',
        content: ['If you invest 100% of your money into one tech stock and the CEO commits fraud, you lose everything.', 'If you own 50 stocks across banking, healthcare, energy, IT, and consumer goods, a collapse in one company barely impacts your total portfolio.'] }],
      questions: [{ id: 'q-rd-1', scenario: 'An investor puts 100% of their investment capital into 5 different IT services companies (e.g. TCS, Infosys, Wipro, HCL, Tech Mahindra). Are they adequately diversified?', options: [
        { id: 'a', text: 'Yes, because they hold 5 different publicly listed companies.', ok: false, misconception: 'Single-Sector Concentration Illusion', explanation: 'Holding multiple companies in the exact same sector leaves the investor vulnerable to IT-wide headwinds, currency fluctuations, or tech spending slowdowns.' },
        { id: 'b', text: 'No, because all 5 companies belong to the same sector and share high correlation to global IT spending cycles.', ok: true, explanation: 'Spot on! True diversification requires cross-sector and cross-asset class non-correlation.' }] }] },
    { id: 'mutual-funds-etfs', order: 6, title: 'Mutual Funds & ETFs', tagline: 'Expense ratios, passive indexing, SIP discipline, and tracking errors', duration: '35 mins', mins: 35, level: 'Intermediate',
      overview: 'Discover how modern pooled vehicles enable anyone to own the top 50 Indian companies for as little as ₹500/month with rock-bottom fees.',
      outcomes: ['Understand how Mutual Funds and Exchange Traded Funds (ETFs) pool investor capital', 'Calculate the compounding drag of a 1.5% active expense ratio vs 0.1% index ETF', 'Automate rupee-cost averaging via Systematic Investment Plans (SIP)', 'Evaluate direct vs regular mutual fund share classes'],
      lessons: [{ id: 'mf-etf-1', title: 'The Power of Low-Cost Passive Indexing', duration: '8 mins', summary: 'Most active fund managers fail to beat the index after accounting for fees.', takeaway: 'Choosing a Direct Plan Nifty 50 Index Fund saves you up to 1-1.5% in distributor commissions and management fees annually.', widget: 'fees',
        content: ['An index fund simply replicates a broad market index like the Nifty 50 or Sensex. It buys the largest 50 companies proportional to their market weight.', 'Because there is no expensive fund manager making speculative bets, expense ratios are minimal (often under 0.15%), leaving more compounded returns in your pocket.'] }],
      questions: [{ id: 'q-mf-2', scenario: 'Fund A is an active mutual fund with a 1.8% expense ratio. Fund B is a passive Nifty 50 index fund with a 0.1% expense ratio. Over 25 years, what is the impact of this 1.7% fee difference?', options: [
        { id: 'a', text: 'Negligible, because 1.7% is just a tiny annual fee.', ok: false, misconception: 'Fee Compounding Neglect', explanation: 'Compounded over 25 years, a 1.7% annual fee difference can consume 30% to 40% of your total final wealth corpus!' },
        { id: 'b', text: 'Massive, because fees compound just like returns, potentially eroding over 30% of your terminal portfolio value.', ok: true, explanation: 'Correct! Keeping expense ratios low is one of the few guaranteed levers an investor controls.' }] }] },
    { id: 'stock-markets-decision-making', order: 7, title: 'Stock Markets & Decision-Making', tagline: 'Market mechanics, emotional discipline, valuation basics, and behavioral biases', duration: '40 mins', mins: 40, level: 'Advanced Capstone',
      overview: 'The final frontier of finance is behavioral psychology. Master emotional discipline, avoid herd mentality panic selling, and build a lifelong investment philosophy.',
      outcomes: ['Recognize behavioral traps: FOMO, loss aversion, recency bias, and sunk cost fallacy', 'Understand how stock prices fluctuate in the short run (voting machine) vs long run (weighing machine)', 'Conduct basic business health checks: P/E ratios, debt-to-equity, and free cashflow', 'Formulate a personal written investment policy statement before deploying real capital'],
      lessons: [{ id: 'sm-1', title: 'The Psychology of Market Cycles: Greed and Fear', duration: '9 mins', summary: 'In the short run, the market is a voting machine; in the long run, it is a weighing machine.', takeaway: 'The biggest threat to an investor’s long-term returns is not market crashes—it is the investor’s own emotional impulse to sell at bottoms.', widget: 'cycle',
        content: ['Markets naturally swing between euphoric bubbles where beginners believe "this time is different" and despairing panics where headlines claim the economy is doomed.', 'Having a rule-based plan and an automated SIP insulates you from emotional mistakes.'] }],
      questions: [{ id: 'q-sm-1', scenario: 'The stock market drops 18% over two weeks due to global macroeconomic headlines. Your diversified index fund SIP is scheduled for tomorrow. What does sound behavioral finance advise?', options: [
        { id: 'a', text: 'Cancel the SIP and sell all holdings to prevent further losses, waiting until the market recovers to buy back.', ok: false, misconception: 'Panic Selling & Market Timing Trap', explanation: 'Selling during a downturn locks in paper losses. Buying back after the market recovers means you systematically sell low and buy high.' },
        { id: 'b', text: 'Maintain your disciplined automated SIP, taking advantage of rupee-cost averaging to acquire more fund units at discounted prices.', ok: true, explanation: 'Spot on! Market corrections are a natural feature of equity investing and reward disciplined, long-term accumulators.' }] }] }
  ];
  TOPICS.forEach(t => t.lessons.forEach(l => { l.moduleId = t.id; }));

  const INSTRUMENTS = [
    { id: 'nifty50', ticker: 'NIFTY50_ETF', name: 'Nifty 50 Index Fund ETF', category: 'equity', price: 245.5, change: 0.82, risk: 'Moderate', er: '0.08%', vol: 0.0045, description: 'Baskets top 50 largest Indian companies by market cap. Broad, diversified large-cap equity foundation.' },
    { id: 'niftynext50', ticker: 'NEXT50_ETF', name: 'Nifty Next 50 Growth ETF', category: 'equity', price: 680.2, change: -0.45, risk: 'High', er: '0.15%', vol: 0.0065, description: 'Companies ranked 51-100. Higher potential growth with moderate increase in volatility.' },
    { id: 'sgb', ticker: 'GOLD_SGB', name: 'Sovereign Gold Bond Proxy', category: 'gold', price: 7250, change: 0.35, risk: 'Low', er: '0.00%', vol: 0.0025, description: 'Tracks domestic gold price with sovereign backing. Traditional hedge against currency depreciation.' },
    { id: 'gsec', ticker: 'GSEC_10Y', name: '10-Year Government Securities Fund', category: 'debt', price: 1050, change: 0.05, risk: 'Very Low', er: '0.12%', vol: 0.0006, description: 'Lending directly to Government of India. Sovereign credit safety with fixed yield curve.' },
    { id: 'liquid_fd', ticker: 'LIQUID_FD', name: 'Liquid Cash Buffer / Overnight FD', category: 'liquid', price: 100, change: 0.02, risk: 'Very Low', er: '0.05%', vol: 0.00008, description: 'Ultra-safe overnight liquid interest generator. Zero equity volatility, accessible for emergency liquidity.' }
  ];

  const BADGES = [
    { id: 'first-step', title: 'First Step Taken', description: 'Completed the baseline assessment and established starting knowledge score.', category: 'Diagnostic', glyph: 'compass' },
    { id: 'compounding-scholar', title: 'Compounding Scholar', description: 'Mastered the Rule of 72 and demonstrated exponential growth math.', category: 'Mastery', glyph: 'trend' },
    { id: 'inflation-shield', title: 'Inflation Shield', description: 'Identified real purchasing power loss and avoided nominal money illusions.', category: 'Mastery', glyph: 'shield' },
    { id: 'balanced-allocator', title: 'Prudent Allocator', description: 'Constructed a balanced ₹10,000 sandbox portfolio meeting diversification guardrails.', category: 'Practice', glyph: 'pie' },
    { id: 'bias-breaker', title: 'Bias Breaker', description: 'Debiased 3 consecutive misconceptions in quizzes without guessing.', category: 'Thinking', glyph: 'spark' }
  ];

  const BASELINE = [
    { q: 'If you have ₹1,00,000 in a savings account paying 4% interest per year, and inflation is 6% per year, after 1 year will you be able to buy more, exactly the same, or less than today?', o: [
      ['More than today', 0, 'Because the bank interest (4%) is lower than inflation (6%), your purchasing power actually decreases.'], ['Exactly the same', 0, 'Inflation erodes the purchasing power of your money unless returns exceed inflation.'], ['Less than today', 1, 'Spot on! Real return = 4% - 6% = -2% real loss in purchasing power.']] },
    { q: 'Using the Rule of 72, approximately how long will it take for an investment to double at a 12% annual compounded return?', o: [
      ['6 years (72 ÷ 12 = 6)', 1, 'Correct! 72 divided by 12 equals 6 years.'], ['12 years', 0, 'At 12%, doubling time is 6 years. 12 years would apply to a 6% return.'], ['8 years', 0, '72 ÷ 12 = 6, not 8.']] },
    { q: 'Is buying shares in a single company usually safer than buying a diversified stock mutual fund or index ETF?', o: [
      ['Yes, a single company is easier to track.', 0, 'A single company exposes you to company-specific bankruptcy risk. An index fund spreads risk across 50+ companies.'], ['No, a diversified fund spreads risk across many companies.', 1, 'Correct! Diversification protects against the failure of any single company.']] },
    { q: 'If a friend tells you about a stock with a 15% guaranteed return per month with zero risk, what is the most logical conclusion?', o: [
      ['It is a legitimate high-tech algorithmic opportunity.', 0, 'Guaranteed 15%/month is mathematically unsustainable and indicative of a Ponzi or fraudulent scheme.'], ['It is almost certainly a scam or high-risk fraudulent scheme.', 1, 'Spot on! In finance, returns are directly linked to risk. No legitimate entity can guarantee 15% monthly risk-free.']] },
    { q: 'Before investing in volatile equity markets, what should every beginner establish first?', o: [
      ['A premium trading terminal subscription and 10x leverage margin.', 0, 'Leverage and day-trading terminals destroy beginner capital quickly.'], ['A 3 to 6-month liquid emergency fund and zero high-interest toxic debt.', 1, 'Exactly! Financial foundations must be secure before taking market risk.']] }
  ];

  const TRACKS = [
    { id: 'student', title: 'College Student', desc: 'Managing allowance or internship stipend; beginner to finance' },
    { id: 'first-job', title: 'First-Job Earner', desc: 'Starting full-time salary; learning tax regimes, EPF, and SIPs' },
    { id: 'lifelong', title: 'Curious Lifelong Learner', desc: 'Seeking solid mental models and unbiased financial literacy' }
  ];
  const GOALS = ['Master compounding & index investing basics', 'Build an emergency buffer and stop living month-to-month', 'Practice asset allocation with ₹10,000 virtual balance', 'Avoid get-rich-quick scams, bad advice, and crypto hype'];

  /* adaptive quizzes (Quizzes → Live adaptive test). Each primary answer opens a follow-up probe. */
  const ADAPTIVE = [
    { topic: 'Inflation & Purchasing Power', level: 'Intermediate', q: 'You keep ₹1,00,000 in a fixed deposit earning 5% interest per year. If inflation averages 7% annually over 3 years, what happens to your purchasing power?', hint: 'Examine both the nominal balance and what that balance can buy at the grocery store.',
      o: [
        { t: 'Purchasing power decreases, even though the nominal account balance grew.', ok: true, probe: { q: 'Correct! Now probe deeper: What is the approximate real rate of return you are experiencing each year?', o: [['-2% per year (5% nominal minus 7% inflation)', 1, 'Exactly right. The Fisher equation (Real Return ≈ Nominal Return - Inflation) gives 5% - 7% = -2% real drag per year.'], ['+12% per year (combining 5% and 7%)', 0, 'Incorrect. Inflation is a cost drag, not a return generator.'], ['0% because bank interest cancels out price rises', 0, 'Incorrect. Because inflation exceeds interest by 2%, capital erodes.']] } },
        { t: 'Purchasing power increases because 5% compounding guarantees wealth creation.', ok: false, mis: 'Money Illusion: Focusing on rupee digits rather than purchasing power.', probe: { q: 'You noted that the number grew. But if a shopping cart costs ₹100 today and ₹107 next year, while your money only grew to ₹105, can you still buy the whole cart?', o: [['No, you fall ₹2 short. Prices rose faster than your money, causing a net purchasing loss.', 1, 'Bravo on self-correcting! This proves that nominal growth alone is insufficient—growth must outpace inflation.'], ['Yes, because you still have more total rupees in your hand.', 0, 'This is the Money Illusion trap. Having more paper notes is useless if every item costs significantly more.']] } },
        { t: 'Purchasing power stays flat because bank FDs are guaranteed capital by RBI.', ok: false, mis: 'Nominal Safety Fallacy: Confusing principal safety with real purchasing power protection.', probe: { q: 'While RBI guarantees up to ₹5 Lakh against bank default, does RBI guarantee the prices of rice, milk, or housing won’t rise?', o: [['No, bank insurance protects against institutional insolvency, not cost-of-living increases.', 1, 'Precisely. Default risk is zero, but inflation risk is 100% active.'], ['Yes, fixed deposits freeze your cost of living.', 0, 'Incorrect. Fixed deposits have fixed nominal coupon payouts, which become worth less during high inflation.']] } }
      ] },
    { topic: 'Saving & Compounding', level: 'Foundation', q: 'According to the Rule of 72, approximately how many years will it take for an investment to double at a 12% annual compounded return?', hint: 'Quick mental math estimation formula: Doubling Years ≈ 72 / Annual Return Rate.',
      o: [
        { t: '6 years (72 divided by 12)', ok: true, probe: { q: 'Spot on: 72 / 12 = 6 years. Now examine the second doubling: After 12 total years, how much will your initial ₹1,00,000 become?', o: [['₹4,00,000 (It doubles twice: 1L -> 2L in Yr 6, then 2L -> 4L in Yr 12)', 1, 'Masterful understanding! Compounding is exponential: the second doubling produces 2x the absolute profit of the first.'], ['₹2,50,000 (linear addition of 12% per year)', 0, 'Incorrect. Compounding pays interest on accrued interest, not just initial principal.']] } },
        { t: '12 years (because 12% means 1/12th of 100)', ok: false, mis: 'Linear Growth Bias: Ignoring exponential interest accumulation.', probe: { q: 'At 12 years with simple linear growth, you would get ₹100k + ₹144k. But what happens to the profit earned in year 1, 2, and 3?', o: [['It gets reinvested and earns interest on itself, doubling much faster in only 6 years.', 1, 'Correct! Compounding accelerates doubling because previous earnings generate fresh gains.'], ['It sits idle and does not earn additional interest.', 0, 'Incorrect. In compounded instruments, all gains remain invested.']] } },
        { t: '7.2 years', ok: false, mis: 'Decimal Shift Error in Rule of 72.', probe: { q: 'Remember the formula: 72 divided by the rate number directly. Is 72 / 12 equal to 7.2 or 6?', o: [['72 / 12 = 6 years exactly.', 1, 'Simple division: 12 x 6 = 72.'], ['7.2 years', 0, '72 / 10 would be 7.2. At 12%, it is 6 years.']] } }
      ] }
  ];
  const QUIZ_SCORES = [ // demo learner's topic tests (draft)
    { status: 'Mastered', blurb: 'Purchasing power, liquidity trade-offs, and emergency cash reserves', qs: 5, attempts: 4, badge: 'Liquid Sentinel', score: 92 },
    { status: 'Proficient', blurb: 'Exponential compounding mechanics, Rule of 72, and time horizons', qs: 6, attempts: 3, badge: 'Compound Strategist', score: 85 },
    { status: 'Needs Review', blurb: 'Real vs nominal returns, CPI erosion, and negative real yield traps', qs: 4, attempts: 2, badge: 'Inflation Guard', score: 64 },
    { status: 'Proficient', blurb: 'Debt vs Equity, sovereign gold bonds, and fixed income structures', qs: 5, attempts: 2, badge: 'Asset Architect', score: 78 },
    { status: 'Mastered', blurb: 'Unsystematic vs systematic risk, asset allocation, and correlation', qs: 5, attempts: 3, badge: 'Risk Navigator', score: 90 },
    { status: 'Proficient', blurb: 'Expense ratios, active vs passive indexing, and tracking error', qs: 5, attempts: 2, badge: 'Index Vanguard', score: 80 },
    { status: 'Needs Review', blurb: 'P/E ratios, intrinsic valuation, moat durability, and cognitive biases', qs: 6, attempts: 1, badge: 'Valuation Analyst', score: 70 }
  ];
  const QUIZ_HISTORY = [
    { when: 'Today, 10:15 AM', topic: 'Saving & Compounding', outcome: 'Cleared both primary and depth probe', bias: 'None', score: 100 },
    { when: 'Yesterday, 4:20 PM', topic: 'Saving & Compounding', outcome: 'Linear growth trap identified & corrected on follow-up', bias: 'Linear Growth Bias (Resolved)', score: 75 },
    { when: 'Yesterday, 4:20 PM', topic: 'Risk & Diversification', outcome: 'Distinguished company risk vs market risk correctly', bias: 'None', score: 100 },
    { when: '2 days ago', topic: 'Inflation & Purchasing Power', outcome: 'Caught in Money Illusion probe on first try', bias: 'Money Illusion', score: 50 }
  ];

  const APEX = {
    name: 'Apex Consumer Brands Ltd', sector: 'FMCG & Packaged Foods', mcap: '₹18,400 Crore (Midcap)', price: '₹342.50',
    metrics: [['P/E ratio', '38.4x (Sector Median: 24.5x)'], ['Debt / equity', '1.45x (High leverage alert)'], ['3-yr revenue CAGR', '14.2%'], ['Free cash flow', '₹280 Crore (Declining due to debt interest)']],
    moat: 'Strong rural distribution reach with 450,000 retail touchpoints; high brand recall in biscuits and packaged oats.',
    flags: 'Rising short-term debt taken for overseas packaging plant; raw material wheat prices up 8%; interest coverage ratio fallen from 6.2x to 2.8x.',
    good: ['Recognized Apex Consumer’s extensive distribution network and FMCG brand equity.', 'Noted the healthy 14.2% 3-year revenue CAGR and steady operating margins.'],
    warnPE: 'P/E of 38.4x is stretched against sector average 24.5x; ensure you model slower earnings growth if input costs surge.',
    missDebt: 'You completely overlooked the 1.45x Debt/Equity ratio! Interest coverage fell to 2.8x. If interest rates rise or wheat prices spike, earnings will be squeezed severely.',
    missFCF: 'Failed to discount Free Cash Flow against increasing debt interest obligations.',
    lessons: ['Lesson 5.2: Deconstructing Balance Sheet Debt & Solvency Ratios', 'Debt-to-Equity & Interest Coverage Ratios', 'Comparing Sector Multiples vs Growth Rates']
  };

  const NEWS = [ // draft's market briefing (demo content, not a live feed)
    { tag: 'RBI', title: 'RBI Maintains Repo Rate at 6.5%, Highlights Disciplined 4% Inflation Objective', body: 'Governor reiterates that real interest rates remain positive to encourage household financial savings while monitoring food inflation.' },
    { tag: 'Mutual funds', title: 'Monthly Mutual Fund SIP Inflows Surge to All-Time High of ₹24,200 Crore', body: 'Youth and first-time retail investors drive steady systematic investment growth across index funds and large-cap equity portfolios.' },
    { tag: 'SEBI', title: 'SEBI Mandates Stricter Derivative Risk Disclosures for Young Demat Account Holders', body: 'Regulatory frameworks emphasize that 9 out of 10 retail traders lose money in speculative F&O, urging youth to focus on long-term assets.' },
    { tag: 'Upcoming issue', title: 'Sovereign Gold Bond tranche', body: 'Central bank gold backed securities continue to provide tax-free capital gains on maturity alongside guaranteed 2.5% annual interest.', when: 'Opens in 6 days' }
  ];

  const SRS = [ // Smart Revision System sheets
    { t: 'The 50/30/20 Rule', d: 'Non-negotiable cashflow budgeting blueprint ensuring investments are made before discretionary spends.' },
    { t: 'Emergency Buffer', d: 'Must be parked in ultra-safe liquid instruments (Overnight / Liquid Funds) with zero equity market risk.' },
    { t: 'The Rule of 72', f: 'Years to Double ≈ 72 / Annual Interest Rate (%)', d: 'Mental math formula for exponential growth. At 12% CAGR, money doubles in 6 years. At 6%, it takes 12 years.' },
    { t: 'Compound vs Simple Interest', d: 'Compounding pays interest on accumulated interest over time. Time in the market matters more than timing.' },
    { t: 'Real Return', d: 'Any instrument returning less than inflation plus taxes permanently destroys your future purchasing power.' }
  ];

  const TESTIMONIALS = [ // client-supplied in the draft; confirm before launch
    { q: 'TO DIRECT helped me realize that a 7% FD isn\'t giving me 7% real growth once 6% inflation and taxes are deducted. Finn’s Socratic questions changed how I view money forever.', n: 'Aarav Sharma', r: 'Engineering Student', o: 'IIT Delhi' },
    { q: 'The misconception detection caught my bad habits immediately. I used to think cheap penny stocks were \'cheap.\' Now I understand market cap and index investing.', n: 'Pooja Varma', r: 'Junior Associate', o: 'Deloitte India' },
    { q: 'The ₹10,000 practice sandbox is brilliant. It won\'t let you gamble blindly. It forced me to balance debt and equity before I ever opened a real Demat account.', n: 'Rohan Nair', r: 'Final Year B.Com', o: 'Loyola College Chennai' }
  ];

  const PERSONAS = [
    { tag: 'Campus Ready', title: 'College Students', head: 'From stipend budgeting to debt-free graduation', pts: ['Master the 50/30/20 allocation with modest monthly allowances', 'Understand how credit score works before applying for cards', 'Learn the Rule of 72 and starting compounding early'] },
    { tag: 'Young Pros', title: 'First-Job Earners', head: 'Decode your CTC, salary slips, and emergency funds', pts: ['De-mystify EPF, NPS, tax regimes, and Section 80 deductions', 'Build a non-negotiable 6-month liquid emergency buffer', 'Automate monthly SIPs without impacting lifestyle flexibility'] },
    { tag: 'Evidence Driven', title: 'Aspiring Investors', head: 'Move past social media hype to structured evidence', pts: ['Practice with ₹10,000 virtual balance before risking savings', 'Understand market cycles, volatility, and diversification', 'Avoid 10 common retail investor psychological traps'] },
    { tag: 'Self Paced', title: 'Lifelong Learners', head: 'Solidify financial foundations at your own pace', pts: ['Zero pressure, zero aggressive sales pitches or brokers', 'Ask Finn conceptual questions with zero fear of judgment', 'Track certified evidence of comprehension and earn skill badges'] }
  ];

  const STAGES = [ // How it works · 6-stage continuum
    { t: 'Baseline Diagnostic', d: 'Take a rapid 5-question diagnostic to identify your baseline financial literacy and surface existing cognitive biases.', n: 'No test anxiety — just establishing your personalized starting score.', go: '#baseline' },
    { t: '7-Topic Progressive Curriculum', d: 'Work through bite-sized, jargon-free lessons that illustrate compounding, inflation math, and portfolio diversification.', n: 'Includes interactive calculators, formula breakdowns, and real-world worked examples.', go: '#curriculum' },
    { t: 'Misconception-Aware Concept Checks', d: 'Solve realistic financial scenarios. When you get a question wrong, our engine pinpoints the exact mental shortcut you took.', n: 'Detects "High Dividend = Guaranteed Return" and "Penny Stock = Cheap" traps.', go: '#app-quizzes' },
    { t: 'Deterministic Understanding Tracker', d: 'We track demonstrated understanding, not just video clicks. Earn verified mastery badges based on consistent reasoning.', n: 'Dynamic radar breakdown across Cashflow, Compounding, Risk, and Valuation.', go: '#app-profile' },
    { t: 'Socratic AI Tutoring with Finn', d: 'Finn intervenes when you struggle with a concept, prompting you with guided questions rather than handing you quick answers.', n: 'Rigorously constrained to syllabus. Zero speculative stock tips or predictions.', go: '#app-coach' },
    { t: '₹10,000 Portfolio Sandbox', d: 'Deploy capital across index funds, debt instruments, and gold with live concentration risk warnings.', n: 'Requires a written trade rationale to cultivate disciplined, intentional investor habits.', go: '#practice' }
  ];
  const COMPARE = [
    ['Core Philosophy', 'Learn before you invest (rewards understanding)', 'Trade immediately (rewards transaction volume)'],
    ['Assessment Engine', 'Misconception-aware diagnostics with cognitive feedback', 'Generic pass/fail quizzes or none at all'],
    ['AI Tutoring', 'Finn: Grounded Socratic coaching with anti-speculation guardrails', 'Hallucinating chatbots or automated stock buy alerts'],
    ['Simulation Sandbox', 'Virtual capital with concentration risk alerts and reflection prompts', 'Gamified day-trading games encouraging reckless leverage'],
    ['Monetization Model', '100% Educational integrity. Zero broker commissions or referrals', 'Order flow fees, margin interest, and broker affiliate commissions']
  ];

  const FINN_CAPS = [ // home · Finn capability carousel
    { t: 'Socratic Concept Checking', s: 'Guides your thinking rather than giving away quick answers', d: 'Finn asks probing questions that lead you to uncover how inflation erodes cash and why asset allocation protects your purchasing power over decades.', u: 'Should I put all my savings into an 8% fixed deposit?', f: 'An 8% FD is steady, but if annual retail inflation is 6%, what is your real purchasing power growth after taxes? Let us calculate the true net yield together.' },
    { t: 'Misconception Detection', s: 'Catches dangerous mental shortcuts before they cost you capital', d: 'Most beginners confuse high nominal dividend yields with guaranteed safety, or assume a ₹50 stock is cheaper than a ₹2,000 stock. Finn flags these biases in real time.', u: 'Stock A is only ₹40, so it has more room to grow than Stock B at ₹3,000, right?', f: 'Careful! Share price alone tells you nothing about company valuation or room to grow. You need to look at market capitalization and earnings capacity.' },
    { t: 'Anti-Speculation Guardrails', s: 'Zero speculative tips, zero pump-and-dump noise', d: 'Finn is rigorously constrained to academic financial concepts. You will never get speculative stock picks or unrealistic return claims—only sound, timeless financial literacy.', u: 'Which cryptocurrency or penny stock will 10x next week?', f: 'I do not predict market prices or recommend specific speculative bets. I can teach you the mechanics of volatility, risk-adjusted returns, and emergency buffers instead.' }
  ];
  const FEATURES = [ // home · pedagogical architecture
    { t: '7-Topic Progressive Curriculum', s: 'From financial curiosity to certified understanding', d: 'Master money essentials, compounding mathematics, inflation hedging, and asset allocation across bite-sized, verified modules before risking a single real rupee.', go: '#curriculum' },
    { t: 'Misconception Detection Engine', s: 'Track genuine comprehension over lucky guesses', d: 'Our evidence tracker evaluates your reasoning, detects recurring cognitive biases (like high yield = high guarantee), and prescribes targeted refresher drills.', go: '#how-it-works' },
    { t: '₹10,000 Realistic Practice Sandbox', s: 'Safe hands-on simulation with real market mechanics', d: 'Allocate a ₹10,000 virtual balance across index funds, bluechips, sovereign gold bonds, and fixed deposits with live concentration risk alerts.', go: '#practice' },
    { t: 'Socratic AI Tutor Finn', s: '24/7 personal guide trained strictly on verified finance syllabus', d: 'Finn helps you understand compounding, evaluates your risk profile, and debiases retail FOMO.', go: '#app-coach' }
  ];
  const FORK = [ // home · traditional vs TO DIRECT
    ['Where to start', 'Lost in scattered advice & noise', 'Personalised learning', 'Tailored to your pace & goals'],
    ['Hard to learn', 'Complex jargon & dry theory', 'Simple lectures', 'Bite-sized, visual, and jargon-free'],
    ['How to invest', 'Blind trial & error with real savings', 'Practical learning', 'Safe ₹10,000 practice sandbox'],
    ['Market hype', 'Chasing unverified tips & FOMO', 'Gamified experience', 'Quizzes, streaks, and badges'],
    ['High anxiety', 'Constant fear of losing capital', 'Builds confidence', 'Real clarity before investing']
  ];
  const JOURNEY = [ // home · learning progression (4 steps)
    { t: 'Start', h: 'Assess your current financial comfort level with zero test anxiety.', d: 'Establishes your personalized starting snapshot across cashflow, compounding, and risk.', pts: ['5-question diagnostic calibrating baseline score', 'Surface existing cognitive heuristics & biases', 'Personalized syllabus pacing calibrated'], ready: 'Baseline Diagnostic Ready', go: '#baseline' },
    { t: 'Learn', h: 'Master money, saving, inflation, and risk through short, scannable explanations.', d: 'Real-world analogies, Rule of 72 calculators, and transparent mathematical proof.', pts: ['7 progressive bite-sized visual curriculum topics', 'Mental math Rule of 72 doubling formulas', 'Real purchasing power vs nominal returns'], ready: 'Curriculum Catalog Ready', go: '#curriculum' },
    { t: 'Test', h: 'Scenario-based questions that test practical reasoning, not trivia memorization.', d: 'While you solve scenarios, the engine maps your answers to underlying concepts.', pts: ['Instant conceptual explanation on every attempt', 'Detection of repeated misconception patterns', 'Evidence logged to your Understanding Tracker'], ready: 'Interactive Session Ready', go: '#how-it-works' },
    { t: 'Practise', h: 'Deploy virtual capital across reviewed educational index funds, bonds, and cash.', d: 'Simulate real-world asset allocation and evaluate concentration risk safely.', pts: ['₹10,000 virtual balance with zero bank links', 'Automated concentration risk warning alerts', 'Required trade rationale reflection habit'], ready: 'Sandbox Environment Ready', go: '#practice' }
  ];

  const ADMIN = { // demo figures from the draft's admin portal
    stats: [['Active Cohort', '4,280', '+18% this month'], ['Diagnostic Avg', '74.2%', 'Baseline accuracy score'], ['Top Bias Surfaced', 'Money Illusion', '42% confused nominal with real'], ['Active Topics', '7 of 7 Live', '28 verified lessons']]
  };

  return { TOPICS, INSTRUMENTS, BADGES, BASELINE, TRACKS, GOALS, ADAPTIVE, QUIZ_SCORES, QUIZ_HISTORY, APEX, NEWS, SRS, TESTIMONIALS, PERSONAS, STAGES, COMPARE, FINN_CAPS, FEATURES, FORK, JOURNEY, ADMIN,
    CONTACT: { grievance: 'grievance@todirect.edu' } };
})();
