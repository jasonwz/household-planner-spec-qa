// The two charts on Overview (ENJ-05). The main chart has income by source and spending on the right
// axis and savings on the left. Below it is savings by account type.
'use strict';

(() => {
  const { esc, money } = App;
  const NS = 'http://www.w3.org/2000/svg';
  const make = (tag, attrs, parent, text) => {
    const node = document.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    parent?.append(node);
    return node;
  };

  // A color belongs to its account type in both charts and in the yearly table.
  App.TAX_COLORS = { cash: '#f47230', taxable: '#00b894', preTax: '#f2a600', roth: '#ee7fac', hsa: '#008a17' };
  const INK = '#17262b';
  const SAVINGS = '#4a2a9a'; // No bar uses it.
  const SHORT = '#a4232b';

  // ENJ-07: in this order, with the steady return behind the chosen one beside the switch.
  const MARKETS = [['poor', 'Poor'], ['average', 'Average'], ['strong', 'Strong']];
  App.marketName = () => MARKETS.find(([key]) => key === App.state.market)[1];
  App.marketSwitch = (plan, { prefix = '' } = {}) => `
    <div class="market">
      <span class="help">Market</span>${App.segment('market', 'Market shown', MARKETS, App.state.market)}
      <strong class="steady" data-testid="steady-return">${prefix}${App.steadyReturn(plan, App.state.market)}</strong>
    </div>`;
  App.actions.market = (el) => {
    App.state.market = el.dataset.value;
    App.render();
  };

  App.state.hidden = {}; // legend items the couple has hidden

  // --- What the chart shows, all of it read from the sample data ------------------

  function model(plan) {
    const market = plan.sample.markets[App.state.market];
    const rows = market.rows;
    const dollars = App.state.dollars;
    const read = (get) => rows.map((row) => get(row)[dollars]);

    const sources = [
      { key: 'socialSecurity', name: 'Social Security', color: '#257de0', values: read((r) => r.socialSecurity) },
      ...Object.entries(App.TAX_TYPES).map(([key, name]) => (
        { key, name, from: `From ${key === 'preTax' || key === 'taxable' || key === 'cash' ? name.toLowerCase() : name}`, color: App.TAX_COLORS[key], values: read((r) => r.withdrawalsBySource[key]) })),
      { key: 'short', name: 'Not covered', color: SHORT, hatch: true, values: read((r) => r.shortfall) },
    ].filter((source) => source.values.some((v) => v > 0));

    return {
      rows, sources,
      planned: read((r) => r.totalPlannedSpending),
      savings: read((r) => r.totalBalance),
      // Working years have no spending to draw: pay covers it.
      from: Math.max(0, rows.findIndex((r) => !r.working)),
      short: market.moneyRunsShortInYear,
      shows: (key) => !App.state.hidden[key],
    };
  }

  /**
   * Major events (ENJ-05): the dates when regular income, health coverage, home or care changes.
   * Goals and new phases are not events. One entry a year, lettered in order.
   */
  function events(plan) {
    const { sample } = plan;
    const rows = sample.markets.average.rows;
    const { homes, care, careDefault } = sample.ourPlan;
    const list = [[sample.retirementYear, 'Both stop working']];
    if (homes.mortgageMonthly) list.push([homes.mortgageLastYear, 'Mortgage ends']);
    plan.people.forEach((person, i) => {
      const born = rows[0].year - rows[0].ages[i];
      list.push([born + 65, `${person.name} starts Medicare`], [born + 67, `${person.name} starts Social Security`]);
    });
    const who = sample.name.split(' and ').findIndex((name) => careDefault.endsWith(name));
    if (care && who >= 0) {
      const years = care.lastYear - care.firstYear + 1;
      list.push([care.firstYear, `Care for ${plan.people[who].name}, ${years} ${years === 1 ? 'year' : 'years'}`]);
    }
    const years = [...new Set(list.map(([year]) => year))].filter((year) => year >= rows[0].year && year <= rows.at(-1).year).sort();
    return years.map((year, i) => ({
      year, letter: String.fromCharCode(65 + i), text: App.list(list.filter((item) => item[0] === year).map((item) => item[1])),
    }));
  }

  /** What a year's spending holds besides the yearly amounts: its goals, named and priced, and care. */
  function causes(plan, row) {
    const { goals, care, careDefault } = plan.sample.ourPlan;
    const due = goals.filter((goal) => goal.years.includes(row.year));
    const found = due.map((goal) => {
      // The row has the year's price, in either kind of dollars, when it is the only goal that year.
      const price = due.length === 1 ? row.largeExpenses[App.state.dollars] : goal.amount;
      return `${goal.name}, ${money(price)}${due.length > 1 && App.state.dollars === 'future' ? ' in today’s dollars' : ''}`;
    });
    const who = plan.sample.name.split(' and ').findIndex((name) => careDefault.endsWith(name));
    if (care && who >= 0 && row.year >= care.firstYear && row.year <= care.lastYear) found.push(`Long-term care for ${plan.people[who].name}`);
    return found;
  }

  // --- The panels around the charts ----------------------------------------------

  App.mainChartPanel = (plan) => {
    const data = model(plan);
    const item = (key, name, color, kind) => `
      <button type="button" data-action="series" data-value="${key}" data-testid="legend-${key}" aria-pressed="${data.shows(key)}"><i class="${kind}" style="--c:${color}"></i>${name}</button>`;
    const hidden = [...data.sources.map((s) => s.key), 'planned', 'savings'].filter((key) => !data.shows(key)).length;
    const ages = App.names(plan).map((name) => `${esc(name)}’s`).join(' and ');
    return `
      <section class="panel main-chart" data-testid="main-chart-panel" aria-label="Money in, spending and savings">
        <button type="button" class="legend-button" data-action="legend-open" data-testid="legend-button" aria-expanded="${!!App.ui.legendOpen}" aria-controls="main-legend">Show or hide items${hidden ? ` (${hidden} hidden)` : ''}</button>
        <div id="main-legend" class="legend toggles${App.ui.legendOpen ? ' open' : ''}" role="group" aria-label="Show or hide" data-testid="main-legend">
          ${data.sources.map((s) => item(s.key, s.name, s.color, s.hatch ? 'hatch' : 'block')).join('')}
          ${item('planned', 'Planned spending', INK, '')}
          ${item('savings', 'Savings (left axis)', SAVINGS, 'thick')}
        </div>
        <div class="plot">
          <div class="chart" data-chart="main" data-testid="main-chart"></div>
          <div class="numbers" data-testid="main-numbers" aria-live="polite"></div>
        </div>
        <p class="help" data-testid="main-phase-key" hidden></p>
        <p class="help" data-testid="main-note">Below each year: ${ages} ages.</p>
        <ul class="events" data-testid="main-events">
          ${events(plan).map((e) => `<li data-testid="event-${e.year}"><b aria-hidden="true">${e.letter}</b> ${e.year}: ${esc(e.text)}</li>`).join('')}
        </ul>
      </section>`;
  };

  const usedTypes = (rows) => Object.keys(App.TAX_TYPES).filter((key) => rows.some((row) => row.balances[key][App.state.dollars] > 0));

  App.taxChartPanel = (plan) => `
    <section class="panel" data-testid="chart-tax-panel">
      <h2>Savings by account type</h2>
      ${App.legend(usedTypes(plan.sample.markets[App.state.market].rows).map((key) => [App.TAX_TYPES[key], App.TAX_COLORS[key], 'block']))}
      <div class="chart" data-chart="tax" data-testid="chart-tax"></div>
    </section>`;

  App.actions['legend-open'] = () => {
    App.ui.legendOpen = !App.ui.legendOpen;
    App.render();
  };

  App.actions.series = (el) => {
    App.state.hidden[el.dataset.value] = !App.state.hidden[el.dataset.value];
    App.render();
  };

  // --- Drawing -----------------------------------------------------------------

  App.charts.tax = (box) => {
    const plan = App.results();
    const rows = plan.sample.markets[App.state.market].rows;
    const short = plan.sample.markets[App.state.market].moneyRunsShortInYear;
    App.drawChart(box, {
      testid: 'chart-tax',
      label: `Savings by account type at the end of each year, ${App.state.market} market. The Year by year table has the figures.`,
      ...App.yearAxis(rows),
      bands: App.bands(plan),
      marks: short ? [{ year: short, text: `Savings run out ${short}`, kind: 'short' }] : [],
      stack: usedTypes(rows).map((key) => ({
        name: App.TAX_TYPES[key], color: App.TAX_COLORS[key], values: rows.map((r) => r.balances[key][App.state.dollars]),
      })),
    });
  };

  /** An axis of four equal steps that ends just above the highest value shown. */
  function scale(highest) {
    const rough = (highest || 1) / 4;
    const power = 10 ** Math.floor(Math.log10(rough));
    const step = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((m) => m * power).find((s) => s >= rough);
    return { max: step * 4, ticks: [0, 1, 2, 3, 4].map((i) => i * step) };
  }

  App.charts.main = (box) => {
    const plan = App.results();
    const data = model(plan);
    const { rows, shows } = data;
    const n = rows.length;
    const width = Math.max(box.clientWidth, 240);
    const narrow = width < 560;
    const left = narrow ? 36 : 50;
    const right = narrow ? 36 : 50;
    const slot = (width - left - right) / n;
    const x = (i) => left + i * slot; // where a year starts
    const mid = (i) => x(i) + slot / 2;
    const at = (year) => rows.findIndex((r) => r.year === year);

    const sources = data.sources.filter((s) => shows(s.key));
    const planned = shows('planned') ? data.planned : null;
    const savings = shows('savings') ? data.savings : null;

    // Both axes fit what is shown.
    let tops = rows.map(() => 0);
    const stacks = sources.map((source) => {
      const lower = tops;
      tops = lower.map((v, i) => v + source.values[i]);
      return { ...source, lower, upper: tops };
    });
    const year$ = scale(Math.max(0, ...tops, ...(planned ?? [])));
    const save$ = scale(Math.max(0, ...(savings ?? [])));

    // Above the plot: phase names, then the year savings run out.
    const bandY = 14;
    const markY = 30;
    const top = data.short ? 38 : 24;
    const plot = narrow ? 260 : 280;
    const bottom = top + plot;
    const y = (value, axis) => top + (1 - value / axis.max) * plot;

    // Below the plot: a lettered marker for each event, then years and ages.
    const lanes = [];
    const happenings = events(plan);
    const markers = happenings.map((event) => {
      const cx = mid(at(event.year));
      let lane = lanes.findIndex((end) => cx - end >= 17);
      if (lane < 0) lane = lanes.length;
      lanes[lane] = cx;
      return { ...event, cx, lane };
    });
    const height = bottom + 10 + lanes.length * 17 + 30;

    box.textContent = '';
    box.parentElement.classList.toggle('under', narrow);
    const ending = data.short
      ? `Savings run out in ${data.short}.`
      : `Savings last the whole plan.`;
    const svg = make('svg', {
      role: 'group', tabindex: 0, 'data-testid': 'main-svg', viewBox: `0 0 ${width} ${height}`, height,
      'aria-label': `Income by source, planned spending and savings for each year from ${rows[0].year} to ${rows.at(-1).year}, ${App.state.market} market. ${ending} Use the left and right arrow keys to read a year.`,
    }, box);

    const defs = make('defs', {}, svg);
    const hatch = make('pattern', { id: 'not-covered', width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
    make('rect', { width: 6, height: 6, fill: '#fcebec' }, hatch);
    make('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: SHORT, 'stroke-width': 3.5 }, hatch);

    // Phases, by name when every name fits and by number when one doesn't.
    const names = plan.sample.phases.map((phase, i) => {
      const first = rows.findIndex((r) => r.phase === phase.name);
      const last = rows.findLastIndex((r) => r.phase === phase.name);
      if (first < 0) return null;
      make('rect', { x: x(first), y: 0, width: x(last + 1) - x(first), height: bottom, fill: i % 2 ? '#eef1f4' : '#f8f9fa' }, svg);
      const name = App.phaseName(plan, i);
      const text = make('text', { x: (x(first) + x(last + 1)) / 2, y: bandY, 'text-anchor': 'middle', class: 'strong phase-name' }, svg, name);
      return { text, name, phase: phase.name, number: i + 1, room: x(last + 1) - x(first) - 6 };
    }).filter(Boolean);
    const numbered = names.some((p) => p.text.getComputedTextLength() > p.room);
    if (numbered) for (const p of names) p.text.textContent = p.number;
    const key = box.closest('.main-chart').querySelector('[data-testid="main-phase-key"]');
    key.hidden = !numbered;
    key.textContent = numbered ? `Phases: ${names.map((p) => `${p.number} ${p.name}`).join(' · ')}` : '';

    for (let i = 0; i <= 4; i += 1) {
      const line = bottom - (i / 4) * plot;
      make('line', { x1: left, x2: width - right, y1: line, y2: line, stroke: '#dde3e2' }, svg);
      make('text', { x: width - right + 4, y: line + 4, class: 'year-tick' }, svg, App.short(year$.ticks[i]));
      if (savings) make('text', { x: left - 4, y: line + 4, 'text-anchor': 'end', class: 'savings-ink save-tick' }, svg, App.short(save$.ticks[i]));
    }

    // Bars, one for each year.
    const barWidth = Math.max(1.5, slot - (slot > 9 ? 3 : 1.5));
    for (const layer of stacks) {
      const group = make('g', { 'data-layer': layer.key }, svg);
      rows.forEach((row, i) => {
        if (!layer.values[i]) return;
        const y1 = y(layer.upper[i], year$);
        const tall = y(layer.lower[i], year$) - y1;
        make('rect', { x: mid(i) - barWidth / 2, y: y1, width: barWidth, height: Math.max(0.5, tall - 0.8), fill: layer.hatch ? 'url(#not-covered)' : layer.color }, group);
      });
    }

    // Spending, as steps: one step for each year, so it lines up with the bars.
    if (planned) {
      const d = planned.slice(data.from)
        .map((v, j) => `${j ? 'V' : `M${x(data.from).toFixed(1)} `}${y(v, year$).toFixed(1)}H${x(data.from + j + 1).toFixed(1)}`).join('');
      make('path', { d, fill: 'none', stroke: INK, 'stroke-width': 2, 'data-testid': 'line-planned' }, svg);
    }

    if (savings) {
      const d = savings.map((v, i) => `${i ? 'L' : 'M'}${mid(i).toFixed(1)} ${y(v, save$).toFixed(1)}`).join('');
      const line = { d, fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
      make('path', { ...line, stroke: '#fff', 'stroke-width': narrow ? 5.5 : 6.5 }, svg);
      make('path', { ...line, stroke: SAVINGS, 'stroke-width': narrow ? 3 : 3.5, 'data-testid': 'line-savings' }, svg);
    }

    // The year savings run out.
    if (data.short) {
      const from = x(at(data.short));
      make('line', { x1: from, x2: from, y1: markY + 3, y2: bottom, stroke: SHORT, 'stroke-width': 2 }, svg);
      const text = make('text', { x: from + 4, y: markY, class: 'bad', 'data-testid': 'mark-short' }, svg, `Savings run out ${data.short}`);
      if (from + 4 + text.getComputedTextLength() > width - right) {
        text.setAttribute('x', from - 4);
        text.setAttribute('text-anchor', 'end');
      }
    }

    for (const marker of markers) {
      const cy = bottom + 11 + marker.lane * 17;
      make('line', { x1: marker.cx, x2: marker.cx, y1: bottom, y2: cy - 7, stroke: '#8b999d' }, svg);
      const group = make('g', { 'data-testid': `marker-${marker.year}` }, svg);
      make('circle', { cx: marker.cx, cy, r: 7.5, fill: '#fff', stroke: INK }, group);
      make('text', { x: marker.cx, y: cy + 3.5, 'text-anchor': 'middle', class: 'letter' }, group, marker.letter);
    }

    const every = [1, 2, 5, 10, 20].find((step) => step * slot >= (narrow ? 44 : 60)) ?? 20;
    for (let i = 0; i < n; i += every) {
      make('text', { x: mid(i), y: height - 17, 'text-anchor': 'middle', class: 'year-label' }, svg, rows[i].year);
      make('text', { x: mid(i), y: height - 3, 'text-anchor': 'middle' }, svg, `${rows[i].ages[0]}/${rows[i].ages[1]}`);
    }

    // The numbers for one year, by pointer, tap or arrow keys.
    const column = make('rect', { y: top, height: plot, width: Math.max(slot, 3), fill: INK, 'fill-opacity': 0.12, visibility: 'hidden' }, svg);
    const panel = box.parentElement.querySelector('.numbers');
    const hint = narrow ? '<p class="help">Tap a year to see its numbers.</p>' : '';
    let chosen = -1;

    const show = (i) => {
      chosen = Math.max(0, Math.min(n - 1, i));
      const row = rows[chosen];
      const phase = names.find((p) => p.phase === row.phase);
      const value = (label, amount, color, testid) =>
        `<div data-testid="number-${testid}"><dt><i style="background:${color}"></i>${label}</dt><dd>${money(amount)}</dd></div>`;
      const event = happenings.find((e) => e.year === row.year);
      const caused = causes(plan, row);
      column.setAttribute('x', x(chosen));
      column.setAttribute('visibility', 'visible');
      panel.innerHTML = `
        <strong data-testid="number-year">${row.year}, ages ${row.ages[0]} and ${row.ages[1]} · ${row.working ? 'Working' : esc(phase.name)}</strong>
        ${event ? `<span>${esc(event.text)}</span>` : ''}
        ${row.year === data.short ? '<span>Savings run out</span>' : ''}
        ${caused.map((text) => `<span data-testid="number-cause">${esc(text)}</span>`).join('')}
        <dl>
          ${data.sources.filter((s) => shows(s.key) && s.values[chosen] > 0).map((s) => value(s.from ?? s.name, s.values[chosen], s.color, s.key)).join('')}
          ${planned && !row.working ? value('Planned spending', planned[chosen], '#fff', 'planned') : ''}
          ${savings ? value('Savings at year end', savings[chosen], '#b9a6f2', 'savings') : ''}
        </dl>`;
      panel.classList.add('on');
      if (narrow) {
        panel.style.left = '';
        panel.style.top = '';
        return;
      }
      const shown = svg.getBoundingClientRect().width / width;
      const place = mid(chosen) * shown;
      const wide = panel.offsetWidth;
      panel.style.left = `${Math.max(0, place + 14 + wide <= box.clientWidth ? place + 14 : place - wide - 14)}px`;
      panel.style.top = `${top}px`;
    };
    const hide = () => {
      column.setAttribute('visibility', 'hidden');
      panel.classList.remove('on');
      panel.innerHTML = hint;
    };
    hide();

    const fromPointer = (event) => {
      const area = svg.getBoundingClientRect();
      const px = ((event.clientX - area.left) / area.width) * width;
      show(Math.floor((px - left) / slot));
    };
    svg.addEventListener('pointermove', fromPointer);
    svg.addEventListener('pointerdown', fromPointer);
    // A finger lifting also "leaves", and what it tapped should stay.
    svg.addEventListener('pointerleave', (event) => { if (event.pointerType === 'mouse') hide(); });
    svg.addEventListener('focus', () => { if (chosen < 0 && svg.matches(':focus-visible')) show(0); });
    svg.addEventListener('blur', hide);
    svg.addEventListener('keydown', (event) => {
      const to = { ArrowLeft: chosen - 1, ArrowRight: chosen + 1, Home: 0, End: n - 1 }[event.key];
      if (event.key === 'Escape') {
        chosen = -1;
        hide();
      } else if (to !== undefined) {
        event.preventDefault();
        show(to);
      }
    });
  };
})();
