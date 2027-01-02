// Shared by every screen: sample data, state, formatting and small building blocks.
// Results are only ever read from the sample data. Nothing here simulates or solves anything.
// The one exception is the estimate of the cash from a home sale (CAL-37).
'use strict';

const App = (window.App = {
  screens: {}, // name -> () => html
  actions: {}, // data-action -> (element) => void, on click
  changes: {}, // data-change -> (element) => void, on change
  inputs: {}, // data-input -> (element) => void, while typing or sliding
  charts: {}, // data-chart -> (element) => void, drawn after the screen is in the page
});

// --- Text and numbers --------------------------------------------------------

App.esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
App.money = (n) => `${Math.round(n) < 0 ? '−' : ''}$${Math.abs(Math.round(n)).toLocaleString('en-US')}`;
App.short = (n) =>
  n >= 1e6 ? `$${+(n / 1e6).toFixed(1)}M` : n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${Math.round(n)}`;
App.sum = (list) => list.reduce((a, b) => a + b, 0);
App.list = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);

App.PRESETS = [['conservative', 'Conservative', 30], ['balanced', 'Balanced', 50], ['moderate', 'Moderate', 60], ['aggressive', 'Aggressive', 80]];
App.mixName = (stock) => {
  const preset = App.PRESETS.find(([, , share]) => share === stock);
  return preset ? `${preset[1]}, ${stock}% stocks` : `${stock}% stocks`;
};
App.TAX_TYPES = { cash: 'Cash', taxable: 'Taxable', preTax: 'Pre-tax', roth: 'Roth', hsa: 'HSA' };

// --- Building the two sample households --------------------------------------

function makePlan(sample) {
  const rows = sample.markets.average.rows;
  const names = sample.name.split(' and ');
  const born = rows[0].ages.map((age) => rows[0].year - age);
  const ours = sample.ourPlan;
  let nextId = 1;
  const id = (prefix) => `${prefix}${nextId++}`;

  const savings = ours.savings.items.map((item) => {
    const owner = names.findIndex((name) => item.item.startsWith(`${name}'s`));
    const text = item.item.toLowerCase();
    const type = text.includes('cash') ? 'cash' : text.includes('taxable') ? 'taxable' :
      text.includes('roth') ? 'roth' : text.includes('hsa') ? 'hsa' : 'preTax';
    return {
      id: id('a'), name: item.item, owner: owner < 0 ? 'joint' : owner, type, balance: item.balance,
      stock: item.stockPercent, mixEstimated: false, include: true,
      planType: text.includes('employer') ? 'employerPlan' : 'ira', left55: true,
      // Cost basis comes from PRD section 12.
      costBasis: type === 'taxable' ? (names[0] === 'Alex' ? 60 : 50) : null,
    };
  });

  const goals = ours.goals.map((item) => ({
    id: id('e'), name: item.name, amount: item.amount, label: item.label, first: item.years[0],
    every: item.years.length > 1 ? item.years[1] - item.years[0] : null,
    last: item.years.length > 1 ? item.years.at(-1) : null, on: true,
  }));

  const carePerson = Math.max(0, names.findIndex((name) => ours.careDefault.endsWith(name)));

  return {
    sample,
    key: names.join('-').toLowerCase(),
    source: names.join('-').toLowerCase(), // whose sample figures these are
    sampleId: names.join('-').toLowerCase(), // set while it is one of the samples
    isNew: false, // made with "New household": its results are Alex and Sam's
    updated: 'Dec 29, 2026',
    name: sample.name,
    startYear: sample.planStartYear,
    retirementYear: sample.retirementYear,
    lastYear: sample.planLastYear,
    dirty: false,
    pattern: 'funAndComfort',
    people: names.map((name, i) => ({
      name, born: born[i], lifeTable: 'average', benefit: ours.socialSecurityMonthlyAt67[i], claim: 67,
    })),
    phases: sample.phases.map((phase, i) => ({
      id: id('f'), from: i, name: phase.name, last: i === sample.phases.length - 1 ? null : phase.lastYear,
      baseline: phase.baselineYearly, lifestyle: phase.lifestyleYearly, estimated: { baseline: false, lifestyle: false },
    })),
    savings,
    goals,
    homes: [{
      id: id('h'), name: 'Our home', kind: 'main', value: ours.homes.value, payment: ours.homes.mortgageMonthly,
      firstYear: null, lastYear: ours.homes.mortgageLastYear, saleYear: null, loanBalance: null,
    }],
    income: [],
    health: { total: ours.healthCostFirstYear, before65: [null, null], from65: [null, null] },
    // One entry for each partner; only the younger one's is on by default (SET-13).
    care: names.map((_, i) => ({
      on: i === carePerson, type: 'assistedLiving', state: '', ownCost: null,
      years: ours.care.lastYear - ours.care.firstYear + 1, confirmed: false,
    })),
    legacy: { amount: ours.legacy, countHome: false, confirmed: false },
    nextId: () => id('n'),
  };
}

// The three samples (SET-16). Morgan and Casey have no figures in this mockup, only what the list shows.
App.SAMPLES = ['alex-sam', 'jordan-lee', 'morgan-casey'];
App.makeSample = (id) => {
  if (id === 'morgan-casey') {
    return { key: id, sampleId: id, stub: true, name: 'Morgan and Casey', retirementYear: 2030, updated: 'Dec 29, 2026', result: 'Not yet', successRate: 71 };
  }
  return makePlan(window.SAMPLE_DATA.households.find((h) => h.name.split(' and ').join('-').toLowerCase() === id));
};
App.households = Object.fromEntries(App.SAMPLES.map(App.makeSample).map((plan) => [plan.key, plan]));

const asked = new URLSearchParams(location.search).get('household');
App.state = {
  household: App.households[asked] && !App.households[asked].stub ? asked : App.SAMPLES[0],
  period: 'yearly', // ENJ-08: yearly is the default everywhere
  dollars: 'today',
  market: 'poor', // ENJ-07: opens on Poor, and keeps its setting from screen to screen
  unit: 'yearly', // the unit for typing spending amounts
};
App.ui = {}; // open panels and selections

App.plan = () => App.households[App.state.household];

// --- Small helpers about a plan ----------------------------------------------

App.older = (plan) => (plan.people[0].born <= plan.people[1].born ? 0 : 1);
App.agesIn = (plan, year) => plan.people.map((person) => year - person.born);
App.names = (plan) => plan.people.map((person) => person.name);

/** First and last year of each phase, and whether any of it falls inside the plan (SET-06). */
App.spans = (plan) =>
  plan.phases.map((phase, i) => {
    const first = i === 0 ? plan.retirementYear : Math.max(plan.retirementYear, plan.phases[i - 1].last + 1);
    const last = phase.last ?? plan.lastYear;
    return { phase, index: i, first, last: Math.min(last, plan.lastYear), inside: first <= Math.min(last, plan.lastYear) };
  });

/** A later phase is still estimated, and follows the first, until one of its amounts is typed (SET-04). */
App.follows = (phase) => ['baseline', 'lifestyle'].every((kind) => phase[kind] === null || phase.estimated[kind]);

/** The name to show for a phase of the sample figures, so that a rename shows everywhere. */
App.phaseName = (plan, i) => plan.phases.find((phase) => phase.from === i)?.name ?? plan.sample.phases[i].name;

// --- Results: whose figures a screen shows -----------------------------------

let reference;
/**
 * The household as results screens show it. A new household has no figures of its own, so it shows
 * Alex and Sam's, with their names, phase names, ages and years.
 */
App.results = (plan = App.plan()) => (plan.isNew ? (reference ??= App.makeSample(App.SAMPLES[0])) : plan);

/** Whether what was entered differs from what the figures were made from. */
App.edited = (plan) => plan.dirty || App.assumptionsChanged();

/** What a results screen says first when its figures aren't quite this household's. */
App.resultsNote = (plan = App.plan()) => {
  if (plan.isNew) {
    return '<p class="sample-note" data-testid="new-household-note">These results are Alex and Sam’s, not yours. This mockup doesn’t recalculate.</p>';
  }
  return App.edited(plan) ? '<p class="sample-note" data-testid="stale-note">Sample results, before your changes. This mockup doesn’t recalculate.</p>' : '';
};

/**
 * The words on screen for a result (RDY-01), with their own set for a couple who have already retired.
 * The sample figures keep their values: only what is shown changes.
 */
App.resultText = (result, plan = App.plan()) => {
  const words = plan.retirementYear < plan.startYear
    ? { Ready: 'On track', Close: 'Almost on track', 'Not yet': 'Off track' }
    : { Close: 'Almost ready' };
  return words[result] ?? result;
};
App.verdictClass = (result) => ({ Ready: 'ready', Close: 'close', 'Not yet': 'notyet' })[result] ?? 'close';
App.verdictMark = (result) => `<span aria-hidden="true">${result === 'Ready' ? '●' : '◐'}</span>`;

/** Section 1: "over 99%" instead of 100%, because 100% sounds like a guarantee. */
App.rate = (percent) => (percent >= 100 ? 'over 99%' : `${percent}%`);

App.SAFE = 'Your savings last the whole plan, even in a poor market.';

/** What happens to savings in one market (RDY-07), for the older spouse. */
App.marketSentence = (plan, key) => {
  const market = plan.sample.markets[key];
  if (!market.moneyRunsShortInYear) return 'savings last the whole plan.';
  if (market.moneyRunsShortInYear === plan.sample.planLastYear) return 'savings run out in the plan’s last year.';
  const older = App.older(plan);
  return `savings run out when ${App.esc(plan.people[older].name)} is about ${market.agesThen[older]}. The plan goes to ${plan.sample.agesInLastYear[older]}.`;
};
/** The one line of the result bar. */
App.poorLine = (plan) => (plan.sample.result === 'Ready' ? App.SAFE : `Poor market: ${App.marketSentence(plan, 'poor')}`);

/** The odds for baseline alone, shown for information and hidden when they would repeat the result (RDY-01). */
App.essentials = (plan) => {
  const same = plan.phases.every((phase) => !phase.lifestyle) && !plan.legacy.amount &&
    !plan.goals.some((goal) => goal.on && goal.label === 'lifestyle');
  return same ? '' : `<p data-testid="must-haves"><span class="label">Essentials are fully covered in</span> <strong class="value">${App.rate(plan.sample.essentialsPercent)}</strong> <span class="detail">of simulations.</span></p>`;
};

/** ENJ-07: the steady return behind a market, beside its switch. */
App.steadyReturn = (plan, key) => `${plan.sample.markets[key].steadyReturnPercent}% a year, before inflation`;

// --- Checks and estimates on what was entered --------------------------------

App.savingsTotal = (plan) => App.sum(plan.savings.filter((a) => a.include).map((a) => a.balance ?? 0));

/** SET-15: a plain question about a likely typing mistake. It never blocks saving. */
App.entryCheck = (plan, what, amount, unit = '') => {
  const total = App.savingsTotal(plan);
  if (!total || !(amount > (total * App.setting('entryCheck')) / 100)) return '';
  return `${App.esc(what)}: ${App.money(amount)}${unit} is ${Math.round((amount / total) * 100)}% of your investments. Is that right?`;
};

/** CAL-37: the cash a planned sale brings, step by step. null when there isn't enough to work it out. */
App.homeSale = (plan, home) => {
  const years = home.saleYear - plan.startYear;
  if (!home.saleYear || !(home.value >= 0) || home.value === null || years < 0) return null;
  const rise = (1 + App.setting('generalInflation') / 100) ** years;
  const costs = App.setting('homeSellingCost');
  const price = home.value * rise;
  const net = price * (1 - costs / 100);
  // The loan stays at today's balance, and is gone once the last payment has been made.
  const mortgage = home.payment > 0;
  const paidOff = mortgage && home.saleYear > home.lastYear;
  if (mortgage && !paidOff && (home.loanBalance === null || home.loanBalance === undefined)) return null;
  const loan = mortgage && !paidOff ? home.loanBalance : 0;
  const cash = Math.max(0, net - loan);
  return {
    value: home.value, years, costs, mortgage, paidOff, loan,
    price: Math.round(price), fees: Math.round(price) - Math.round(net), cash: Math.round(cash), today: Math.round(cash / rise),
  };
};
/** "about $658,000, or $490,000 in today's dollars" */
App.saleText = (sale) => {
  const round = (n) => App.money(Math.round(n / 1000) * 1000);
  return `about ${round(sale.cash)}, or ${round(sale.today)} in today’s dollars`;
};

/** The amount the switches ask for, from an object with monthlyToday, yearlyFuture and so on. */
App.pick = (values, period = App.state.period, dollars = App.state.dollars) =>
  values[`${period}${dollars === 'today' ? 'Today' : 'Future'}`];
App.per = (period = App.state.period) => (period === 'monthly' ? 'a month' : 'a year');

// --- Building blocks ---------------------------------------------------------

App.tag = (text = 'estimated', testid = '') =>
  `<span class="tag"${testid ? ` data-testid="${testid}"` : ''}>${text}</span>`;

App.segment = (name, label, options, current) =>
  `<div class="segment" role="group" aria-label="${label}">${options
    .map(([value, text, off]) =>
      `<button type="button" data-action="${name}" data-value="${value}" data-testid="${name}-${value}" aria-pressed="${value === current}"${off ? ' disabled' : ''}>${text}</button>`)
    .join('')}</div>`;

/** The two result switches (ENJ-08). Charts and the yearly table are always yearly, so they have only the second. */
App.dollarSwitch = () =>
  App.segment('dollars', 'Today’s or future dollars', [['today', 'Today’s dollars'], ['future', 'Future dollars']], App.state.dollars);
App.switches = () => `
  <div class="switches">
    ${App.segment('period', 'Monthly or yearly amounts', [['monthly', 'Monthly'], ['yearly', 'Yearly']], App.state.period)}
    ${App.dollarSwitch()}
  </div>`;

App.screenHead = (title, extra = '') => `<div class="screen-head"><h1 data-testid="screen-title">${title}</h1>${extra}</div>`;

App.firstLook = (plan) => `<p class="first-look" data-testid="first-look-label">Doesn’t include income tax or health subsidies yet, so the real success rate is likely lower.${
  plan.fromQuickStart ? ' Add your details to sharpen this.' : ''}</p>`;
