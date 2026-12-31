// The main chart (ENJ-05): income by source and spending on the right axis, savings on the left.
// Overview and Year by year both use it.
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

  // A color belongs to its source here and in the savings by tax type chart.
  App.TAX_COLORS = { cash: '#f47230', taxable: '#00b894', preTax: '#f2a600', roth: '#ee7fac', hsa: '#008a17' };
  const INK = '#17262b';
  const SAVINGS = '#4a2a9a'; // No bar uses it.
  const SHORT = '#a4232b';

  const MARKETS = [['average', 'Average'], ['poor', 'Poor'], ['strong', 'Strong']];
  // ENJ-07: the steady return behind the chosen market is beside the switch.
  App.marketSwitch = (plan) => `
    <div class="market">
      <span class="help">Market</span>${App.segment('market', 'Market shown', MARKETS, App.state.market)}
      <strong class="steady" data-testid="steady-return">${App.steadyReturn(plan, App.state.market)}</strong>
      <span class="help" data-testid="steady-help">Real markets go up and down. This steady return leads to the same result.</span>
    </div>`;
  App.marketName = () => MARKETS.find(([key]) => key === App.state.market)[1];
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

    const planned = read((r) => r.totalPlannedSpending);

    // What they could spend: planned spending plus the phase's extra. Ready, in the average market only.
    let could = null;
    let gaps = [];
    if (plan.sample.result === 'Ready' && App.state.market === 'average') {
      const phases = plan.sample.phases.map((phase) => {
        const first = rows.findIndex((r) => r.phase === phase.name);
        const last = rows.findLastIndex((r) => r.phase === phase.name);
        return { phase, first, last };
      }).filter((p) => p.first >= 0);
      const extra = rows.map((row) => {
        const { phase } = phases.find((p) => p.phase.name === row.phase);
        const values = phase.extra[plan.pattern];
        if (dollars === 'today') return values.yearlyToday;
        // The sample gives the phase's first year. Later years rise with prices, at 3% (section 8).
        return Math.round((values.yearlyFuture * 1.03 ** (row.year - phase.firstYear)) / 1000) * 1000;
      });
      could = planned.map((v, i) => v + extra[i]);
      gaps = phases.map((p) => ({ first: p.first, last: p.last, amount: App.pick(p.phase.extra[plan.pattern]) }));
    }

    return {
      rows, sources, planned, could, gaps,
      savings: read((r) => r.totalBalance),
      short: market.moneyRunsShortInYear,
      shows: (key) => !App.state.hidden[key],
    };
  }

  // What causes a jump in spending (ENJ-05): long-term care and each goal.
  const SYMBOLS = {
    car: '<path d="M0.5 9V6l2.3-.7L5 1.5h5.2l2.6 3.6 1.7.7V9Z"/><circle cx="4" cy="9" r="1.8" stroke="#fff" stroke-width="0.8"/><circle cx="11" cy="9" r="1.8" stroke="#fff" stroke-width="0.8"/>',
    other: '<path d="M7.5 0 13 5.5 7.5 11 2 5.5Z"/>',
  };
  const symbolFor = (name) => SYMBOLS[name.toLowerCase()] ?? SYMBOLS.other;

  function causes(plan) {
    const rows = plan.sample.markets.average.rows;
    const { careDefault, largeExpenses } = plan.sample.ourPlan; // goals, in the sample file's words
    let care = null;
    const found = /(\d+) years from (\d+), for (.+)$/.exec(careDefault ?? '');
    const who = found ? plan.sample.name.split(' and ').indexOf(found[3]) : -1;
    if (who >= 0) {
      const first = rows[0].year - rows[0].ages[who] + Number(found[2]);
      const last = Math.min(first + Number(found[1]) - 1, rows.at(-1).year);
      if (first >= rows[0].year && first <= last) {
        care = { first, last, name: plan.people[who].name, years: last > first ? `${first}–${last}` : String(first) };
      }
    }
    const expenses = largeExpenses
      .map((e) => ({ ...e, years: e.years.filter((year) => year >= rows[0].year && year <= rows.at(-1).year) }))
      .filter((e) => e.years.length);
    return { care, expenses };
  }

  // Jumps show in the bars and in both spending lines, so their names go when all of those are hidden.
  const showsSpending = (data) => data.sources.some((s) => data.shows(s.key)) || data.shows('planned') || (data.could && data.shows('could'));

  /** Retirement, the end of the mortgage, and the Medicare and Social Security starts, one entry a year. */
  function events(plan) {
    const rows = plan.sample.markets.average.rows;
    const { homes } = plan.sample.ourPlan;
    const list = [[rows[0].year, 'Both stop working']];
    if (homes.mortgageMonthly) list.push([homes.mortgageLastYear, 'Mortgage ends']);
    plan.people.forEach((person, i) => {
      const born = rows[0].year - rows[0].ages[i];
      list.push([born + 65, `${person.name} starts Medicare`], [born + 67, `${person.name} starts Social Security`]);
    });
    const years = [...new Set(list.map(([year]) => year))].filter((year) => year >= rows[0].year && year <= rows.at(-1).year).sort();
    return years.map((year, i) => ({
      year, letter: String.fromCharCode(65 + i), text: App.list(list.filter((item) => item[0] === year).map((item) => item[1])),
    }));
  }

  // --- The panel around the chart ---------------------------------------------

  App.mainChartPanel = (plan, { summary = '' } = {}) => {
    const data = model(plan);
    const item = (key, name, color, kind) => `
      <button type="button" data-action="series" data-value="${key}" data-testid="legend-${key}" aria-pressed="${data.shows(key)}"><i class="${kind}" style="--c:${color}"></i>${name}</button>`;
    const dollars = App.state.dollars === 'today' ? 'Today’s dollars' : 'Future dollars';
    const hidden = [...data.sources.map((s) => s.key), 'planned', ...(data.could ? ['could'] : []), 'savings'].filter((key) => !data.shows(key)).length;
    const { expenses } = causes(plan);
    return `
      <section class="panel main-chart" data-testid="main-chart-panel">
        <h2>Money in, spending and savings</h2>
        ${App.marketSwitch(plan)}
        ${summary}
        <button type="button" class="legend-button" data-action="legend-open" data-testid="legend-button" aria-expanded="${!!App.ui.legendOpen}" aria-controls="main-legend">Show or hide items${hidden ? ` (${hidden} hidden)` : ''}</button>
        <div id="main-legend" class="legend toggles${App.ui.legendOpen ? ' open' : ''}" role="group" aria-label="Show or hide" data-testid="main-legend">
          ${data.sources.map((s) => item(s.key, s.name, s.color, s.hatch ? 'hatch' : 'block')).join('')}
          ${item('planned', 'Planned spending', INK, '')}
          ${data.could ? item('could', 'Could spend', INK, 'dashed') : ''}
          ${item('savings', 'Savings (left axis)', SAVINGS, 'thick')}
        </div>
        <div class="plot">
          <div class="chart" data-chart="main" data-testid="main-chart"></div>
          <div class="numbers" data-testid="main-numbers" aria-live="polite"></div>
        </div>
        ${showsSpending(data) && expenses.length ? `
          <ul class="causes" data-testid="main-expense-key">${expenses.map((e) => `
            <li><svg viewBox="0 0 15 11" aria-hidden="true">${symbolFor(e.name)}</svg> ${esc(e.name)}, ${money(e.amount)}${App.state.dollars === 'future' ? ' in today’s prices' : ''} each time: ${App.list(e.years.map(String))}</li>`).join('')}
          </ul>` : ''}
        <p class="help" data-testid="main-phase-key" hidden></p>
        <ul class="events" data-testid="main-events">
          ${events(plan).map((e) => `<li data-testid="event-${e.year}"><b aria-hidden="true">${e.letter}</b> ${e.year}: ${esc(e.text)}</li>`).join('')}
        </ul>
        <p class="help" data-testid="main-note">${dollars}, before tax. Bars and spending lines are a year; savings are at the end of the year. Ages are below the years.${
          data.could && App.state.dollars === 'future' ? ' Each extra label is the amount in the phase’s first year.' : ''}</p>
      </section>`;
  };

  App.actions['legend-open'] = () => {
    App.ui.legendOpen = !App.ui.legendOpen;
    App.render();
  };

  App.actions.series = (el) => {
    App.state.hidden[el.dataset.value] = !App.state.hidden[el.dataset.value];
    App.render();
  };

  // --- Drawing -----------------------------------------------------------------

  /** An axis of four equal steps that ends just above the highest value shown. */
  function scale(highest) {
    const rough = (highest || 1) / 4;
    const power = 10 ** Math.floor(Math.log10(rough));
    const step = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((m) => m * power).find((s) => s >= rough);
    return { max: step * 4, ticks: [0, 1, 2, 3, 4].map((i) => i * step) };
  }

  const overlaps = (a, b, pad = 3) => a.x1 < b.x2 + pad && b.x1 < a.x2 + pad && a.y1 < b.y2 + pad && b.y1 < a.y2 + pad;

  /** Whether the line from one point to another passes through a box. */
  function crosses([ax, ay], [bx, by], box, pad = 4) {
    let from = 0;
    let to = 1;
    const dx = bx - ax;
    const dy = by - ay;
    for (const [p, q] of [[-dx, ax - box.x1 + pad], [dx, box.x2 + pad - ax], [-dy, ay - box.y1 + pad], [dy, box.y2 + pad - ay]]) {
      if (p === 0) {
        if (q < 0) return false;
      } else if (p < 0) from = Math.max(from, q / p);
      else to = Math.min(to, q / p);
    }
    return from <= to;
  }

  // Where space is short, the labels are tried in other orders: the care label after those for the
  // extra or in three short lines, and the phases from the shortest, from the left or from the right.
  const GAP_ORDERS = [(a, b) => (a.last - a.first) - (b.last - b.first), (a, b) => a.first - b.first, (a, b) => b.first - a.first];
  const ATTEMPTS = GAP_ORDERS.flatMap((_, order) => [[true, false, order], [false, false, order], [true, true, order]]);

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
    const could = data.could && shows('could') ? data.could : null;
    const savings = shows('savings') ? data.savings : null;

    // Both axes fit what is shown.
    let tops = rows.map(() => 0);
    const stacks = sources.map((source) => {
      const lower = tops;
      tops = lower.map((v, i) => v + source.values[i]);
      return { ...source, lower, upper: tops };
    });
    const year$ = scale(Math.max(0, ...tops, ...(planned ?? []), ...(could ?? [])));
    const save$ = scale(Math.max(0, ...(savings ?? [])));

    box.textContent = '';
    box.parentElement.classList.toggle('under', narrow);
    const svg = make('svg', {
      role: 'group', tabindex: 0, 'data-testid': 'main-svg',
      'aria-label': `Income, spending and savings by year, ${App.state.market} market. Use the left and right arrow keys to read a year. The Year by year table has the figures.`,
    }, box);

    // Above the plot: axis titles, then phase names, then the direct marks.
    const titleY = 11;
    const bandY = 29;
    const markY = 45;
    const plot = narrow ? 320 : 300;

    // Below the plot: a lettered marker for each event, then years and ages.
    const lanes = [];
    const markers = events(plan).map((event) => {
      const cx = mid(at(event.year));
      let lane = lanes.findIndex((end) => cx - end >= 17);
      if (lane < 0) lane = lanes.length;
      lanes[lane] = cx;
      return { ...event, cx, lane };
    });
    const below = 10 + lanes.length * 17 + 30;

    const measure = make('text', { class: 'gap-label', x: 0, y: 0 }, svg);
    const textWidth = (text, style = 'gap-label') => {
      measure.setAttribute('class', style);
      measure.textContent = text;
      return measure.getComputedTextLength();
    };

    // Jumps in spending are named first: a symbol over each goal, then long-term care. Then
    // the labels for the extra, which go on the shaded gap where they fit and otherwise just above
    // it. If the plot has no free space for one, room is added above it until every label is clear.
    const jumps = showsSpending(data) ? causes(plan) : { care: null, expenses: [] };
    let room = 0;
    let top = 0;
    let labels = [];
    const y = (value, axis) => top + (1 - value / axis.max) * plot;
    const marks = [{ x: mid(0), text: 'You are here', short: false }];
    if (data.short) marks.push({ x: x(at(data.short)), text: `Savings run out ${data.short}`, short: true });
    // A mark that would run into the one before it goes a line lower.
    let taken = -Infinity;
    let line = 0;
    for (const mark of marks) {
      const long = textWidth(mark.text, mark.short ? 'bad' : 'strong');
      mark.flip = mark.x + 4 + long > width - right;
      const from = mark.flip ? mark.x - 4 - long : mark.x - 2;
      line = from < taken + 6 ? line + 1 : 0;
      taken = from + long;
      mark.y = markY + line * 14;
    }
    const header = Math.max(...marks.map((mark) => mark.y)) + 8;

    const place = ([careFirst, careNarrow, gapOrder]) => {
      const points = savings ? savings.map((v, i) => [mid(i), y(v, save$)]) : [];
      const highest = rows.map((_, i) => Math.min(y(tops[i], year$), planned ? y(planned[i], year$) : Infinity, could ? y(could[i], year$) : Infinity));
      // The years a label covers, with room for the upright edge of a step beside it.
      const under = (area) => rows.map((_, i) => i).filter((i) => x(i) < area.x2 + 3 && x(i + 1) > area.x1 - 3);
      const placed = [];
      // The line for the year savings run out runs down the whole plot.
      const uprights = marks.filter((mark) => mark.short).map((mark) => ({ x1: mark.x - 1, x2: mark.x + 1, y1: mark.y, y2: top + plot }));
      const free = (area) => area.x1 >= mid(0) + 3 && area.x2 <= width - right &&
        !uprights.some((other) => overlaps(area, other, 2)) &&
        !placed.some((other) => overlaps(area, other.area) || (other.leader && crosses(...other.leader, area, 2))) &&
        !points.some((point, i) => i && crosses(points[i - 1], point, area));

      const clear = (leader) => !leader || !placed.some((other) => crosses(...leader, other.area, 2));
      const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

      for (const expense of jumps.expenses) {
        for (const year of expense.years) {
          const i = at(year);
          let best = null;
          for (const shift of [0, -3, 3, -6, 6, -10, 10]) {
            const cx = mid(i) + shift;
            const sides = { x1: cx - 7.5, x2: cx + 7.5 };
            const base = Math.min(...under(sides).map((j) => highest[j])) - 3;
            for (let y2 = base; y2 - 11 >= header; y2 -= 2) {
              const area = { ...sides, y1: y2 - 11, y2 };
              const cost = highest[i] - y2 + Math.abs(shift) * 2;
              if (best && cost >= best.cost) break;
              const leader = highest[i] - y2 > 10 ? [[cx, y2 + 1], [mid(i), highest[i] - 1]] : null;
              if (free(area) && clear(leader)) best = { cost, area, leader };
            }
          }
          if (!best) return null;
          placed.push({ ...best, type: 'expense', name: expense.name, year });
        }
      }

      const placeCare = () => {
        if (!jumps.care) return true;
        const { care } = jumps;
        const first = at(care.first);
        const last = at(care.last);
        const from = x(first);
        const to = x(last + 1);
        const centre = (from + to) / 2;
        const peak = Math.min(...highest.slice(first, last + 1));
        const text = `Care for ${care.name},`;
        const variants = [[`${text} ${care.years}`], [text, care.years], ['Care for', `${care.name},`, care.years]];
        let best = null;
        for (const lines of careNarrow ? variants.slice(-1) : variants) {
          const w = Math.max(...lines.map((line) => textWidth(line, 'care-label'))) + 2;
          const h = lines.length * 13;
          for (let shift = 0; shift <= width; shift += 3) {
            // Beyond this, a label is too far from the care years to beat the best one.
            if (best && shift - (w + to - from) / 2 + lines.length * 6 >= best.cost) break;
            for (const cx of shift ? [centre - shift, centre + shift] : [centre]) {
              const sides = { x1: cx - w / 2, x2: cx + w / 2 };
              if (sides.x1 < mid(0) + 3 || sides.x2 > width - right) continue;
              const base = Math.min(...under(sides).map((j) => highest[j])) - 4;
              for (let y2 = base; y2 - h >= header; y2 -= 3) {
                const area = { ...sides, y1: y2 - h, y2 };
                // A thin line leads to the care years when the label isn't right beside them.
                const end = [clamp(cx, from + 1, to - 1), peak - 1];
                const start = [clamp(end[0], area.x1, area.x2), clamp(end[1], area.y1 - 1, area.y2 + 1)];
                const distance = Math.hypot(end[0] - start[0], end[1] - start[1]);
                const cost = distance + lines.length * 6 + Math.abs(cx - centre) * 0.1;
                if (best && cost >= best.cost) {
                  if (y2 < peak) break; // higher up only gets further away
                  continue;
                }
                if (!free(area)) continue;
                if (distance <= 9) {
                  best = { cost, lines, area, cx, leader: null };
                  continue;
                }
                // Straight to the care years, or slanted to get past another label.
                const starts = [start, [area.x1 + 4, area.y2 + 1], [area.x2 - 4, area.y2 + 1]];
                // The last resort is to point at the side of the columns, a little below their top.
                const ways = [peak - 1, peak + 9].flatMap((py) => [end[0], from + 1, to - 1]
                  .flatMap((px) => starts.map((a) => [a, [px, py]])));
                const way = ways.find(clear);
                if (way) best = { cost, lines, area, cx, leader: way };
              }
            }
          }
        }
        if (best) placed.push({ ...best, type: 'care' });
        return !!best;
      };
      if (careFirst && !placeCare()) return null;

      // On a phone only the first phase's extra is labeled; the others show when a year is tapped.
      const named = (could && planned ? data.gaps : []).map((gap, i) => ({ ...gap, i })).slice(0, narrow ? 1 : undefined);
      const order = named.sort(GAP_ORDERS[gapOrder]);
      for (const gap of order) {
        const amount = `+${money(gap.amount)}`;
        const per = App.per();
        const variants = [[`${amount} ${per} extra`], [`${amount} ${per}`, 'extra'], [amount, `${per} extra`], [amount, per, 'extra']];
        const from = x(gap.first);
        const to = x(gap.last + 1);
        const centre = (from + to) / 2;
        const couldAt = (px) => y(could[Math.max(0, Math.min(n - 1, Math.floor((px - left) / slot)))], year$);
        // A thin line leads to the gap when the label can't sit beside it. It goes straight down where
        // it can, and slants to another part of the gap to get past another label or symbol.
        const leaderFor = (area, cx) => {
          const straight = clamp(cx, from + 2, to - 2);
          if (couldAt(straight) - area.y2 <= 9 && cx <= to + 2) return { line: null };
          for (const end of [straight, clamp(area.x1 + 4, from + 2, to - 2), from + 2, centre, to - 2]) {
            for (const start of [cx, area.x1 + 4, area.x2 - 4]) {
              const line = [[start, area.y2 + 1], [end, couldAt(end) - 1]];
              if (clear(line)) return { line };
            }
          }
          return null;
        };
        let best = null;
        for (const lines of variants) {
          const w = Math.max(...lines.map((line) => textWidth(line))) + 2;
          const h = lines.length * 13;
          const spill = Math.max(0, w - (to - from)) * 0.6; // wider than its own phase
          // Centered over its own phase, so there is no doubt whose it is. At the plot’s edge it may
          // have to sit a little to one side.
          const lowestX = mid(0) + 3 + w / 2;
          const highestX = width - right - w / 2;
          const nearest = Math.min(Math.max(from, lowestX), highestX);
          const furthest = Math.max(Math.min(to, highestX), lowestX);
          for (let shift = 0; shift <= width; shift += 3) {
            for (const cx of shift ? [centre - shift, centre + shift] : [centre]) {
              const area = { x1: cx - w / 2, x2: cx + w / 2 };
              if (cx < nearest - 3 || cx > furthest + 3) continue;
              const near = under(area);
              if (!near.length) continue;
              // Inside the gap: between the two lines, for every year the label covers.
              const ceiling = Math.max(...near.map((i) => y(could[i], year$)));
              const floor = Math.min(...near.map((i) => y(planned[i], year$)));
              if (area.x1 >= from && area.x2 <= to && floor - ceiling >= h + 2) {
                const inside = { ...area, y1: (ceiling + floor - h) / 2, y2: (ceiling + floor + h) / 2 };
                const cost = shift * 0.3 + lines.length * 4 + spill;
                if (free(inside) && (!best || cost < best.cost)) best = { cost, lines, area: inside, cx };
              }
              // Above the gap: the lowest clear space.
              // It costs more the further the label ends up from the gap it names.
              const gapY = couldAt(Math.min(to - 1, cx));
              const lowest = Math.min(...near.map((i) => highest[i])) - 4;
              for (let y2 = lowest; y2 - h >= header; y2 -= 3) {
                const above = { ...area, y1: y2 - h, y2 };
                const cost = 20 + Math.max(0, gapY - y2) + shift * 0.6 + lines.length * 4 + spill;
                if (best && cost >= best.cost) break;
                if (!free(above)) continue;
                const leader = leaderFor(above, cx);
                if (leader) {
                  best = { cost, lines, area: above, cx, leader: leader.line };
                  break;
                }
              }
            }
          }
        }
        if (!best) return null;
        placed.push({ leader: null, ...best, type: 'gap', index: gap.i });
      }
      if (!careFirst && !placeCare()) return null;
      return placed;
    };

    for (; room <= 240; room += 24) {
      top = header + room;
      for (const attempt of ATTEMPTS) {
        labels = place(attempt);
        if (labels) break;
      }
      if (labels) break;
    }
    if (!labels) console.error('No room for the chart labels');
    labels ??= [];
    top = header + room;
    measure.remove();

    const bottom = top + plot;
    const height = bottom + below;
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.setAttribute('height', height);

    const defs = make('defs', {}, svg);
    const hatch = make('pattern', { id: 'not-covered', width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
    make('rect', { width: 6, height: 6, fill: '#fcebec' }, hatch);
    make('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: SHORT, 'stroke-width': 3.5 }, hatch);

    // Axis titles, in each axis's own color.
    make('text', { x: 0, y: titleY, class: 'strong savings-ink', 'data-testid': 'axis-left-title' }, svg, 'Savings (line)');
    make('text', { x: width, y: titleY, 'text-anchor': 'end', class: 'strong', 'data-testid': 'axis-right-title' }, svg,
      narrow ? 'Income, spending a year' : 'Income and spending, a year (bars and thin lines)');

    // Phases, by name when every name fits and by number when one doesn't.
    const names = plan.sample.phases.map((phase, i) => {
      const first = rows.findIndex((r) => r.phase === phase.name);
      const last = rows.findLastIndex((r) => r.phase === phase.name);
      if (first < 0) return null;
      make('rect', { x: x(first), y: bandY - 13, width: x(last + 1) - x(first), height: bottom - bandY + 13, fill: i % 2 ? '#eef1f4' : '#f8f9fa' }, svg);
      const name = App.phaseName(plan, i);
      const text = make('text', { x: (x(first) + x(last + 1)) / 2, y: bandY, 'text-anchor': 'middle', class: 'strong phase-name' }, svg, name);
      return { text, name, number: i + 1, room: x(last + 1) - x(first) - 6 };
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
    const steps = (values) => values.map((v, i) => `${i ? 'V' : `M${x(0).toFixed(1)} `}${y(v, year$).toFixed(1)}H${x(i + 1).toFixed(1)}`).join('');
    if (could && planned) {
      const back = [...rows.keys()].reverse().map((i) => `L${x(i + 1).toFixed(1)} ${y(planned[i], year$).toFixed(1)}H${x(i).toFixed(1)}`).join('');
      make('path', { d: `${steps(could)}${back}Z`, fill: '#1d6b41', 'fill-opacity': 0.18, 'data-testid': 'gap-shade' }, svg);
    }
    if (planned) make('path', { d: steps(planned), fill: 'none', stroke: INK, 'stroke-width': 2, 'data-testid': 'line-planned' }, svg);
    if (could) make('path', { d: steps(could), fill: 'none', stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '4 3', 'data-testid': 'line-could' }, svg);

    if (savings) {
      const d = savings.map((v, i) => `${i ? 'L' : 'M'}${mid(i).toFixed(1)} ${y(v, save$).toFixed(1)}`).join('');
      const line = { d, fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
      make('path', { ...line, stroke: '#fff', 'stroke-width': narrow ? 6 : 7.5 }, svg);
      make('path', { ...line, stroke: SAVINGS, 'stroke-width': narrow ? 3.5 : 4.5, 'data-testid': 'line-savings' }, svg);
    }

    // Direct marks: today, and the year savings run out.
    for (const mark of marks) {
      const color = mark.short ? SHORT : '#52636a';
      make('line', { x1: mark.x, x2: mark.x, y1: mark.y + 3, y2: bottom, stroke: color, 'stroke-width': mark.short ? 2 : 1.2, 'stroke-dasharray': mark.short ? 'none' : '2 3' }, svg);
      make('text', { x: mark.x + (mark.flip ? -4 : mark.short ? 4 : -2), y: mark.y, 'text-anchor': mark.flip ? 'end' : 'start', class: mark.short ? 'bad' : 'strong', 'data-testid': mark.short ? 'mark-short' : 'mark-here' }, svg, mark.text);
    }

    for (const label of labels) {
      if (label.leader) {
        const [[x1, y1], [x2, y2]] = label.leader;
        make('line', { x1, y1, x2, y2, stroke: INK, 'stroke-width': 1 }, svg);
      }
      if (label.type === 'expense') {
        const symbol = make('g', { transform: `translate(${label.area.x1} ${label.area.y1})`, class: 'expense-symbol', 'data-testid': `expense-${label.year}` }, svg);
        symbol.innerHTML = `<title>${esc(label.name)}, ${label.year}</title>${symbolFor(label.name)}`;
        continue;
      }
      const care = label.type === 'care';
      const text = make('text', { class: `${care ? 'care-label' : 'gap-label'} halo`, 'text-anchor': 'middle', 'data-testid': care ? 'care-label' : `gap-label-${label.index + 1}` }, svg);
      label.lines.forEach((line, i) => make('tspan', { x: label.cx, y: label.area.y1 + 10.5 + i * 13 }, text, i < label.lines.length - 1 ? `${line} ` : line));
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
    const happenings = events(plan);
    let chosen = -1;

    const show = (i) => {
      chosen = Math.max(0, Math.min(n - 1, i));
      const row = rows[chosen];
      const phase = names.find((p) => plan.sample.phases[p.number - 1].name === row.phase);
      const value = (label, amount, color, testid) =>
        `<div data-testid="number-${testid}"><dt><i style="background:${color}"></i>${label}</dt><dd>${money(amount)}</dd></div>`;
      const event = happenings.find((e) => e.year === row.year);
      const { care, expenses } = causes(plan);
      const caused = [
        ...(care && row.year >= care.first && row.year <= care.last ? [`long-term care for ${care.name}`] : []),
        ...expenses.filter((e) => e.years.includes(row.year)).map((e) => `a ${e.name.toLowerCase()}`),
      ];
      const gap = data.gaps.find((g) => chosen >= g.first && chosen <= g.last);
      column.setAttribute('x', x(chosen));
      column.setAttribute('visibility', 'visible');
      panel.innerHTML = `
        <strong data-testid="number-year">${row.year}, ages ${row.ages[0]} and ${row.ages[1]} · ${esc(phase.name)}</strong>
        ${event ? `<span>${esc(event.text)}</span>` : ''}
        ${row.year === data.short ? '<span>Savings run out</span>' : ''}
        ${caused.length ? `<span data-testid="number-cause">Spending includes ${esc(App.list(caused))}</span>` : ''}
        <dl>
          ${data.sources.filter((s) => shows(s.key) && s.values[chosen] > 0).map((s) => value(s.from ?? s.name, s.values[chosen], s.color, s.key)).join('')}
          ${planned ? value('Planned spending', planned[chosen], '#fff', 'planned') : ''}
          ${could ? value('Could spend', could[chosen], '#fff', 'could') : ''}
          ${could && gap ? `<div data-testid="number-extra"><dt>Extra ${App.per()}</dt><dd>+${money(gap.amount)}</dd></div>` : ''}
          ${savings ? value('Savings at year end', savings[chosen], '#b9a6f2', 'savings') : ''}
        </dl>`;
      panel.classList.add('on');
      if (narrow) {
        panel.style.left = '';
        panel.style.top = '';
        return;
      }
      const shown = svg.getBoundingClientRect().width / width;
      const place$ = mid(chosen) * shown;
      const wide = panel.offsetWidth;
      panel.style.left = `${Math.max(0, place$ + 14 + wide <= box.clientWidth ? place$ + 14 : place$ - wide - 14)}px`;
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
