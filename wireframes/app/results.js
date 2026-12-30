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
    const ages = App.agesIn(plan, plan.lastYear);
    const chosen = plan.lastYear !== plan.sample.planLastYear;
    return `
      <dl class="facts" data-testid="facts">
        ${market('average', 'Average market')}
        ${market('poor', 'Poor market')}
        <div><dt>The plan’s last year</dt>
          <dd data-testid="fact-last-year">We plan to ${plan.lastYear}, when you’d be ${ages[0]} and ${ages[1]}
            <button type="button" class="linkish" data-action="last-year-open" data-testid="change-last-year" aria-expanded="${!!App.ui.lastYear}">Change</button>
            ${chosen ? '<small data-testid="fact-last-year-why">A year you chose.</small>' : ''}</dd></div>
      </dl>
      ${lastYearPanel(plan)}`;
  }

  // The 2062 figures are the example given for Alex and Sam; they are not in the sample data.
  const EXAMPLE = { key: 'alex-sam', year: 2062, works: 83, longer: '4 in 10' };

  function lastYearResult(plan, year) {
    const earliest = plan.startYear + 5;
    if (!Number.isInteger(year) || year < earliest) return `<p class="warn">Choose ${earliest} or later.</p>`;
    if (year > plan.startYear + 99) return `<p class="warn">Choose ${plan.startYear + 99} or earlier.</p>`;
    const ages = App.agesIn(plan, year);
    const line = `<p>In ${year} you would be ${ages[0]} and ${ages[1]}.</p>`;
    if (plan.source === EXAMPLE.key && year === EXAMPLE.year) {
      return `${line}<p><strong data-testid="last-year-example">Works in ${EXAMPLE.works} of 100 simulated futures. About ${EXAMPLE.longer} couples your age would need their money to last longer.</strong></p>`;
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

  App.lastYearDefault = (plan) => (plan.source === EXAMPLE.key ? EXAMPLE.year : plan.lastYear);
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
      // The result is in the bar just above (NAV-04).
      under = `<p data-testid="answer-explained">Baseline and lifestyle together, in ${
        App.state.dollars === 'today' ? 'today’s dollars.' : `${first.firstYear} dollars, rising with prices each year.`} Health costs, cars and care are paid on top.</p>`;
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
      ${App.mainChartPanel(plan)}
      <div class="cards">
        <a class="card" href="#enjoy" data-testid="card-enjoy"><strong>What can we enjoy?</strong><span>${
          ready ? 'What you could plan for in each phase.' : 'Your result and the facts behind it.'}</span></a>
        <a class="card" href="#years/table" data-testid="card-years"><strong>Year by year</strong><span>Money in, money out and savings.</span></a>
      </div>
      <p class="help" data-testid="assumptions-used">Assumptions used: 2027 figures, before tax. Prices rise 3% a year and health costs 5%. Overall mix ${stocks}% stocks and ${100 - stocks}% bonds.
        <a href="#quick-start/about" data-testid="try-quick-start">Try the first-time path (Quick start)</a></p>`;
  };

  /** Today and the year the money runs short, for a chart of balances. */
  App.balanceMarks = (plan, market) => {
    const marks = [{ year: rowsOf(plan, market)[0].year, text: 'You are here', kind: 'now' }];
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

  /**
   * One sentence on what the amounts leave out and the plan already pays for (ENJ-01).
   * An item the plan never pays isn't mentioned (see Q-72). These sample figures have no tax.
   */
  function leftOut(plan) {
    const rows = rowsOf(plan, 'average');
    const dollars = App.state.dollars;
    const ours = plan.sample.ourPlan;
    const items = [];
    const { mortgageMonthly, mortgageLastYear } = ours.homes;
    if (mortgageMonthly) items.push(`the mortgage (${money(mortgageMonthly)} a month to ${mortgageLastYear})`);
    if (rows[0].healthCost.today) items.push(`health costs (${money(rows[0].healthCost[dollars])} in ${rows[0].year})`);
    for (const expense of ours.largeExpenses) {
      const name = esc(expense.name.toLowerCase());
      items.push(dollars === 'today'
        ? `a ${money(expense.amount)} ${name} in ${App.list(expense.years)}`
        : `a ${name} (${App.list(expense.years.map((year) => `${money(rows.find((r) => r.year === year).largeExpenses.future)} in ${year}`))})`);
    }
    const care = /from (\d+), for (.+)$/.exec(ours.careDefault);
    if (care) items.push(`care for ${esc(care[2])} from ${care[1]}`);
    if (!items.length) return '';
    const last = items.pop();
    const list = items.length ? `${items.join(', ')}${items.length > 1 ? ',' : ''} and ${last}` : last;
    return `These amounts leave out ${list}. Your plan already pays for them.`;
  }

  App.screens.enjoy = () => {
    const plan = App.plan();
    const ready = plan.sample.result === 'Ready';
    const head = App.screenHead('What can we enjoy?', App.switches());
    const changed = plan.dirty ? '<p class="note" data-testid="stale-note">These are the sample figures, before your changes.</p>' : '';
    // The result itself is in the bar just above (NAV-04).
    const top = `${head}${facts(plan)}${changed}`;
    if (!ready) return `${top}${App.firstLook(plan)}`;
    return `
      ${top}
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
        <p class="left-out"><span data-testid="left-out">${leftOut(plan)}</span> <a href="#years/table" data-testid="enjoy-year-by-year">See year by year</a></p>
        <div class="actions">
          <a class="button primary" href="#plan/spending" data-testid="use-the-extra">Use the extra in our plan</a>
        </div>
      </section>
      ${App.firstLook(plan)}`;
  };

  App.changes.pattern = (input) => {
    App.plan().pattern = input.value; // The sample data has all three, so this needs no recalculation.
    App.render();
  };
})();
