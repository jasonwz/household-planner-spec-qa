// What if? and Year by year.
'use strict';

(() => {
  const { esc, money } = App;

  // --- What if? (CMP-01 to CMP-05) ---------------------------------------------

  const DATA = window.SAMPLE_DATA.whatIfAlexAndSamRetireLater;
  const STOPS = DATA.map((entry) => entry.retirementYear);
  const HAS_STOPS = 'alex-sam'; // the household with figures for other retirement years

  /** Every input, in the three groups of CMP-02. */
  function inputs(plan) {
    const list = [];
    const add = (group, key, label, original, min, max, step, format, apply, more = {}) =>
      list.push({ group, key, label, original, min: Math.min(min, original), max: Math.max(max, original), step, format, apply, ...more });
    const year = (v) => String(v);

    const stops = plan.source === HAS_STOPS;
    add('timing', 'retire', 'Retirement year', plan.retirementYear, stops ? STOPS[0] : plan.startYear,
      stops ? STOPS.at(-1) : plan.startYear + App.setting('workingYears'), 1, year, (v) => { plan.retirementYear = v; }, { stops });
    add('timing', 'lastYear', 'The plan’s last year', plan.lastYear, 2045, 2080, 1, year, (v) => { plan.lastYear = v; });

    // Spending is a small table, without sliders. A still-estimated phase follows the first (SET-04).
    plan.phases.forEach((phase, i) => {
      for (const [kind, name] of [['baseline', 'Baseline'], ['lifestyle', 'Lifestyle']]) {
        list.push({
          group: 'table', key: `${kind}-${phase.id}`, label: `${name}, ${phase.name}`, original: phase[kind] ?? 0, format: money, phase, kind,
          follows: i > 0 && App.follows(phase) ? `${kind}-${plan.phases[0].id}` : null,
          apply: (v, typed) => {
            phase[kind] = v;
            if (typed) phase.estimated[kind] = false;
          },
        });
      }
    });

    for (const goal of plan.goals.filter((g) => g.on)) {
      add(`goal-${goal.id}`, `expense-${goal.id}`, `${goal.name}: amount each time`, goal.amount,
        App.setting('goalMinimum'), Math.max(100000, goal.amount * 2), 1000, money, (v) => { goal.amount = v; });
      add(`goal-${goal.id}`, `expense-first-${goal.id}`, `${goal.name}: first year`, goal.first,
        plan.startYear, goal.every ? goal.last ?? plan.lastYear : plan.startYear + 30, 1, year, (v) => { goal.first = v; });
    }
    const younger = 1 - App.older(plan);
    plan.people.forEach((person, i) => {
      const care = plan.care[i];
      add('care', i === younger ? 'care' : 'care-other', `${person.name}’s long-term care`, care.on ? care.years : 0, 0, 8, 1,
        (v) => (v ? `${v} ${v === 1 ? 'year' : 'years'} from ${care.age}` : 'None'),
        (v) => { care.on = v > 0; if (v) care.years = v; }, { person: i, age: care.age });
    });
    add('legacy', 'legacy', 'What you leave behind', plan.legacy.amount, 0, 1000000, 25000, money, (v) => { plan.legacy.amount = v; });

    add('income', 'mix', 'Overall investment mix', App.overallMix(plan).stocks, 30, 80, 5, (v) => `${v}% stocks`,
      (v) => {
        for (const a of plan.savings) if (a.type !== 'cash') Object.assign(a, { stock: v, mixEstimated: false });
        plan.savingsChanged = true;
      });
    plan.people.forEach((person, i) => {
      add('income', `claim-${i}`, `${person.name} claims Social Security at`, person.claim, 62, 70, 1, year, (v) => { person.claim = v; });
    });
    const home = plan.homes[0];
    if (home) {
      const none = plan.startYear - 1;
      add('income', 'sale', 'Home sale', home.saleYear ?? none, none, 2055, 1, (v) => (v === none ? 'No sale' : String(v)),
        (v) => { home.saleYear = v === none ? null : v; }, { none, home });
      // Asked only when a sale is planned and there is a mortgage (SET-11).
      list.push({
        group: 'income', key: 'loan', label: 'Loan balance today', typed: true, original: home.loanBalance, home,
        format: (v) => (v === null ? '—' : money(v)), apply: (v) => { home.loanBalance = v; },
      });
    }
    return list;
  }

  const overrides = () => (App.ui.whatIf ??= {});
  // The other amount of a phase that was following, held where it was when the couple typed in that phase.
  const held = () => (App.ui.whatIfHeld ??= {});
  const adjustedValue = (input) =>
    overrides()[input.key] ?? held()[input.key] ?? (input.follows ? overrides()[input.follows] : undefined) ?? input.original;
  const isChanged = (input) => adjustedValue(input) !== input.original;
  const valueOf = (list, key) => {
    const input = list.find((i) => i.key === key);
    return input && adjustedValue(input);
  };

  // --- What if?: the results, all read from the sample file ----------------------

  const older = (plan) => App.older(plan);

  /** The household's own sample figures. */
  function originalResults(plan) {
    const { sample } = plan;
    const out = (key) => {
      const market = sample.markets[key];
      return market.moneyRunsShortInYear ? { year: market.moneyRunsShortInYear, ages: market.agesThen } : null;
    };
    const balances = (key) => sample.markets[key].rows.map((row) => row.totalBalance.today);
    return {
      retirementYear: sample.markets.average.rows[0].year, result: sample.result, rate: sample.worksInOf100,
      average: out('average'), poor: out('poor'),
      extra: sample.result === 'Ready' ? sample.phases[0].extra[plan.pattern].yearlyToday : 0,
      balances: { average: balances('average'), poor: balances('poor') },
    };
  }

  /** One entry of the file, for another retirement year or for using all the extra. */
  function entryResults(plan, entry, retirementYear) {
    const rows = plan.sample.markets.average.rows;
    // The file gives no run-out year for the average market, so it is read off the balances.
    const empty = entry.averageBalanceTodayByYear.indexOf(0);
    return {
      retirementYear, result: entry.result, rate: entry.worksInOf100,
      average: empty < 0 ? null : { year: rows[empty].year, ages: rows[empty].ages },
      poor: entry.poorMarketRunsShortInYear ? { year: entry.poorMarketRunsShortInYear, ages: entry.poorMarketAgesThen } : null,
      extra: entry.extraPerYearInFirstPhase,
      balances: { average: entry.averageBalanceTodayByYear, poor: entry.poorBalanceTodayByYear },
    };
  }

  function adjustedResults(plan) {
    const original = originalResults(plan);
    if (App.ui.whatIfUsed) return entryResults(plan, plan.sample.usingAllTheExtra[App.ui.whatIfUsed], original.retirementYear);
    const year = overrides().retire;
    if (plan.source !== HAS_STOPS || year === undefined || year === original.retirementYear) return original;
    return entryResults(plan, DATA.find((e) => e.retirementYear === year), year);
  }

  function keyNumbers(plan) {
    const a = originalResults(plan);
    const b = adjustedResults(plan);
    const market = (out) => (out ? `Savings run out at about ${out.ages[older(plan)]}` : 'Savings last the whole plan');
    const rows = [
      ['result', 'Result', a.result, b.result],
      ['works', 'Success rate', `${a.rate}%`, `${b.rate}%`],
      ['average', 'Average market', market(a.average), market(b.average)],
      ['poor', 'Poor market', market(a.poor), market(b.poor)],
      ['extra', 'Extra a year, first phase', money(a.extra), money(b.extra)],
    ];
    const runsOut = [a, b].some((r) => r.average || r.poor);
    return `
      <table class="compare" data-testid="key-numbers">
        <thead><tr><td></td><th scope="col">Original</th><th scope="col">Adjusted</th></tr></thead>
        <tbody>${rows.map(([key, label, before, after]) => `
          <tr class="${before === after ? '' : 'changed'}" data-testid="compare-${key}">
            <th scope="row">${label}</th>
            <td data-testid="compare-${key}-original">${before}</td>
            <td data-testid="compare-${key}-adjusted">${after}</td>
          </tr>`).join('')}
        </tbody>
      </table>
      ${runsOut ? `<p class="help" data-testid="compare-plan-age">The plan goes to ${plan.sample.agesInLastYear[older(plan)]}.</p>` : ''}`;
  }

  /** Changes the results don't reflect. */
  const unsupported = (list) => list.filter((input) =>
    !(input.stops && input.key === 'retire') && adjustedValue(input) !== (App.ui.whatIfExpected?.[input.key] ?? input.original));

  /** One short line, so that the results keep their height while they stay in view. */
  const whatIfNote = (list) => (unsupported(list).length
    ? '<p class="note" data-testid="whatif-note">Not recalculated in this mockup.</p>'
    : '');

  // --- What if?: the spending table ---------------------------------------------

  const timed = (plan) => App.spans({
    ...plan, retirementYear: overrides().retire ?? plan.retirementYear, lastYear: overrides().lastYear ?? plan.lastYear,
  });
  const amount = (v) => App.shownAmount(v).toLocaleString('en-US');
  const inTable = (list, phase) => list.filter((input) => input.phase === phase);
  const originalNote = (input) => (isChanged(input) ? `Original $${amount(input.original)}` : '');
  const tableTotal = (list, phase) => {
    const own = inTable(list, phase);
    const now = App.sum(own.map((i) => App.shownAmount(adjustedValue(i))));
    const before = App.sum(own.map((i) => App.shownAmount(i.original)));
    return `${money(now)}<small class="was">${now === before ? '' : `Original ${money(before)}`}</small>`;
  };

  function spendingInputs(plan, list) {
    return App.spendTable({
      plan,
      spans: timed(plan),
      prefix: 'whatif-',
      changed: (s) => inTable(list, s.phase).some(isChanged),
      cell: (s, i, kind, label) => {
        const input = inTable(list, s.phase).find((x) => x.kind === kind);
        return `
          <span class="money-box">$<input type="text" inputmode="numeric" class="money${isChanged(input) ? ' changed' : ''}" data-change="whatif-spend" data-key="${input.key}" data-testid="whatif-${kind}-${i + 1}"
            aria-label="Adjusted ${label} in ${esc(s.phase.name)}, ${App.per(App.state.unit)}" value="${amount(adjustedValue(input))}"></span>
          <small class="was" data-was="${input.key}" data-testid="whatif-${kind}-${i + 1}-original">${originalNote(input)}</small>`;
      },
      total: (s) => tableTotal(list, s.phase),
    });
  }

  App.changes['whatif-spend'] = (box) => {
    const plan = App.results();
    const list = inputs(plan);
    const input = list.find((i) => i.key === box.dataset.key);
    const typed = App.readAmount(box.value);
    const error = document.getElementById('spend-error');
    if (typed === null || Number.isNaN(typed)) {
      error.textContent = 'Type a whole number of dollars. $0 is fine.';
      box.value = amount(adjustedValue(input));
      return;
    }
    error.textContent = '';
    // Typing back what is shown for the original means the original, whatever the rounding by month.
    const value = typed === App.shownAmount(input.original) ? input.original : typed * (App.state.unit === 'monthly' ? 12 : 1);
    if (input.follows) {
      // Typing in a phase stops it following. Its other amount stays where it was.
      for (const other of inTable(list, input.phase)) {
        if (other !== input && !(other.key in overrides())) held()[other.key] = adjustedValue(other);
      }
      overrides()[input.key] = value;
    } else if (value === input.original) delete overrides()[input.key];
    else overrides()[input.key] = value;
    refreshTable(plan, list);
  };

  /** Updates the table in place, so that moving to the next box isn't interrupted. */
  function refreshTable(plan, list) {
    const table = document.querySelector('[data-testid="whatif-spending-table"]');
    timed(plan).forEach((s, i) => {
      table.querySelector(`[data-testid="whatif-spend-head-${i + 1}"] small`).innerHTML = App.phaseYears(plan, s);
      table.querySelector(`[data-total="${i}"]`).innerHTML = tableTotal(list, s.phase);
      document.querySelector(`[data-testid="whatif-spend-phase-${i + 1}"]`).classList.toggle('has-change', inTable(list, s.phase).some(isChanged));
    });
    for (const input of list.filter((i) => i.group === 'table')) {
      const box = table.querySelector(`input[data-key="${input.key}"]`);
      box.value = amount(adjustedValue(input));
      box.classList.toggle('changed', isChanged(input));
      table.querySelector(`[data-was="${input.key}"]`).textContent = originalNote(input);
    }
    document.getElementById('whatif-note').innerHTML = whatIfNote(list);
  }

  // --- What if?: the screen -------------------------------------------------------

  const line = (input) => {
    const value = adjustedValue(input);
    const changed = isChanged(input);
    let control;
    if (input.typed) {
      control = `<span class="money-box">$<input type="text" inputmode="numeric" class="money" data-change="whatif-loan" data-testid="adjust-${input.key}-input"
        aria-label="Adjusted ${esc(input.label)}" value="${value === null ? '' : value.toLocaleString('en-US')}"></span>`;
    } else {
      // The retirement slider moves through the years that have sample figures.
      const range = input.stops && input.key === 'retire'
        ? `min="0" max="${STOPS.length - 1}" step="1" value="${Math.max(0, STOPS.indexOf(value))}"`
        : `min="${input.min}" max="${input.max}" step="${input.step}" value="${value}"`;
      control = `<input type="range" ${range} data-input="whatif" data-key="${input.key}" data-testid="adjust-${input.key}-slider" aria-label="Adjusted ${esc(input.label)}" aria-valuetext="${input.format(value)}">`;
    }
    return `
      <li class="adjust${changed ? ' changed' : ''}" data-line="${input.key}" data-testid="adjust-${input.key}">
        <span class="label">${esc(input.label)}<span class="tag"${changed ? '' : ' hidden'} data-changed>changed</span></span>
        <span class="original" data-testid="adjust-${input.key}-original"><small>Original</small>${input.format(input.original)}</span>
        <span class="adjusted" data-testid="adjust-${input.key}-adjusted"><small>Adjusted</small><b>${input.format(value)}</b></span>
        ${control}
        ${input.stops && input.key === 'retire' ? `<span class="stops" aria-hidden="true">${STOPS.map((y) => `<i>${y}</i>`).join('')}</span>` : ''}
      </li>`;
  };

  /** The lines of text under some inputs, redrawn as they change. */
  function underText(plan, list, key) {
    const [kind, id] = key.split(':');
    if (kind === 'goal') {
      const goal = plan.goals.find((g) => g.id === id);
      return esc(App.goalSchedule(goal, valueOf(list, `expense-first-${id}`)));
    }
    if (kind === 'care') {
      const input = list.find((i) => i.key === id);
      const late = adjustedValue(input) && plan.people[input.person].born + input.age > valueOf(list, 'lastYear');
      return late ? '<p class="note" data-testid="whatif-care-not-counted">This starts after the plan’s last year, so it isn’t counted.</p>' : '';
    }
    // The cash a tried sale would bring (CAL-37).
    const sale = list.find((i) => i.key === 'sale');
    const year = adjustedValue(sale);
    if (year === sale.none) return '';
    const home = { ...sale.home, saleYear: year, loanBalance: valueOf(list, 'loan') };
    const estimate = App.homeSale(plan, home);
    if (!estimate) return '<p class="note" data-testid="adjust-sale-estimate">Type the loan balance today to see the cash the sale brings.</p>';
    return `<p class="note" data-testid="adjust-sale-estimate">Cash from the sale: ${App.saleText(estimate)}. A rough, cautious estimate. Tax isn’t included.</p>`;
  }
  const under = (plan, list, key) => `<div class="under" data-under="${key}">${underText(plan, list, key)}</div>`;

  /** The loan is asked for only while a sale is chosen and the mortgage is still running. */
  function loanNeeded(list) {
    const sale = list.find((i) => i.key === 'sale');
    if (!sale) return false;
    const year = adjustedValue(sale);
    return year !== sale.none && sale.home.payment > 0 && year <= sale.home.lastYear;
  }

  function refreshUnder(plan, list) {
    for (const node of document.querySelectorAll('[data-under]')) node.innerHTML = underText(plan, list, node.dataset.under);
    const loan = document.querySelector('[data-line="loan"]');
    if (loan) loan.hidden = !loanNeeded(list);
  }

  /** Lifestyle in each phase with all the extra in it, from the file (ENJ-11). */
  function useTheExtra(plan) {
    const byPhase = plan.sample.usingAllTheExtra[plan.pattern].lifestyleYearlyByPhase;
    const amounts = Object.fromEntries(plan.phases.filter((p) => p.from !== undefined).map((p) => [`lifestyle-${p.id}`, byPhase[p.from]]));
    App.ui.whatIf = { ...amounts };
    App.ui.whatIfExpected = amounts;
    App.ui.whatIfHeld = {};
    App.ui.whatIfUsed = plan.pattern;
  }

  App.screens.whatif = () => {
    const household = App.plan();
    const plan = App.results(household);
    if (App.pendingExtra === App.state.household && plan.sample.usingAllTheExtra) useTheExtra(plan);
    App.pendingExtra = null;
    const list = inputs(plan);
    const market = (App.ui.whatIfMarket ??= 'average');
    const lines = (group) => `<ul class="adjust-list">${list.filter((i) => i.group === group).map(line).join('')}</ul>`;
    const hint = App.ui.whatIfUsed
      ? '<p class="note" data-testid="whatif-used-note">The extra is added to lifestyle in each phase. Change any amount, then keep it, save a copy or discard it.</p>'
      : `<p class="help">${plan.source === HAS_STOPS
        ? 'In this mockup, only the retirement year changes the results.'
        : 'In this mockup, the results change only with “Use the extra” on What can we enjoy?'}</p>`;
    const sampleYear = originalResults(plan).retirementYear;
    return `
      ${App.resultsNote(household)}
      ${App.screenHead('What if?', App.switches({ monthlyOff: true, futureOff: true, note: 'These sample figures are yearly, in today’s dollars.' }))}
      <div class="whatif-top" data-pinned data-testid="whatif-top">
        <section class="panel whatif-results" data-pinned data-testid="whatif-results">
          <div id="key-numbers">${keyNumbers(plan)}</div>
          <div id="whatif-note">${whatIfNote(list)}</div>
        </section>
        <section class="panel whatif-chart" data-testid="whatif-chart-panel">
          <h2>Savings over time, both plans</h2>
          <div class="chart-head">
            ${App.segment('whatif-market', 'Market in the chart', [['average', 'Average'], ['poor', 'Poor']], market)}
            ${App.legend([['Original', '#8b999d'], ['Adjusted', 'var(--average)', 'dashed']])}
          </div>
          <div class="chart" data-chart="whatif" data-testid="whatif-chart"></div>
          <p class="help" data-testid="whatif-chart-note">${market === 'poor' ? 'Poor' : 'Average'} market, today’s dollars.</p>
          ${plan.retirementYear === sampleYear ? '' : `<p class="note" data-testid="whatif-no-sample">“Original” shows the sample results, retiring in ${sampleYear}.</p>`}
        </section>
      </div>
      <section class="panel adjustments" data-testid="adjustments">
        <h2>Change an input</h2>
        ${hint}
        <div data-testid="group-timing">
          <h3>Timing</h3>
          ${lines('timing')}
        </div>
        <div data-testid="group-spending">
          <h3>Spending</h3>
          ${spendingInputs(plan, list)}
          ${plan.goals.filter((g) => g.on).map((goal, i) => `
            <p class="goal-head" data-testid="whatif-goal-${i + 1}"><strong>${esc(goal.name)}</strong> <span data-under="goal:${goal.id}">${underText(plan, list, `goal:${goal.id}`)}</span></p>
            ${lines(`goal-${goal.id}`)}`).join('')}
          <p class="goal-head"><strong>Long-term care</strong></p>
          <ul class="adjust-list">${list.filter((i) => i.group === 'care').map((input) => `${line(input)}<li class="under-line">${under(plan, list, `care:${input.key}`)}</li>`).join('')}</ul>
          <p class="goal-head"><strong>Legacy</strong></p>
          ${lines('legacy')}
        </div>
        <div data-testid="group-income">
          <h3>Savings and income</h3>
          <ul class="adjust-list">${list.filter((i) => i.group === 'income').map((input) =>
            (input.key === 'loan' ? line(input).replace('<li ', `<li ${loanNeeded(list) ? '' : 'hidden '}`) : line(input))).join('')}</ul>
          ${list.some((i) => i.key === 'sale') ? under(plan, list, 'sale') : ''}
        </div>
        <div class="actions">
          <button type="button" class="primary" data-action="whatif-keep" data-testid="whatif-keep">Keep</button>
          <button type="button" data-action="whatif-copy" data-testid="whatif-save-copy">Save a copy</button>
          <button type="button" class="quiet" data-action="whatif-discard" data-testid="whatif-discard">Discard</button>
        </div>
        <p class="help">Nothing is saved until you choose.</p>
      </section>`;
  };

  App.actions['whatif-market'] = (el) => {
    App.ui.whatIfMarket = el.dataset.value;
    App.render();
  };

  App.charts.whatif = (box) => {
    const plan = App.results();
    const rows = plan.sample.markets.average.rows;
    const market = App.ui.whatIfMarket ?? 'average';
    const before = originalResults(plan);
    const after = adjustedResults(plan);
    const marks = [{ year: before.retirementYear, text: `Retire ${before.retirementYear}`, kind: 'now' }];
    if (after.retirementYear !== before.retirementYear) marks.push({ year: after.retirementYear, text: `Adjusted ${after.retirementYear}`, kind: 'now' });
    for (const year of new Set([before[market]?.year, after[market]?.year])) {
      if (year) marks.push({ year, text: `Savings run out ${year}`, kind: 'short' });
    }
    App.drawChart(box, {
      testid: 'whatif-chart',
      // Short, so that the retirement year is in view without scrolling.
      height: window.innerWidth < 640 ? 150 : 175,
      label: `Savings by year in ${market === 'poor' ? 'a poor' : 'an average'} market, original and adjusted.`,
      ...App.yearAxis(rows),
      bands: App.bands(plan),
      marks,
      series: [
        { name: 'Original', color: '#8b999d', values: before.balances[market], width: 3.5 },
        { name: 'Adjusted', color: '#257de0', values: after.balances[market], dash: '7 4' },
      ],
    });
  };

  /** Redraws what depends on an input, without rebuilding the control being used. */
  function afterInput(plan, list, row, input) {
    const value = adjustedValue(input);
    row.classList.toggle('changed', isChanged(input));
    row.querySelector('[data-changed]').hidden = !isChanged(input);
    row.querySelector('.adjusted b').textContent = input.format(value);
    document.getElementById('key-numbers').innerHTML = keyNumbers(plan);
    // Retiring later or ending earlier moves the years at the head of the table.
    refreshTable(plan, list);
    refreshUnder(plan, list);
    App.redraw();
  }

  App.inputs.whatif = (slider) => {
    const plan = App.results();
    const list = inputs(plan);
    const input = list.find((i) => i.key === slider.dataset.key);
    const value = input.stops && input.key === 'retire' ? STOPS[Number(slider.value)] : Number(slider.value);
    if (value === input.original) delete overrides()[input.key];
    else overrides()[input.key] = value;
    slider.setAttribute('aria-valuetext', input.format(value));
    afterInput(plan, list, slider.closest('[data-line]'), input);
  };

  App.changes['whatif-loan'] = (box) => {
    const plan = App.results();
    const list = inputs(plan);
    const input = list.find((i) => i.key === 'loan');
    const typed = App.readAmount(box.value);
    if (typed === null || Number.isNaN(typed) || typed === input.original) delete overrides().loan;
    else overrides().loan = typed;
    const value = adjustedValue(input);
    box.value = value === null ? '' : value.toLocaleString('en-US');
    afterInput(plan, list, box.closest('[data-line]'), input);
  };

  const discard = () => {
    App.ui.whatIf = {};
    App.ui.whatIfHeld = {};
    App.ui.whatIfExpected = null;
    App.ui.whatIfUsed = null;
    App.render();
  };
  App.actions['whatif-discard'] = () => {
    discard();
    App.toast('Discarded. Your plan is unchanged.');
  };
  App.actions['whatif-copy'] = () => {
    App.toast(`Saved as “${App.plan().name}, copy.” This mockup doesn’t store it.`);
  };
  App.actions['whatif-keep'] = () => {
    const household = App.plan();
    const list = inputs(App.results(household));
    const changed = list.filter(isChanged).map((input) => [input.key, adjustedValue(input), input.key in overrides()]);
    if (!changed.length) {
      App.toast('Nothing has changed.');
      return;
    }
    // Into this household's own entries, which for a new household aren't the ones shown.
    const own = inputs(household);
    for (const [key, value, typed] of changed) own.find((input) => input.key === key)?.apply(value, typed);
    household.dirty = true;
    discard();
    App.toast('Kept. These changes are now in Our plan.');
  };

  // --- Year by year ---------------------------------------------------------------

  const rowsFor = (plan) => plan.sample.markets[App.state.market].rows;

  const summary = (plan) => {
    const short = plan.sample.markets[App.state.market].moneyRunsShortInYear;
    return `<p class="market-summary" data-testid="market-summary">${App.marketName()} market: ${
      short ? `<strong class="bad-text">savings run out in ${short}.</strong>` : 'savings last the whole plan.'}</p>`;
  };

  function head(view) {
    const plan = App.results();
    // The main chart is yearly. Only the label on a Ready couple's extra follows Monthly.
    const switches = view === 'charts' && plan.sample.result === 'Ready'
      ? { note: 'The chart is yearly. Monthly or yearly changes the extra label.' }
      : { monthlyOff: true, note: 'The sample has yearly figures only.' };
    return `
      ${App.resultsNote()}
      ${App.screenHead('Year by year', App.switches(switches))}
      <div class="switch-row">
        <nav class="tabs" aria-label="View">
          <a href="#years/table" data-testid="view-table"${view === 'table' ? ' aria-current="page"' : ''}>Table</a>
          <a href="#years/charts" data-testid="view-charts"${view === 'charts' ? ' aria-current="page"' : ''}>Charts</a>
        </nav>
        ${view === 'table' ? App.marketSwitch(plan) : ''}
      </div>
      ${view === 'table' ? summary(plan) : ''}`;
  }

  /** The columns of section 9, in order. Every figure is read from the file, so each row adds up (CAL-38). */
  function table(plan) {
    const rows = rowsFor(plan);
    const d = App.state.dollars;
    const short = plan.sample.markets[App.state.market].moneyRunsShortInYear;
    const read = (key) => (row) => row[key][d];
    const used = (key) => rows.some((row) => row.withdrawalsBySource[key][d] > 0);
    const TYPES = Object.entries(App.TAX_TYPES);
    const lower = (label) => (label === 'Roth' || label === 'HSA' ? label : label.toLowerCase());
    const groups = [
      ['Money in', 'in', [
        // The sample has no other money in. A source the plan never has is left out.
        ['social-security', 'Social Security', read('socialSecurity')],
        ['money-in', 'Total', read('totalMoneyIn')],
      ]],
      ['Money out', 'out', [
        ['baseline', 'Baseline, with mortgage and care', read('baselineSpending')],
        ['lifestyle', 'Lifestyle', read('lifestyleSpending')],
        ['health', 'Health', read('healthCost')],
        ['large', 'Goals', read('largeExpenses')], // goals, in the sample file's words
        ['money-out', 'Total', read('totalMoneyOut')],
      ]],
      ['Net cash flow', 'net', [
        ['net', 'Money in minus money out', read('netCashFlow')],
        ...(rows.some((row) => row.shortfall[d] > 0) ? [['shortfall', 'Not covered', read('shortfall')]] : []),
      ]],
      ['Savings', 'save', [
        ['start', 'Start of year', read('startBalance')],
        ['savings-net', 'Net cash flow', read('netCashFlow')],
        ['growth', d === 'today' ? 'Growth, after inflation' : 'Growth', read('growth')],
        ['total', 'End of year', read('totalBalance')],
        ...TYPES.map(([key, label]) => [key, label, (row) => row.balances[key][d]]),
      ]],
      ['Details: withdrawals', 'details', TYPES.filter(([key]) => used(key))
        .map(([key, label]) => [`from-${key}`, `From ${lower(label)}`, (row) => row.withdrawalsBySource[key][d]])],
    ];
    const columns = groups.flatMap(([, group, list]) => list.map((column, i) => ({ group, first: i === 0, key: column[0], label: column[1], get: column[2] })));
    const cell = (row, c) => {
      const value = c.get(row);
      return `<td class="${c.first ? 'first' : ''}" data-testid="cell-${row.year}-${c.key}">${value === 0 ? '' : money(value)}</td>`;
    };
    let phase = null;
    const body = rows.map((row) => {
      let band = '';
      if (row.phase !== phase) {
        phase = row.phase;
        const at = plan.sample.phases.findIndex((p) => p.name === phase);
        const span = plan.sample.phases[at];
        band = `<tr class="band" data-testid="band-${span.firstYear}"><th colspan="${columns.length + 1}"><span>${esc(App.phaseName(plan, at))}, ${span.firstYear}–${span.lastYear} · retired</span></th></tr>`;
      }
      const isShort = row.shortfall[d] > 0;
      return `${band}<tr class="${isShort ? 'short' : ''}${row.year === short ? ' first-short' : ''}" data-testid="row-${row.year}">
        <th scope="row">${row.year}<small>${row.ages[0]} and ${row.ages[1]}</small>${row.year === short ? '<span class="flag" data-testid="runs-short-flag">▲ Savings run out</span>' : ''}</th>
        ${columns.map((c) => cell(row, c)).join('')}</tr>`;
    });
    return `
      <p class="help">${d === 'today' ? 'Today’s dollars' : 'Future dollars'}, before tax. A blank cell means $0. Each row adds up: start of year, net cash flow, any amount not covered and growth make the end of year. Scroll sideways for more; year and ages stay put.</p>
      <div class="table-wrap" data-testid="table-wrap" tabindex="0">
        <table class="yearly" data-testid="yearly-table">
          <thead>
            <tr class="groups"><th rowspan="2" scope="col">Year<small>${App.names(plan).map(esc).join(' and ')}</small></th>${groups.map(([label, group, list]) => `
              <th colspan="${list.length}" class="first group-${group}" data-testid="group-${group}"><span>${label}</span></th>`).join('')}</tr>
            <tr>${columns.map((c) => `<th scope="col" class="${c.first ? 'first' : ''}" data-testid="column-${c.key}">${c.label}</th>`).join('')}</tr>
          </thead>
          <tbody>${body.join('')}</tbody>
        </table>
      </div>
      <div class="actions"><button type="button" data-action="export" data-testid="export-csv">Export to CSV</button></div>`;
  }

  function charts(plan) {
    const rows = rowsFor(plan);
    const used = Object.keys(App.TAX_TYPES).filter((key) => rows.some((row) => row.balances[key][App.state.dollars] > 0));
    const dollars = App.state.dollars === 'today' ? 'Today’s dollars' : 'Future dollars';
    return `
      ${App.mainChartPanel(plan, { summary: summary(plan) })}
      <section class="panel" data-testid="chart-tax-panel">
        <h2>Savings by tax type, ${App.state.market} market</h2>
        ${App.legend(used.map((key) => [App.TAX_TYPES[key], App.TAX_COLORS[key], 'block']))}
        <div class="chart" data-chart="tax" data-testid="chart-tax"></div>
        <p class="help">${dollars}, at the end of each year. Ages below the years.</p>
      </section>`;
  }

  App.screens.years = () => {
    const view = App.route().sub === 'charts' ? 'charts' : 'table';
    return head(view) + (view === 'charts' ? charts(App.results()) : table(App.results()));
  };

  App.charts.tax = (box) => {
    const plan = App.results();
    const rows = rowsFor(plan);
    const stack = Object.entries(App.TAX_TYPES)
      .map(([key, name]) => ({ name, color: App.TAX_COLORS[key], values: rows.map((r) => r.balances[key][App.state.dollars]) }))
      .filter((layer) => layer.values.some((v) => v > 0));
    App.drawChart(box, {
      testid: 'chart-tax',
      label: `Savings by tax type and year, ${App.state.market} market. The table view has the figures.`,
      ...App.yearAxis(rows), bands: App.bands(plan), marks: App.balanceMarks(plan, App.state.market), stack,
    });
  };

  App.actions.export = () => App.toast('Export is not built in this mockup.');
})();
