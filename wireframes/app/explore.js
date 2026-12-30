// What if? and Year by year.
'use strict';

(() => {
  const { esc, money } = App;

  // --- What if? (CMP-01 to CMP-05) ---------------------------------------------

  const DATA = window.SAMPLE_DATA.whatIfAlexAndSamRetireLater;
  const STOPS = DATA.map((entry) => entry.retirementYear);
  const HAS_WHAT_IF = 'alex-sam';

  /** One line for each input. Only the retirement year has sample results. */
  function inputs(plan) {
    const list = [];
    const add = (group, key, label, original, min, max, step, format, apply, works = false) =>
      list.push({ group, key, label, original, min: Math.min(min, original), max: Math.max(max, original), step, format, apply, works });
    const dollars = (v) => money(v);
    const year = (v) => String(v);

    add('Retirement', 'retire', 'Retirement year', plan.retirementYear, STOPS[0], STOPS.at(-1), 1, year,
      (v) => { plan.retirementYear = v; }, true);
    add('Retirement', 'lastYear', 'The plan’s last year', plan.lastYear, 2045, 2080, 1, year, (v) => { plan.lastYear = v; });
    for (const phase of plan.phases) {
      add('Spending a year', `baseline-${phase.id}`, `Baseline, ${phase.name}`, phase.baseline ?? 0, 30000, 120000, 1000, dollars,
        (v) => { phase.baseline = v; });
      add('Spending a year', `lifestyle-${phase.id}`, `Lifestyle, ${phase.name}`, phase.lifestyle ?? 0, 0, 100000, 1000, dollars,
        (v) => { phase.lifestyle = v; });
    }
    const spans = App.spans(plan);
    spans.forEach((s, i) => {
      const next = spans[i + 1];
      if (!next || !s.inside || !next.inside) return;
      add('Phases', `end-${s.phase.id}`, `${s.phase.name} ends in`, s.phase.last, s.first, (next.phase.last ?? plan.lastYear) - 1, 1, year,
        (v) => {
          // A phase keeps at least one year, even when two lines were moved past each other.
          s.phase.last = v;
          if (next.phase.last !== null && next.phase.last <= v) next.phase.last = v + 1;
        });
    });
    for (const e of plan.expenses) {
      add('Large expenses', `expense-${e.id}`, `${e.name}, each time`, e.amount, 40000, 100000, 1000, dollars, (v) => { e.amount = v; });
    }
    plan.people.forEach((person, i) => {
      add('Income', `claim-${i}`, `${person.name} claims Social Security at`, person.claim, 62, 70, 1, year, (v) => { person.claim = v; });
    });
    const incomeLine = (key, category, label) => {
      const own = plan.income.filter((item) => item.category === category && item.on);
      add('Income', key, label, App.sum(own.map((item) => item.amount)), 0, 60000, 1000, dollars, (v) => {
        plan.income = plan.income.filter((item) => item.category !== category);
        if (v) plan.income.push({ id: plan.nextId(), name: label.split(',')[0], category, owner: 0, amount: v, first: plan.retirementYear, last: null, increase: 0, tax: 'ordinary', on: true });
      });
    };
    incomeLine('pension', 'pension', 'Pension, a year');
    incomeLine('partTime', 'partTime', 'Part-time work, a year');
    const home = plan.homes[0];
    if (home) {
      const none = plan.startYear - 1;
      add('Homes', 'sale', 'Home sale', home.saleYear ?? none, none, 2055, 1, (v) => (v === none ? 'No sale' : String(v)),
        (v) => { home.saleYear = v === none ? null : v; });
    }
    add('Health and care', 'care', 'Years of long-term care', plan.care.on ? plan.care.years : 0, 0, 8, 1, (v) => (v ? `${v} years` : 'None'),
      (v) => { plan.care.on = v > 0; if (v) plan.care.years = v; });
    add('Legacy and savings', 'legacy', 'What you leave behind', plan.legacy.amount, 0, 1000000, 25000, dollars, (v) => { plan.legacy.amount = v; });
    add('Legacy and savings', 'mix', 'Investment mix, every account', plan.sample.ourPlan.savings.overallStockPercent, 30, 80, 5, (v) => `${v}% stocks`,
      (v) => {
        for (const a of plan.savings) if (a.type !== 'cash') Object.assign(a, { stock: v, mixEstimated: false });
        plan.savingsChanged = true;
      });
    return list;
  }

  const overrides = () => (App.ui.whatIf ??= {});
  const adjustedValue = (input) => overrides()[input.key] ?? input.original;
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

  const unsupported = (list) => list.filter((input) => !input.works && adjustedValue(input) !== input.original);

  function whatIfNote(list) {
    const moved = unsupported(list);
    return moved.length
      ? `<p class="note" data-testid="whatif-note">This mockup doesn’t recalculate ${App.list(moved.map((i) => esc(i.label)))}. The chart and numbers reflect the retirement year only.</p>`
      : '';
  }

  App.screens.whatif = () => {
    const plan = App.plan();
    if (plan.key !== HAS_WHAT_IF) {
      return `${App.screenHead('What if?')}
        <section class="panel" data-testid="whatif-unavailable">
          <p>What if? has sample figures for Alex and Sam only.</p>
          <button type="button" class="primary" data-action="household-switch" data-value="${HAS_WHAT_IF}" data-testid="whatif-switch">Switch to Alex and Sam</button>
        </section>`;
    }
    const list = inputs(plan);
    const groups = [...new Set(list.map((i) => i.group))];
    const line = (input) => {
      const value = adjustedValue(input);
      const changed = value !== input.original;
      // The retirement slider moves through the years that have sample figures.
      const range = input.key === 'retire'
        ? `min="0" max="${STOPS.length - 1}" step="1" value="${Math.max(0, STOPS.indexOf(STOPS.includes(value) ? value : STOPS[0]))}"`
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
    return `
      ${App.screenHead('What if?', App.switches({ monthlyOff: true, futureOff: true, note: 'These sample figures are yearly, in today’s dollars.' }))}
      <section class="panel pinned" data-testid="whatif-chart-panel">
        <h2>Savings over time, both plans</h2>
        ${App.legend([['Original', '#8b999d'], ['Adjusted', 'var(--average)', 'dashed']])}
        <div class="chart" data-chart="whatif" data-testid="whatif-chart"></div>
        <p class="help">Average market, today’s dollars.${plan.dirty ? ' These are the sample figures, before your changes.' : ''}</p>
        ${STOPS.includes(plan.retirementYear) ? '' : `<p class="note" data-testid="whatif-no-sample">There are no sample figures for retiring in ${plan.retirementYear}, so “Original” shows ${STOPS[0]}.</p>`}
      </section>
      <section class="panel" data-testid="whatif-results">
        <div id="key-numbers">${keyNumbers(plan)}</div>
        <div id="whatif-note">${whatIfNote(list)}</div>
      </section>
      <section class="panel" data-testid="adjustments">
        <h2>Change an input</h2>
        <p class="help">Only the retirement year works in this mockup.</p>
        ${groups.map((group) => `
          <h3>${group}</h3>
          <ul class="adjust-list">${list.filter((i) => i.group === group).map(line).join('')}</ul>`).join('')}
        <div class="actions choose${list.some((i) => adjustedValue(i) !== i.original) ? ' sticky' : ''}">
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
      height: window.innerWidth < 640 ? 170 : 220,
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
    const line = slider.closest('[data-line]');
    line.classList.toggle('changed', value !== input.original);
    line.querySelector('[data-changed]').hidden = value === input.original;
    line.querySelector('.adjusted b').textContent = input.format(value);
    slider.setAttribute('aria-valuetext', input.format(value));
    document.getElementById('key-numbers').innerHTML = keyNumbers(plan);
    document.getElementById('whatif-note').innerHTML = whatIfNote(list);
    document.querySelector('.actions.choose').classList.toggle('sticky', Object.keys(overrides()).length > 0);
    if (input.works) App.redraw();
  };

  App.actions['whatif-discard'] = () => {
    App.ui.whatIf = {};
    App.render();
    App.toast('Discarded. Your plan is unchanged.');
  };
  App.actions['whatif-copy'] = () => {
    App.toast('Saved as “Alex and Sam, copy.” This mockup doesn’t store it.');
  };
  App.actions['whatif-keep'] = () => {
    const plan = App.plan();
    const changed = inputs(plan).filter((i) => adjustedValue(i) !== i.original);
    if (!changed.length) {
      App.toast('Nothing has changed.');
      return;
    }
    for (const input of changed) input.apply(adjustedValue(input));
    plan.dirty = true;
    App.ui.whatIf = {};
    App.render();
    App.toast('Kept. These changes are now in Our plan.');
  };

  // --- Year by year ---------------------------------------------------------------

  const MARKETS = [['average', 'Average'], ['poor', 'Poor'], ['strong', 'Strong']];
  const MARKET_COLORS = { average: '#257de0', poor: '#f47230', strong: '#0f8a6c' };
  const TAX_COLORS = { cash: '#1f6fb2', taxable: '#d9731a', preTax: '#0f8a6c', roth: '#8a5bc4', hsa: '#b8456e' };

  const rowsFor = (plan) => plan.sample.markets[App.state.market].rows;

  function head(view) {
    const plan = App.plan();
    return `
      ${App.screenHead('Year by year', App.switches({ monthlyOff: true, note: 'The sample has yearly figures only.' }))}
      <div class="switch-row">
        <nav class="tabs" aria-label="View">
          <a href="#years/table" data-testid="view-table"${view === 'table' ? ' aria-current="page"' : ''}>Table</a>
          <a href="#years/charts" data-testid="view-charts"${view === 'charts' ? ' aria-current="page"' : ''}>Charts</a>
        </nav>
        <span class="market"><span class="help">Market</span>${App.segment('market', 'Market shown', MARKETS, App.state.market)}</span>
      </div>
      <p class="market-summary" data-testid="market-summary">${MARKETS.find(([key]) => key === App.state.market)[1]} market: ${
        plan.sample.markets[App.state.market].moneyRunsShortInYear
          ? `<strong class="bad-text">the money runs short in ${plan.sample.markets[App.state.market].moneyRunsShortInYear}.</strong>`
          : 'the money lasts the whole plan.'}${plan.dirty ? ' Sample figures, before your changes.' : ''}</p>`;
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
      <section class="panel" data-testid="chart-markets-panel">
        <h2>Your savings in three markets</h2>
        ${App.legend([...MARKETS.map(([key, label]) => [label, MARKET_COLORS[key], key === 'average' ? '' : key === 'poor' ? 'dashed' : 'dotted']), ['Life expectancy', '#52636a', 'dotted']])}
        <div class="chart" data-chart="markets" data-testid="chart-markets"></div>
      </section>
      <section class="panel" data-testid="chart-tax-panel">
        <h2>Savings by tax type, ${App.state.market} market</h2>
        ${App.legend(used.map((key) => [App.TAX_TYPES[key], TAX_COLORS[key], 'block']))}
        <div class="chart" data-chart="tax" data-testid="chart-tax"></div>
      </section>
      <section class="panel" data-testid="chart-flow-panel">
        <h2>Income against spending, ${App.state.market} market</h2>
        ${App.legend([['Social Security', '#8a5bc4', 'block'], ['From savings', '#1f6fb2', 'block'], ['Not covered', '#a4232b', 'hatch'], ['Spending', '#17262b']])}
        <div class="chart" data-chart="flow" data-testid="chart-flow"></div>
        <p class="help">Spending is baseline, lifestyle, health and large expenses. Where savings run out, the hatched part is not covered.</p>
      </section>
      <p class="help">${dollars}, before tax. Ages below the years.</p>`;
  }

  App.screens.years = () => {
    const view = App.route().sub === 'charts' ? 'charts' : 'table';
    return head(view) + (view === 'charts' ? charts(App.plan()) : table(App.plan()));
  };

  App.charts.markets = (box) => {
    const plan = App.plan();
    const rows = rowsFor(plan);
    App.drawChart(box, {
      testid: 'chart-markets',
      label: 'Savings by year in average, poor and strong markets. The table view has the figures.',
      ...App.yearAxis(rows),
      bands: App.bands(plan),
      marks: App.balanceMarks(plan, App.state.market),
      series: MARKETS.map(([key, label]) => ({
        name: label, color: MARKET_COLORS[key], width: key === App.state.market ? 3.5 : 1.8,
        dash: key === 'poor' ? '7 3' : key === 'strong' ? '2 3' : null,
        values: plan.sample.markets[key].rows.map((r) => r.totalBalance[App.state.dollars]),
      })).map((s) => ({ ...s, dash: s.dash ?? 'none' })),
    });
  };

  const shortMarks = (plan) => App.balanceMarks(plan, App.state.market).filter((mark) => mark.kind !== 'life');

  App.charts.tax = (box) => {
    const plan = App.plan();
    const rows = rowsFor(plan);
    const stack = Object.entries(App.TAX_TYPES)
      .map(([key, name]) => ({ name, color: TAX_COLORS[key], values: rows.map((r) => r.balances[key][App.state.dollars]) }))
      .filter((layer) => layer.values.some((v) => v > 0));
    App.drawChart(box, {
      testid: 'chart-tax',
      label: `Savings by tax type and year, ${App.state.market} market. The table view has the figures.`,
      ...App.yearAxis(rows), bands: App.bands(plan), marks: shortMarks(plan), stack,
    });
  };

  App.charts.flow = (box) => {
    const plan = App.plan();
    const rows = rowsFor(plan);
    const d = App.state.dollars;
    // The outline on top of the stack is spending: income plus whatever isn't covered.
    App.drawChart(box, {
      testid: 'chart-flow',
      label: `Income and spending by year, ${App.state.market} market. The table view has the figures.`,
      ...App.yearAxis(rows), bands: App.bands(plan), marks: shortMarks(plan),
      stack: [
        { name: 'Social Security', color: '#8a5bc4', values: rows.map((r) => r.socialSecurity[d]) },
        { name: 'From savings', color: '#1f6fb2', values: rows.map((r) => r.totalWithdrawals[d]) },
        { name: 'Not covered', color: '#a4232b', hatch: true, values: rows.map((r) => r.shortfall[d]) },
      ],
      outline: 'Spending',
    });
  };

  App.actions.market = (el) => {
    App.state.market = el.dataset.value;
    App.render();
  };
  App.actions.export = () => App.toast('Export is not built in this mockup.');
})();
