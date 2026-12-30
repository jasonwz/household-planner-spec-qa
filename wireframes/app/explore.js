// What if? and Year by year.
'use strict';

(() => {
  const { esc, money } = App;

  // --- What if? (CMP-01 to CMP-05) ---------------------------------------------

  const DATA = window.SAMPLE_DATA.whatIfAlexAndSamRetireLater;
  const STOPS = DATA.map((entry) => entry.retirementYear);
  const HAS_WHAT_IF = 'alex-sam';

  /** Every input, in the three groups of CMP-02. Only the retirement year has sample results. */
  function inputs(plan) {
    const list = [];
    const add = (group, key, label, original, min, max, step, format, apply, more = {}) =>
      list.push({ group, key, label, original, min: Math.min(min, original), max: Math.max(max, original), step, format, apply, ...more });
    const year = (v) => String(v);

    add('timing', 'retire', 'Retirement year', plan.retirementYear, STOPS[0], STOPS.at(-1), 1, year,
      (v) => { plan.retirementYear = v; }, { works: true });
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

    for (const e of plan.expenses) {
      add('spending', `expense-${e.id}`, `${e.name}, each time`, e.amount, 40000, 100000, 1000, money, (v) => { e.amount = v; });
    }
    add('spending', 'care', 'Years of long-term care', plan.care.on ? plan.care.years : 0, 0, 8, 1, (v) => (v ? `${v} years` : 'None'),
      (v) => { plan.care.on = v > 0; if (v) plan.care.years = v; });
    add('spending', 'legacy', 'What you leave behind', plan.legacy.amount, 0, 1000000, 25000, money, (v) => { plan.legacy.amount = v; });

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
        (v) => { home.saleYear = v === none ? null : v; });
    }
    return list;
  }

  const overrides = () => (App.ui.whatIf ??= {});
  // The other amount of a phase that was following, held where it was when the couple typed in that phase.
  const held = () => (App.ui.whatIfHeld ??= {});
  const adjustedValue = (input) =>
    overrides()[input.key] ?? held()[input.key] ?? (input.follows ? overrides()[input.follows] : undefined) ?? input.original;
  const isChanged = (input) => adjustedValue(input) !== input.original;
  const originalEntry = (plan) => DATA.find((e) => e.retirementYear === plan.retirementYear) ?? DATA[0];
  const adjustedEntry = (plan) => {
    const year = overrides().retire;
    return year === undefined ? originalEntry(plan) : DATA.find((e) => e.retirementYear === year);
  };

  function keyNumbers(plan) {
    const a = originalEntry(plan);
    const b = adjustedEntry(plan);
    const poor = (e) => (e.poorMarketRunsShortInYear ? `Runs short in ${e.poorMarketRunsShortInYear}` : 'Lasts the whole plan');
    const rows = [
      ['result', 'Result', a.result, b.result],
      ['works', 'Works in, of 100', a.worksInOf100, b.worksInOf100],
      ['poor', 'Poor market', poor(a), poor(b)],
      ['extra', 'Extra a year, first phase', money(a.extraPerYearInFirstPhase), money(b.extraPerYearInFirstPhase)],
    ];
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
      </table>`;
  }

  const unsupported = (list) => list.filter((input) => !input.works && isChanged(input));

  /** One short line, so that the results keep their height while they stay in view. */
  const whatIfNote = (list) => (unsupported(list).length
    ? '<p class="note" data-testid="whatif-note">Not recalculated: only the retirement year changes these.</p>'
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
    const plan = App.plan();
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
      table.querySelector(`[data-testid="whatif-spend-head-${i + 1}"] small`).textContent = App.phaseYears(s);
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
    // The retirement slider moves through the years that have sample figures.
    const range = input.key === 'retire'
      ? `min="0" max="${STOPS.length - 1}" step="1" value="${Math.max(0, STOPS.indexOf(value))}"`
      : `min="${input.min}" max="${input.max}" step="${input.step}" value="${value}"`;
    return `
      <li class="adjust${changed ? ' changed' : ''}" data-line="${input.key}" data-testid="adjust-${input.key}">
        <span class="label">${esc(input.label)}<span class="tag"${changed ? '' : ' hidden'} data-changed>changed</span></span>
        <span class="original" data-testid="adjust-${input.key}-original"><small>Original</small>${input.format(input.original)}</span>
        <span class="adjusted" data-testid="adjust-${input.key}-adjusted"><small>Adjusted</small><b>${input.format(value)}</b></span>
        <input type="range" ${range} data-input="whatif" data-key="${input.key}" data-testid="adjust-${input.key}-slider" aria-label="Adjusted ${esc(input.label)}" aria-valuetext="${input.format(value)}">
        ${input.key === 'retire' ? `<span class="stops" aria-hidden="true">${STOPS.map((y) => `<i>${y}</i>`).join('')}</span>` : ''}
      </li>`;
  };

  App.screens.whatif = () => {
    const plan = App.plan();
    if (plan.source !== HAS_WHAT_IF) {
      const other = App.openable().find((h) => h.source === HAS_WHAT_IF);
      return `${App.screenHead('What if?')}
        <section class="panel" data-testid="whatif-unavailable">
          <p>What if? has sample figures for Alex and Sam only.</p>
          ${other
            ? `<button type="button" class="primary" data-action="household-switch" data-value="${other.key}" data-testid="whatif-switch">Switch to ${esc(other.name)}</button>`
            : '<p><a href="#households" data-testid="whatif-households">Load the samples</a> to see it.</p>'}
        </section>`;
    }
    const list = inputs(plan);
    const lines = (group) => `<ul class="adjust-list">${list.filter((i) => i.group === group).map(line).join('')}</ul>`;
    return `
      ${App.screenHead('What if?', App.switches({ monthlyOff: true, futureOff: true, note: 'These sample figures are yearly, in today’s dollars.' }))}
      <div class="whatif-top" data-pinned data-testid="whatif-top">
        <section class="panel whatif-results" data-pinned data-testid="whatif-results">
          <div id="key-numbers">${keyNumbers(plan)}</div>
          <div id="whatif-note">${whatIfNote(list)}</div>
        </section>
        <section class="panel whatif-chart" data-testid="whatif-chart-panel">
          <h2>Savings over time, both plans</h2>
          ${App.legend([['Original', '#8b999d'], ['Adjusted', 'var(--average)', 'dashed']])}
          <div class="chart" data-chart="whatif" data-testid="whatif-chart"></div>
          <p class="help">Average market, today’s dollars.${plan.dirty ? ' These are the sample figures, before your changes.' : ''}</p>
          ${STOPS.includes(plan.retirementYear) ? '' : `<p class="note" data-testid="whatif-no-sample">There are no sample figures for retiring in ${plan.retirementYear}, so “Original” shows ${STOPS[0]}.</p>`}
        </section>
      </div>
      <section class="panel adjustments" data-testid="adjustments">
        <h2>Change an input</h2>
        <p class="help">Only the retirement year works in this mockup.</p>
        <div data-testid="group-timing">
          <h3>Timing</h3>
          ${lines('timing')}
        </div>
        <div data-testid="group-spending">
          <h3>Spending</h3>
          ${spendingInputs(plan, list)}
          ${lines('spending')}
        </div>
        <div data-testid="group-income">
          <h3>Savings and income</h3>
          ${lines('income')}
        </div>
        <div class="actions">
          <button type="button" class="primary" data-action="whatif-keep" data-testid="whatif-keep">Keep</button>
          <button type="button" data-action="whatif-copy" data-testid="whatif-save-copy">Save a copy</button>
          <button type="button" class="quiet" data-action="whatif-discard" data-testid="whatif-discard">Discard</button>
        </div>
        <p class="help">Nothing is saved until you choose.</p>
      </section>`;
  };

  App.charts.whatif = (box) => {
    const plan = App.plan();
    const rows = plan.sample.markets.average.rows;
    const before = originalEntry(plan);
    const after = adjustedEntry(plan);
    const marks = [{ year: before.retirementYear, text: `Retire ${before.retirementYear}`, kind: 'now' }];
    if (after !== before) marks.push({ year: after.retirementYear, text: `Adjusted ${after.retirementYear}`, kind: 'now' });
    App.drawChart(box, {
      testid: 'whatif-chart',
      // Short, so that the retirement year is in view without scrolling.
      height: window.innerWidth < 640 ? 140 : 165,
      label: `Savings by year in an average market, retiring in ${before.retirementYear} and in ${after.retirementYear}.`,
      ...App.yearAxis(rows),
      bands: App.bands(plan),
      marks,
      series: [
        { name: `Original, ${before.retirementYear}`, color: '#8b999d', values: before.averageBalanceTodayByYear, width: 3.5 },
        { name: `Adjusted, ${after.retirementYear}`, color: '#257de0', values: after.averageBalanceTodayByYear, dash: '7 4' },
      ],
    });
  };

  App.inputs.whatif = (slider) => {
    const plan = App.plan();
    const list = inputs(plan);
    const input = list.find((i) => i.key === slider.dataset.key);
    const value = input.key === 'retire' ? STOPS[Number(slider.value)] : Number(slider.value);
    if (value === input.original) delete overrides()[input.key];
    else overrides()[input.key] = value;
    const row = slider.closest('[data-line]');
    row.classList.toggle('changed', value !== input.original);
    row.querySelector('[data-changed]').hidden = value === input.original;
    row.querySelector('.adjusted b').textContent = input.format(value);
    slider.setAttribute('aria-valuetext', input.format(value));
    document.getElementById('key-numbers').innerHTML = keyNumbers(plan);
    // Retiring later or ending earlier moves the years at the head of the table.
    refreshTable(plan, list);
    if (input.works) App.redraw();
  };

  const discard = () => {
    App.ui.whatIf = {};
    App.ui.whatIfHeld = {};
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
    const plan = App.plan();
    const changed = inputs(plan).filter(isChanged).map((input) => [input, adjustedValue(input), input.key in overrides()]);
    if (!changed.length) {
      App.toast('Nothing has changed.');
      return;
    }
    for (const [input, value, typed] of changed) input.apply(value, typed);
    plan.dirty = true;
    discard();
    App.toast('Kept. These changes are now in Our plan.');
  };

  // --- Year by year ---------------------------------------------------------------

  const rowsFor = (plan) => plan.sample.markets[App.state.market].rows;

  const summary = (plan) => {
    const short = plan.sample.markets[App.state.market].moneyRunsShortInYear;
    return `<p class="market-summary" data-testid="market-summary">${App.marketName()} market: ${
      short ? `<strong class="bad-text">the money runs short in ${short}.</strong>` : 'the money lasts the whole plan.'}${plan.dirty ? ' Sample figures, before your changes.' : ''}</p>`;
  };

  function head(view) {
    const plan = App.plan();
    // The main chart is yearly. Only the label on a Ready couple's extra follows Monthly.
    const switches = view === 'charts' && plan.sample.result === 'Ready'
      ? { note: 'The chart is yearly. Monthly or yearly changes the extra label.' }
      : { monthlyOff: true, note: 'The sample has yearly figures only.' };
    return `
      ${App.screenHead('Year by year', App.switches(switches))}
      <div class="switch-row">
        <nav class="tabs" aria-label="View">
          <a href="#years/table" data-testid="view-table"${view === 'table' ? ' aria-current="page"' : ''}>Table</a>
          <a href="#years/charts" data-testid="view-charts"${view === 'charts' ? ' aria-current="page"' : ''}>Charts</a>
        </nav>
        ${view === 'table' ? App.marketSwitch() : ''}
      </div>
      ${view === 'table' ? summary(plan) : ''}`;
  }

  function table(plan) {
    const rows = rowsFor(plan);
    const d = App.state.dollars;
    const short = plan.sample.markets[App.state.market].moneyRunsShortInYear;
    const money$ = (key) => (row) => row[key][d];
    const groups = [
      ['Money in', 'in', [
        ['social-security', 'Social Security', money$('socialSecurity')],
        ['withdrawals', 'From savings', money$('totalWithdrawals')],
      ]],
      ['Money out', 'out', [
        ['baseline', 'Baseline, with mortgage and care', money$('baselineSpending')],
        ['lifestyle', 'Lifestyle', money$('lifestyleSpending')],
        ['health', 'Health', money$('healthCost')],
        ['large', 'Large expenses', money$('largeExpenses')],
        ['added', 'Added to savings', money$('moneyAddedBack')],
      ]],
      ['Savings at year end', 'save', [
        ...Object.entries(App.TAX_TYPES).map(([key, label]) => [key, label, (row) => row.balances[key][d]]),
        ['total', 'Total', money$('totalBalance')],
      ]],
    ];
    const hasShortfall = rows.some((row) => row.shortfall[d] > 0);
    if (hasShortfall) groups.push(['', 'gap', [['shortfall', 'Shortfall', money$('shortfall')]]]);
    groups.push(['', 'ret', [['return', 'Market return', (row) => row.marketReturnPercent]]]);
    const columns = groups.flatMap(([, group, list]) => list.map((column, i) => ({ group, first: i === 0, key: column[0], label: column[1], get: column[2] })));
    const cell = (row, c) => {
      const value = c.get(row);
      const text = c.key === 'return' ? `${value}%` : value === 0 ? '' : money(value);
      return `<td class="${c.first ? 'first' : ''}" data-testid="cell-${row.year}-${c.key}">${text}</td>`;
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
        <th scope="row">${row.year}<small>${row.ages[0]} and ${row.ages[1]}</small>${row.year === short ? '<span class="flag" data-testid="runs-short-flag">▲ Runs short</span>' : ''}</th>
        ${columns.map((c) => cell(row, c)).join('')}</tr>`;
    });
    return `
      <p class="help">${d === 'today' ? 'Today’s dollars' : 'Future dollars'}, before tax. A blank cell means $0. Scroll sideways for more; year and ages stay put.</p>
      <div class="table-wrap" data-testid="table-wrap" tabindex="0">
        <table class="yearly" data-testid="yearly-table">
          <thead>
            <tr class="groups"><th rowspan="2" scope="col">Year<small>${App.names(plan).map(esc).join(' and ')}</small></th>${groups.map(([label, group, list]) => `
              <th colspan="${list.length}" class="first group-${group}" data-testid="group-${group}">${label ? `<span>${label}</span>` : ''}</th>`).join('')}</tr>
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
    return head(view) + (view === 'charts' ? charts(App.plan()) : table(App.plan()));
  };

  App.charts.tax = (box) => {
    const plan = App.plan();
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
