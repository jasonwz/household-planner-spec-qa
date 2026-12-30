// Overview and "What can we enjoy?".
'use strict';

(() => {
  const { esc, money } = App;
  const rowsOf = (plan, market) => plan.sample.markets[market].rows;

  // --- Facts shown with every result (RDY-05, RDY-07, RDY-02) ----------------

  function facts(plan) {
    const market = (key, label) => {
      const data = plan.sample.markets[key];
      const older = App.older(plan);
      const text = data.moneyRunsShortInYear
        ? `Runs short in ${data.moneyRunsShortInYear}, when ${esc(plan.people[older].name)} is ${data.agesThen[older]}`
        : 'The money lasts the whole plan';
      return `<div><dt>${label}</dt><dd data-testid="fact-${key}-market">${text}</dd></div>`;
    };
    const [a, b] = App.names(plan).map(esc);
    const life = plan.sample.lifeExpectancy;
    const ages = App.agesIn(plan, plan.lastYear);
    const chosen = plan.lastYear !== plan.sample.planLastYear;
    return `
      <dl class="facts">
        ${market('average', 'Average market')}
        ${market('poor', 'Poor market')}
        <div><dt>Life expectancy</dt><dd data-testid="fact-life-expectancy">About ${life[0]} for ${a} and ${life[1]} for ${b}</dd></div>
        <div><dt>The plan’s last year</dt>
          <dd data-testid="fact-last-year">${plan.lastYear}, at ${ages[0]} and ${ages[1]}
            <button type="button" class="linkish" data-action="last-year-open" data-testid="change-last-year" aria-expanded="${!!App.ui.lastYear}">Change</button>
            <small data-testid="fact-last-year-why">${chosen ? 'A year you chose.' : 'Later than life expectancy, because one of you may well live longer.'}</small></dd></div>
      </dl>
      ${lastYearPanel(plan)}`;
  }

  // The 2062 figures are the example given for Alex and Sam; they are not in the sample data.
  const EXAMPLE = { key: 'alex-sam', year: 2062, works: 83, alive: 42 };

  function lastYearResult(plan, year) {
    const earliest = plan.startYear + 5;
    if (!Number.isInteger(year) || year < earliest) return `<p class="warn">Choose ${earliest} or later.</p>`;
    if (year > plan.startYear + 99) return `<p class="warn">Choose ${plan.startYear + 99} or earlier.</p>`;
    const ages = App.agesIn(plan, year);
    const line = `<p>In ${year} you would be ${ages[0]} and ${ages[1]}.</p>`;
    if (plan.key === EXAMPLE.key && year === EXAMPLE.year) {
      return `${line}<p><strong data-testid="last-year-example">Works in ${EXAMPLE.works} of 100 simulated futures. There is a ${EXAMPLE.alive}% chance at least one of you is still alive then.</strong></p>`;
    }
    if (year === plan.sample.planLastYear) {
      return `${line}<p>This is the app’s own year: works in ${plan.sample.worksInOf100} of 100.</p>`;
    }
    return `${line}<p class="help">This mockup doesn’t recalculate.</p>`;
  }

  function lastYearPanel(plan) {
    if (!App.ui.lastYear) return '';
    const year = App.ui.lastYear.year;
    return `
      <div class="inline-panel" data-testid="last-year-panel">
        <label for="last-year">Plan to this year</label>
        <input id="last-year" class="year" type="number" value="${year}" data-input="last-year" data-testid="last-year-input">
        <div data-testid="last-year-result" id="last-year-result">${lastYearResult(plan, year)}</div>
        <div class="actions">
          <button type="button" class="primary" data-action="last-year-use" data-testid="last-year-use">Use this year</button>
          ${plan.lastYear !== plan.sample.planLastYear ? `<button type="button" data-action="last-year-reset" data-testid="last-year-reset">Use the app’s year (${plan.sample.planLastYear})</button>` : ''}
          <button type="button" class="quiet" data-action="last-year-open" data-testid="last-year-cancel">Cancel</button>
        </div>
      </div>`;
  }

  App.lastYearDefault = (plan) => (plan.key === EXAMPLE.key ? EXAMPLE.year : plan.lastYear);
  App.actions['last-year-open'] = () => {
    App.ui.lastYear = App.ui.lastYear ? null : { year: App.lastYearDefault(App.plan()) };
    App.render();
  };
  App.inputs['last-year'] = (input) => {
    App.ui.lastYear.year = Number(input.value);
    document.getElementById('last-year-result').innerHTML = lastYearResult(App.plan(), App.ui.lastYear.year);
  };
  App.actions['last-year-use'] = () => {
    const plan = App.plan();
    const year = App.ui.lastYear.year;
    if (!Number.isInteger(year) || year < plan.startYear + 5 || year > plan.startYear + 99) return;
    if (year !== plan.lastYear) App.setLastYear(plan, year);
    App.ui.lastYear = null;
    App.render();
  };
  App.actions['last-year-reset'] = () => {
    App.setLastYear(App.plan(), App.plan().sample.planLastYear);
    App.ui.lastYear = null;
    App.render();
  };
  App.setLastYear = (plan, year) => {
    plan.lastYear = year;
    plan.dirty = true;
  };
  App.facts = facts;

  // --- Overview --------------------------------------------------------------

  App.screens.overview = () => {
    const plan = App.plan();
    const { sample } = plan;
    const ready = sample.result === 'Ready';
    let answer = `<span data-testid="answer-result">${sample.result}</span>: works in ${sample.worksInOf100} of 100 simulated futures.`;
    let under = '';
    if (ready) {
      const first = sample.phases[0];
      const amount = App.pick(first.couldPlanFor[plan.pattern]);
      answer = `You could plan for <span data-testid="answer-amount">${money(amount)}</span> ${App.per()} through ${first.lastYear}.`;
      under = `<p data-testid="answer-odds"><strong class="ready-text">Ready:</strong> works in ${sample.worksInOf100} of 100 simulated futures. ${
        App.state.dollars === 'today' ? 'Baseline and lifestyle together, in today’s dollars.' : `Baseline and lifestyle together, in ${first.firstYear} dollars, rising with prices each year.`}</p>`;
    }
    const stocks = sample.ourPlan.savings.overallStockPercent;
    return `
      ${App.switches()}
      <section class="answer ${ready ? 'ready' : 'close'}" data-testid="answer">
        <h1 data-testid="screen-title">${answer}</h1>
        ${under}
      </section>
      ${App.firstLook(plan)}
      ${facts(plan)}
      <section class="panel" data-testid="balance-panel">
        <h2>Your savings over time</h2>
        ${App.legend([['Average market', 'var(--average)'], ['Poor market', 'var(--poor)', 'dashed'], ['Life expectancy', '#52636a', 'dotted']])}
        <div class="chart" data-chart="overview" data-testid="balance-chart"></div>
        <p class="help">${App.state.dollars === 'today' ? 'Today’s dollars' : 'Future dollars'}, at the end of each year. Ages below the years.${
          plan.dirty ? ' These are the sample figures, before your changes.' : ''}</p>
      </section>
      <div class="cards">
        <a class="card" href="#enjoy" data-testid="card-enjoy"><strong>What can we enjoy?</strong><span>${
          ready ? 'What you could plan for in each phase.' : 'Your result and the facts behind it.'}</span></a>
        <a class="card" href="#years/table" data-testid="card-years"><strong>Year by year</strong><span>Money in, money out and savings.</span></a>
      </div>
      <p class="help" data-testid="assumptions-used">Assumptions used: 2027 figures, before tax. Prices rise 3% a year and health costs 5%. Overall mix ${stocks}% stocks and ${100 - stocks}% bonds.
        <a href="#quick-start/about" data-testid="try-quick-start">Try the first-time path (Quick start)</a></p>`;
  };

  /** Life expectancy, the start and the year the money runs short, for any balance chart. */
  App.balanceMarks = (plan, market) => {
    const rows = rowsOf(plan, market);
    const life = plan.sample.lifeExpectancy;
    const marks = [{ year: rows[0].year, text: 'You are here', kind: 'now' }];
    plan.people.forEach((person, i) => {
      marks.push({ year: person.born + life[i], text: `${person.name} ${life[i]}`, kind: 'life' });
    });
    const short = plan.sample.markets[market].moneyRunsShortInYear;
    if (short) marks.push({ year: short, text: `Runs short ${short}`, kind: 'short' });
    return marks;
  };
  App.bands = (plan) => plan.sample.phases.map((p, i) => ({ name: App.phaseName(plan, i), from: p.firstYear, to: p.lastYear }));
  App.yearAxis = (rows) => ({
    years: rows.map((r) => r.year),
    ageText: (i) => `${rows[i].ages[0]}/${rows[i].ages[1]}`,
    tipTitle: (i) => `${rows[i].year}, ages ${rows[i].ages[0]} and ${rows[i].ages[1]}`,
  });

  App.charts.overview = (box) => {
    const plan = App.plan();
    const average = rowsOf(plan, 'average');
    const values = (market) => rowsOf(plan, market).map((r) => r.totalBalance[App.state.dollars]);
    // "Runs short" belongs to the poor market; the other marks are the same in both.
    App.drawChart(box, {
      testid: 'balance-chart',
      label: `Savings by year in an average and a poor market. In a poor market ${App.poorText(plan)}. The Year by year table has the figures.`,
      ...App.yearAxis(average),
      bands: App.bands(plan),
      marks: App.balanceMarks(plan, 'poor'),
      series: [
        { name: 'Average', color: '#257de0', values: values('average') },
        { name: 'Poor', color: '#f47230', values: values('poor'), dash: '7 3' },
      ],
    });
  };

  // --- What can we enjoy? ----------------------------------------------------

  const PATTERNS = [
    ['funAndComfort', 'Fun and comfort', 'Most while healthy, plus comfort and care later.'],
    ['funFirst', 'Fun first', 'As much as possible early.'],
    ['even', 'Even', 'The same extra throughout.'],
  ];

  function levels(plan) {
    const phases = plan.sample.phases;
    const future = App.state.dollars === 'future';
    const amounts = phases.map((p) => ({
      plan: App.pick(p.yourPlan), extra: App.pick(p.extra[plan.pattern]), could: App.pick(p.couldPlanFor[plan.pattern]),
    }));
    const max = App.axis(Math.max(...amounts.map((a) => a.could))).top;
    const percent = (value) => (value / max) * 100;
    const name = (i) => esc(App.phaseName(plan, i)); // Amounts and years stay the sample's.
    return `
      <div class="levels" data-testid="levels-chart" role="list">
        ${phases.map((phase, i) => {
          const a = amounts[i];
          const years = phase.lastYear - phase.firstYear + 1;
          const when = i === phases.length - 1 ? `from ${phase.firstYear}` : `${phase.firstYear}–${phase.lastYear}`;
          const ages = plan.people.map((person) => `${esc(person.name)} ${phase.firstYear - person.born}–${phase.lastYear - person.born}`).join(', ');
          return `
            <div class="level" role="listitem" style="--years:${years}" data-testid="phase-${i + 1}">
              <h3 data-testid="phase-${i + 1}-name">${name(i)}</h3>
              <p class="when">${when}<span>${ages}</span></p>
              <div class="bars" aria-hidden="true">
                <i class="yours" style="--p:${percent(a.plan)}%"></i>
                <i class="could" style="--p:${percent(a.could)}%"></i>
              </div>
              <dl>
                <dt>Your plan</dt><dd data-testid="phase-${i + 1}-your-plan">${money(a.plan)}</dd>
                <dt>You could plan for</dt><dd class="big" data-testid="phase-${i + 1}-could-plan">${money(a.could)}</dd>
                <dt>Extra</dt><dd data-testid="phase-${i + 1}-extra">+${money(a.extra)}</dd>
              </dl>
              ${future ? `<p class="help">In ${phase.firstYear}, rising with prices each year.</p>` : ''}
            </div>`;
        }).join('')}
      </div>`;
  }

  function alsoPaidFor(plan) {
    const rows = rowsOf(plan, 'average');
    const dollars = App.state.dollars;
    const car = rows.filter((r) => r.largeExpenses.today > 0);
    const home = plan.sample.ourPlan.homes;
    const carText = dollars === 'today'
      ? `A car, ${money(car[0].largeExpenses.today)} each time: ${App.list(car.map((r) => r.year))}.`
      : `A car: ${App.list(car.map((r) => `${money(r.largeExpenses.future)} in ${r.year}`))}.`;
    const carePerson = plan.sample.ourPlan.careDefault.split(' for ').at(-1);
    return `
      <section class="panel" data-testid="also-paid-for">
        <h2>Your plan also pays for</h2>
        <p class="help">On top of the amounts above, in ${rows[0].year}. These are yearly figures.</p>
        <dl class="facts">
          <div><dt>Mortgage</dt><dd data-testid="paid-mortgage">${home.mortgageMonthly ? `${money(home.mortgageMonthly)} a month to ${home.mortgageLastYear}` : 'None'}</dd></div>
          <div><dt>Health costs ${App.tag()}</dt><dd data-testid="paid-health">${money(rows[0].healthCost.today)} for the year</dd></div>
          <div><dt>Long-term care ${App.tag()}</dt><dd data-testid="paid-care">$0 this year<small>Assisted living for 3 years from age 85, for ${esc(carePerson)}.</small></dd></div>
          <div><dt>Large expenses</dt><dd data-testid="paid-large-expenses">${money(rows[0].largeExpenses[dollars])} this year<small>${carText}</small></dd></div>
          <div><dt>Tax</dt><dd data-testid="paid-tax">Not included yet<small>These sample figures are before tax.</small></dd></div>
        </dl>
      </section>`;
  }

  App.screens.enjoy = () => {
    const plan = App.plan();
    const { sample } = plan;
    const ready = sample.result === 'Ready';
    const head = App.screenHead('What can we enjoy?', App.switches());
    const status = `
      <p class="status-line ${ready ? 'ready' : 'close'}" data-testid="enjoy-status"><strong>${sample.result}:</strong> works in ${sample.worksInOf100} of 100 simulated futures.</p>`;
    const changed = plan.dirty ? '<p class="note" data-testid="stale-note">These are the sample figures, before your changes.</p>' : '';
    if (!ready) return `${head}${status}${changed}${facts(plan)}${App.firstLook(plan)}`;
    return `
      ${head}${status}${changed}
      <section class="panel" data-testid="phase-comparison">
        <h2>Your plan, and what you could plan for</h2>
        <p class="help" data-testid="amounts-explained">Baseline and lifestyle together, ${App.per()}, in ${App.state.dollars === 'today' ? 'today’s' : 'future'} dollars. Rounded estimates.</p>
        <fieldset>
          <legend>How should the extra be spread?</legend>
          <div class="choices">
            ${PATTERNS.map(([value, title, text]) => `
              <label class="choice"><input type="radio" name="pattern" value="${value}" data-change="pattern" data-testid="pattern-${value}"${plan.pattern === value ? ' checked' : ''}><span><strong>${title}</strong><span class="help">${text}</span></span></label>`).join('')}
          </div>
        </fieldset>
        ${App.legend([['Your plan', '#8b999d', 'block'], ['You could plan for', 'var(--average)', 'block']])}
        ${levels(plan)}
        <div class="actions">
          <a class="button primary" href="#plan/spending" data-testid="use-the-extra">Use the extra in our plan</a>
          <a class="button" href="#years/table" data-testid="enjoy-year-by-year">See year by year</a>
        </div>
      </section>
      ${alsoPaidFor(plan)}
      ${facts(plan)}
      ${App.firstLook(plan)}`;
  };

  App.changes.pattern = (input) => {
    App.plan().pattern = input.value; // The sample data has all three, so this needs no recalculation.
    App.render();
  };
})();
