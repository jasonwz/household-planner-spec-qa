// Shared by every screen: sample data, state, formatting and small building blocks.
// Results are only ever read from the sample data. Nothing here simulates or solves anything.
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
App.money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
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
  const retirementYear = rows[0].year;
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

  const expenses = ours.largeExpenses.map((item) => ({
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
    updated: 'Dec 29, 2026',
    name: sample.name,
    startYear: retirementYear,
    retirementYear,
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
    expenses,
    homes: [{
      id: id('h'), name: 'Our home', kind: 'main', value: ours.homes.value, payment: ours.homes.mortgageMonthly,
      firstYear: null, lastYear: ours.homes.mortgageLastYear, saleYear: null, netCash: null, firstOwned: null,
    }],
    income: [],
    health: { total: ours.healthCostFirstYear, before65: [null, null], from65: [null, null] },
    care: { on: true, type: 'assistedLiving', person: carePerson, age: 85, years: 3, confirmed: false },
    legacy: { amount: ours.legacy, countHome: false, confirmed: false },
    nextId: () => id('n'),
  };
}

// The three samples (SET-16). Morgan and Casey have no figures in this mockup, only what the list shows.
App.SAMPLES = ['alex-sam', 'jordan-lee', 'morgan-casey'];
App.makeSample = (id) => {
  if (id === 'morgan-casey') {
    return { key: id, sampleId: id, stub: true, name: 'Morgan and Casey', retirementYear: 2030, updated: 'Dec 29, 2026', result: 'Not yet', worksInOf100: 71 };
  }
  return makePlan(window.SAMPLE_DATA.households.find((h) => h.name.split(' and ').join('-').toLowerCase() === id));
};
App.households = Object.fromEntries(App.SAMPLES.map(App.makeSample).map((plan) => [plan.key, plan]));

const asked = new URLSearchParams(location.search).get('household');
App.state = {
  household: App.households[asked] && !App.households[asked].stub ? asked : App.SAMPLES[0],
  period: 'monthly', // ENJ-08: monthly on the lifestyle screens
  dollars: 'today',
  market: 'average',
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

App.poorText = (plan) => {
  const market = plan.sample.markets.poor;
  if (!market.moneyRunsShortInYear) return 'the money lasts the whole plan';
  const older = App.older(plan);
  return `runs short in ${market.moneyRunsShortInYear}, when ${App.esc(plan.people[older].name)} is ${market.agesThen[older]}`;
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

/** The two result switches (ENJ-08). A screen says which ones its sample figures can't support. */
App.switches = ({ monthlyOff = false, futureOff = false, note = '' } = {}) => `
  <div class="switch-row">
    <div class="switches">
      ${App.segment('period', 'Monthly or yearly amounts', [['monthly', 'Monthly', monthlyOff], ['yearly', 'Yearly']], monthlyOff ? 'yearly' : App.state.period)}
      ${App.segment('dollars', 'Today’s or future dollars', [['today', 'Today’s dollars'], ['future', 'Future dollars', futureOff]], futureOff ? 'today' : App.state.dollars)}
    </div>
    ${note ? `<p class="help" data-testid="switch-note">${note}</p>` : ''}
  </div>`;

App.screenHead = (title, extra = '') => `<div class="screen-head"><h1 data-testid="screen-title">${title}</h1>${extra}</div>`;

App.firstLook = (plan) => `<p class="first-look" data-testid="first-look-label">First look: before tax and health subsidies, likely too high.${
  plan.fromQuickStart ? ' Add your details to sharpen this.' : ''}</p>`;
