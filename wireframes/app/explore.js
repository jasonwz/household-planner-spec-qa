// What if? and Year by year.
'use strict';

(() => {
  const { esc, money } = App;

  // --- What if? (CMP-01 to CMP-05) ---------------------------------------------

  const DATA = window.SAMPLE_DATA.whatIfAlexAndSamRetireLater;
  const HAS_YEARS = 'alex-sam'; // the household with figures for other retirement years
  const MIXES = [30, 40, 50, 60, 70, 80];

  /** The household's own sample figures. */
  function originalResults(plan) {
    const { sample } = plan;
    const entry = plan.source === HAS_YEARS ? DATA.find((e) => e.retirementYear === sample.retirementYear) : null;
    const poor = sample.markets.poor;
    return {
      retirementYear: sample.retirementYear, result: sample.result, rate: sample.successRatePercent,
      poor: poor.moneyRunsShortInYear ? { year: poor.moneyRunsShortInYear, ages: poor.agesThen } : null,
      balances: entry?.balanceTodayByYear ??
        Object.fromEntries(Object.entries(sample.markets).map(([key, market]) => [key, market.rows.map((row) => row.totalBalance.today)])),
    };
  }

  /** The figures for what is tried, or null when the file has none: only the retirement year has them. */
  function adjustedResults(tried) {
    const { plan } = tried;
    const original = originalResults(plan);
    const year = tried.value('retire');
    const others = tried.added.length || tried.list.some((f) => f.key !== 'retire' && tried.changed(f.key));
    // A kept change in spending or goals has no figures either.
    if (others || !App.asSample(tried)) return null;
    if (year === original.retirementYear) return original;
    const entry = plan.source === HAS_YEARS ? DATA.find((e) => e.retirementYear === year) : null;
    return entry ? {
      retirementYear: year, result: entry.result, rate: entry.successRatePercent,
      poor: entry.poorMarketRunsShortInYear ? { year: entry.poorMarketRunsShortInYear, ages: entry.poorMarketAgesThen } : null,
      balances: entry.balanceTodayByYear,
    } : null;
  }

  // The adjusted side changes only when "Run simulations" is pressed, not while the couple is typing.
  const inputs = (tried) => JSON.stringify([tried.list.filter((f) => tried.changed(f.key)).map((f) => [f.key, tried.value(f.key)]), tried.added]);
  const NOTHING_TRIED = JSON.stringify([[], []]);
  const lastRun = () => App.ui['try-whatif']?.ran;
  /** The figures of the last run; before the first one, those of the original plan. */
  const shownResults = (tried) => (lastRun() ? lastRun().after : tried.any() ? originalResults(tried.plan) : adjustedResults(tried));
  const waiting = (tried) => inputs(tried) !== (lastRun()?.inputs ?? NOTHING_TRIED);
  const note = (tried) => {
    if (waiting(tried)) return '<p class="note" data-testid="whatif-waiting">Press Run simulations to update the results.</p>';
    return shownResults(tried) ? '' : '<p class="note" data-testid="whatif-note">Not recalculated in this mockup.</p>';
  };

  function comparison(tried) {
    const { plan } = tried;
    const before = originalResults(plan);
    const after = shownResults(tried);
    const older = App.older(plan);
    const poor = (r) => {
      if (!r.poor) return 'Savings last the whole plan';
      return r.poor.year === plan.sample.planLastYear ? 'Savings run out in the plan’s last year' : `Savings run out at about ${r.poor.ages[older]}`;
    };
    const rows = [
      ['result', 'Result', (r) => r.result],
      ['works', 'Success rate', (r) => App.rate(r.rate)],
      ['poor', 'Poor market', poor],
    ];
    return `
      <table class="compare" data-testid="key-numbers">
        <thead><tr><td></td><th scope="col">Original</th><th scope="col">Adjusted</th></tr></thead>
        <tbody>${rows.map(([key, label, get]) => `
          <tr class="${after && get(before) !== get(after) ? 'changed' : ''}" data-testid="compare-${key}">
            <th scope="row">${label}</th>
            <td data-testid="compare-${key}-original">${get(before)}</td>
            <td data-testid="compare-${key}-adjusted">${after ? get(after) : '—'}</td>
          </tr>`).join('')}
        </tbody>
      </table>
      ${note(tried)}
      ${before.poor || after?.poor ? `<p class="help" data-testid="compare-plan-age">The plan goes to ${plan.sample.agesInLastYear[older]}.</p>` : ''}
      ${plan.retirementYear === before.retirementYear ? '' : `<p class="help" data-testid="whatif-no-sample">“Original” shows the sample results, retiring in ${before.retirementYear}.</p>`}`;
  }

  App.afterTry.whatif = (tried) => {
    document.getElementById('key-numbers').innerHTML = comparison(tried);
    // The steady return belongs to the original plan, and says so once there is something to tell it from.
    document.querySelector('[data-testid="steady-return"]').textContent = steadyPrefix(tried) + App.steadyReturn(tried.plan, App.state.market);
    App.redraw();
  };
  const steadyPrefix = (tried) => (tried.any() ? 'Original: ' : '');

  function choices(tried) {
    const { plan } = tried;
    const was = (key, text) => `<small class="was" data-testid="${key}-original">${text}</small>`;
    const retire = tried.value('retire');
    const first = plan.startYear;
    const years = Array.from({ length: App.setting('workingYears') + 1 }, (_, i) => first + i);
    if (!years.includes(plan.retirementYear)) years.unshift(plan.retirementYear);

    const select = (key, testid, label, options, format) => {
      const value = tried.value(key);
      const { original } = tried.find(key);
      return `
        <label class="try-field">${label}
          <select class="${tried.changed(key) ? 'changed' : ''}" data-change="whatif-pick" data-key="${key}" data-testid="${testid}">
            ${[...new Set([...options, original])].sort((a, b) => a - b).map((v) => `<option value="${v}"${v === value ? ' selected' : ''}>${format(v)}</option>`).join('')}
          </select>
          ${tried.changed(key) ? was(testid, `Original ${format(original)}`) : ''}</label>`;
    };
    const legacy = tried.find('legacy').original;

    return `
      <div class="run-row">
        <h3 id="retire-heading">Retirement year</h3>
        <button type="button" class="primary" data-action="whatif-run" data-testid="run-simulations">Run simulations</button>
      </div>
      <div class="year-buttons" role="group" aria-labelledby="retire-heading" data-testid="adjust-retire">
        ${years.map((y) => `<button type="button" class="${y === retire && tried.changed('retire') ? 'changed' : ''}" data-action="whatif-retire" data-value="${y}" data-testid="adjust-retire-${y}" aria-pressed="${y === retire}">${y}</button>`).join('')}
      </div>
      ${tried.changed('retire') ? was('adjust-retire', `Original ${plan.retirementYear}`) : ''}
      <h3>Spending</h3>
      ${App.trySpending(tried)}
      ${App.tryGoals(tried)}
      <h3>Social Security</h3>
      <div class="try-row" data-testid="adjust-claims">
        ${plan.people.map((person, i) => select(`claim-${i}`, `adjust-claim-${i}`, `${esc(person.name)} claims at`, [62, 63, 64, 65, 66, 67, 68, 69, 70], String)).join('')}
      </div>
      <h3>Investment mix</h3>
      <div class="try-row">${select('mix', 'adjust-mix', 'Overall mix', MIXES, (v) => `${v}% stocks`)}</div>
      ${legacy > 0 ? `
        <h3>Legacy</h3>
        <label class="try-field">What you plan to leave behind
          <span class="money-box">$<input type="text" inputmode="numeric" class="money${tried.changed('legacy') ? ' changed' : ''}" data-change="whatif-legacy" data-testid="adjust-legacy" value="${tried.value('legacy').toLocaleString('en-US')}"></span>
          ${tried.changed('legacy') ? was('adjust-legacy', `Original ${money(legacy)}`) : ''}</label>` : ''}`;
  }

  App.screens.whatif = () => {
    const household = App.plan();
    const plan = App.results(household);
    const tried = App.trial('whatif', plan);
    return `
      ${App.resultsNote(household)}
      ${App.screenHead('What if?')}
      <div class="whatif-top" data-pinned data-testid="whatif-top">
        <section class="panel whatif-chart" data-testid="whatif-chart-panel" aria-label="Savings over time, both plans">
          <div class="chart-head">
            ${App.marketSwitch(plan, { prefix: steadyPrefix(tried) })}
            ${App.legend([['Original', '#8b999d'], ['Adjusted', 'var(--average)', 'dashed']])}
          </div>
          <div class="chart" data-chart="whatif" data-testid="whatif-chart"></div>
        </section>
        <section class="panel whatif-results" data-pinned data-testid="whatif-results">
          <div id="key-numbers" aria-live="polite">${comparison(tried)}</div>
        </section>
      </div>
      <section class="panel adjustments" data-testid="adjustments">
        ${choices(tried)}
        ${App.tryButtons('whatif')}
      </section>`;
  };

  App.charts.whatif = (box) => {
    const plan = App.results();
    const tried = App.trial('whatif', plan);
    const rows = plan.sample.markets.average.rows;
    const market = App.state.market;
    const before = originalResults(plan);
    const after = shownResults(tried);
    const marks = [...new Set([before.poor, after?.poor].map((p) => (market === 'poor' ? p?.year : null)))]
      .filter(Boolean).map((year) => ({ year, text: `Savings run out ${year}`, kind: 'short' }));
    const small = window.innerWidth < 640 || window.innerHeight < 800;
    App.drawChart(box, {
      testid: 'whatif-chart',
      // Short, so that the choices are in view without scrolling.
      height: small ? 150 : 180,
      label: `Savings by year in ${market === 'average' ? 'an average' : `a ${market}`} market, today’s dollars, original${after ? ' and adjusted' : ''}.`,
      ...App.yearAxis(rows),
      bands: App.bands(plan),
      marks,
      series: [
        { name: 'Original', color: '#8b999d', values: before.balances[market], width: 3.5 },
        ...(after ? [{ name: 'Adjusted', color: '#257de0', values: after.balances[market], dash: '7 4' }] : []),
      ],
    });
  };

  App.actions['whatif-run'] = () => {
    const tried = App.trial('whatif');
    App.ui['try-whatif'].ran = { inputs: inputs(tried), after: adjustedResults(tried) };
    App.render();
  };
  App.actions['whatif-retire'] = (el) => {
    App.trial('whatif').set('retire', Number(el.dataset.value));
    App.render();
  };
  App.changes['whatif-pick'] = (select) => {
    App.trial('whatif').set(select.dataset.key, Number(select.value));
    App.render();
  };
  App.changes['whatif-legacy'] = (box) => {
    const typed = App.readAmount(box.value);
    const tried = App.trial('whatif');
    if (typed !== null && !Number.isNaN(typed)) tried.set('legacy', typed);
    // After the focus has moved on, so that a press on a button below isn't lost.
    setTimeout(App.render, 150);
  };

  // --- Year by year ---------------------------------------------------------------

  const TYPES = () => Object.entries(App.TAX_TYPES);

  /** The columns of section 9, in order. Every figure is read from the file. */
  function table(plan) {
    const rows = plan.sample.markets[App.state.market].rows;
    const d = App.state.dollars;
    const short = plan.sample.markets[App.state.market].moneyRunsShortInYear;
    const read = (key) => (row) => row[key][d];
    // Account types the couple has, in the charts' order.
    const held = TYPES().filter(([key]) => rows.some((row) => row.balances[key][d] > 0 || row.withdrawalsBySource[key][d] > 0));
    // A source the plan never has is left out. The sample has no other money in.
    const sources = [['social-security', 'Social Security', read('socialSecurity')]]
      .filter(([, , get]) => rows.some((row) => get(row) > 0));
    const groups = [
      ['Money in', 'in', [...sources, ...(sources.length > 1 ? [['money-in', 'Total', read('totalMoneyIn')]] : [])]],
      ['Money out', 'out', [
        ['baseline', 'Baseline*', read('baselineSpending')],
        ['lifestyle', 'Lifestyle', read('lifestyleSpending')],
        ['health', 'Health', read('healthCost')],
        ['large', 'Goals', read('largeExpenses')],
        ['money-out', 'Total', read('totalMoneyOut')],
      ]],
      ['Withdrawal', 'withdrawal', [
        ['withdrawals', 'Total', read('totalWithdrawals')],
        ['rate', 'Rate', (row) => row.withdrawalRatePercent, (v) => `${v.toFixed(1)}%`],
        ...(rows.some((row) => row.shortfall[d] > 0) ? [['shortfall', 'Not covered', read('shortfall')]] : []),
      ]],
      ['Ending balance', 'save', [['total', 'Total', read('totalBalance')]]],
      ['Withdrawal by account type', 'details', held.map(([key, label]) => [`from-${key}`, label, (row) => row.withdrawalsBySource[key][d], money, key])],
      ['Ending balance by account type', 'types', held.map(([key, label]) => [key, label, (row) => row.balances[key][d], money, key])],
    ].filter(([, , list]) => list.length);
    const columns = groups.flatMap(([, group, list]) => list.map(([key, label, get, format = money, type], i) => (
      { group, first: i === 0, key, label, get, format, type })));
    const classes = (c) => `group-${c.group}${c.first ? ' first' : ''}`;
    const cell = (row, c) => {
      const value = c.get(row);
      return `<td class="${classes(c)}" data-testid="cell-${row.year}-${c.key}">${value ? c.format(value) : ''}</td>`;
    };
    let band = null;
    const body = rows.map((row) => {
      let head = '';
      const now = row.working ? 'working' : row.phase;
      if (now !== band) {
        band = now;
        const at = plan.sample.phases.findIndex((p) => p.name === row.phase);
        const span = plan.sample.phases[at];
        const text = row.working
          ? `Working, ${row.year}${plan.sample.retirementYear - 1 > row.year ? `–${plan.sample.retirementYear - 1}` : ''}`
          : `${esc(App.phaseName(plan, at))}, ${span.firstYear}–${span.lastYear} · retired`;
        head = `<tr class="band" data-testid="band-${row.year}"><th colspan="${columns.length + 1}"><span>${text}</span></th></tr>`;
      }
      const isShort = row.shortfall[d] > 0;
      return `${head}<tr class="${isShort ? 'short' : ''}${row.year === short ? ' first-short' : ''}" data-testid="row-${row.year}">
        <th scope="row">${row.year}<small>${row.ages[0]} and ${row.ages[1]}</small>${row.working ? '<small class="working">Working</small>' : ''}${row.year === short ? '<span class="flag" data-testid="runs-short-flag">▲ Savings run out</span>' : ''}</th>
        ${columns.map((c) => cell(row, c)).join('')}</tr>`;
    });
    return `
      <div class="table-wrap" data-testid="table-wrap" tabindex="0">
        <table class="yearly" data-testid="yearly-table" aria-label="${App.marketName()} market, ${d === 'today' ? 'today’s' : 'future'} dollars, before tax. A blank cell means $0.">
          <thead>
            <tr class="groups"><th rowspan="2" scope="col" class="corner">Year<small>ages</small></th>${groups.map(([label, group, list]) => `
              <th colspan="${list.length}" class="first group-${group}" data-testid="group-${group}"><span>${label}</span></th>`).join('')}</tr>
            <tr>${columns.map((c) => `<th scope="col" class="${classes(c)}${c.type ? ' swatch' : ''}"${c.type ? ` style="--c:${App.TAX_COLORS[c.type]}"` : ''} data-testid="column-${c.key}">${c.label}</th>`).join('')}</tr>
          </thead>
          <tbody>${body.join('')}</tbody>
        </table>
      </div>
      <p class="help" data-testid="baseline-footnote">* Baseline includes mortgage and care.</p>
      <div class="actions"><button type="button" data-action="export" data-testid="export-csv">Export to CSV</button></div>`;
  }

  App.screens.years = () => {
    const plan = App.results();
    return `
      ${App.resultsNote()}
      ${App.screenHead('Year by year', App.dollarSwitch())}
      ${App.marketSwitch(plan)}
      <p class="print-only" data-testid="print-market">${App.marketName()} market, ${App.steadyReturn(plan, App.state.market)}. In ${App.state.dollars === 'today' ? 'today’s' : 'future'} dollars.</p>
      ${table(plan)}`;
  };

  App.actions.export = () => App.toast('Export is not built in this mockup.');
})();
