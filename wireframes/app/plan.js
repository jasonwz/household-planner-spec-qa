// Our plan and Quick start. Both use the same section components, in the same order (SET-18, NAV-02).
'use strict';

(() => {
  const { esc, money } = App;
  const goalMinimum = () => App.setting('goalMinimum');
  const LEAVE_OUT_HELP = 'Uncheck to leave it out without deleting it.';
  const LOAN_HELP = 'It changes the results only when a sale is planned.';

  /** The plan being edited: the Quick start draft while in Quick start, otherwise the household's. */
  App.editing = () => (App.route().screen === 'quick-start' ? App.draft.plan : App.plan());

  const touch = (what) => {
    const plan = App.editing();
    plan.dirty = true;
    if (what === 'savings') {
      plan.savingsChanged = true;
      plan.updated = 'today'; // the date on Households is when balances were updated
    }
    App.refreshChrome();
  };

  const digits = (text) => {
    const clean = String(text).replace(/[$,\s]/g, '');
    return clean === '' ? null : /^\d+$/.test(clean) ? Number(clean) : NaN;
  };
  const sumOf = (list, key) => App.sum(list.map((item) => item[key] ?? 0));

  // --- Totals of what is typed ------------------------------------------------

  const savingsTotal = App.savingsTotal;
  const spendTotal = (phase) => (phase.baseline === null && phase.lifestyle === null ? null : (phase.baseline ?? 0) + (phase.lifestyle ?? 0));

  /** The overall mix comes from the sample. It is only restated when there is nothing to blend. */
  function overallMix(plan) {
    const invested = plan.savings.filter((a) => a.include && a.type !== 'cash' && a.balance > 0);
    const same = invested.length && invested.every((a) => a.stock === invested[0].stock) ? invested[0].stock : null;
    const stocks = same ?? plan.sample.ourPlan.savings.overallStockPercent;
    const stale = same === null && plan.savingsChanged;
    return { stocks, text: `${stocks}% stocks, ${100 - stocks}% bonds`, stale };
  }

  App.overallMix = overallMix;

  /** Health costs in the household's own retirement year, read from that year of the sample figures. */
  function healthIn(plan) {
    const wanted = Math.max(plan.retirementYear, plan.startYear);
    const rows = plan.sample.markets.average.rows;
    const row = rows.find((r) => r.year === wanted) ?? rows[0];
    return `${money(row.healthCost.today)} in ${row.year}`;
  }
  /** Whether the couple has typed any health amount of their own. */
  const ownHealth = (plan) => [...plan.health.before65, ...plan.health.from65].some((v) => v !== null);

  const careSummary = (plan) => {
    const on = plan.people.filter((_, i) => plan.care[i].on).map((person) => esc(person.name));
    return on.length === 2 ? 'care for both' : on.length ? `care for ${on[0]}` : 'no care';
  };

  // --- The sections -----------------------------------------------------------

  // Nothing that is $0 or off is marked as estimated (NAV-02).
  const mixGuessed = (a) => a.mixEstimated && a.include && a.balance > 0;
  const amountGuessed = (phase, kind) => phase.estimated[kind] && phase[kind] > 0;
  const claimGuessed = (person) => person.claim === 67 && person.benefit > 0;

  const SECTIONS = [
    {
      key: 'about', name: 'About us',
      summary: (p) => `${App.names(p).map(esc).join(' and ')}, retiring ${p.retirementYear}`,
      estimated: (p) => p.people.some((person) => person.lifeTable === 'average'),
    },
    {
      key: 'phases', name: 'Phases',
      summary: (p) => `${p.phases.length} ${p.phases.length === 1 ? 'phase' : 'phases'}, ${p.retirementYear}–${p.lastYear}`,
      estimated: () => false,
    },
    {
      key: 'savings', name: 'Savings',
      summary: (p) => `${money(savingsTotal(p))} · ${overallMix(p).stocks}% stocks`,
      estimated: (p) => p.savings.some(mixGuessed),
    },
    {
      key: 'spending', name: 'Spending',
      summary: (p) => {
        const span = App.spans(p).find((s) => s.inside) ?? { phase: p.phases[0] };
        const total = spendTotal(span.phase);
        return total === null ? 'Nothing typed yet' : `${money(total)} a year in ${esc(span.phase.name)}`;
      },
      estimated: (p) => p.phases.some((phase) => amountGuessed(phase, 'baseline') || amountGuessed(phase, 'lifestyle')),
    },
    {
      key: 'homes', name: 'Homes',
      summary: (p) => (p.homes.length
        ? `${p.homes.length === 1 ? money(p.homes[0].value ?? 0) : `${p.homes.length} homes`}, ${
          p.homes.some((h) => h.payment) ? `mortgage to ${Math.max(...p.homes.filter((h) => h.payment).map((h) => h.lastYear ?? 0))}` : 'no mortgage'}`
        : 'No home'),
      estimated: () => false,
    },
    {
      key: 'income', name: 'Income',
      summary: (p) => `Social Security ${App.list(p.people.map((person) => money(person.benefit)))} a month${p.income.length ? `, ${p.income.length} more` : ''}`,
      estimated: (p) => p.people.some(claimGuessed),
    },
    {
      key: 'health', name: 'Health and care',
      summary: (p) => `${healthIn(p)} · ${careSummary(p)}`,
      estimated: (p) => p.care.some((c) => c.on && !c.confirmed) || !ownHealth(p),
    },
    {
      key: 'legacy', name: 'Legacy',
      summary: (p) => `Plan to leave behind ${money(p.legacy.amount)}`,
      estimated: (p) => p.legacy.amount > 0 && !p.legacy.confirmed,
    },
  ];
  App.SECTIONS = SECTIONS;

  // --- Lines (lists first, NAV-03) -------------------------------------------

  const line = ({ testid, action, id = '', title, detail = '', value = '', tags = '' }) => `
    <li>${action ? `<button type="button" class="line" data-action="${action}" data-id="${id}" data-testid="${testid}">` : `<div class="line fixed" data-testid="${testid}">`}
      <span class="what"><strong>${title}</strong>${tags}<small>${detail}</small></span>
      <span class="how" data-testid="${testid}-value">${value}</span>
    ${action ? '<span class="edit" aria-hidden="true">›</span></button>' : '</div>'}</li>`;
  const lines = (testid, items) => `<ul class="lines" data-testid="${testid}">${items.join('')}</ul>`;
  const addButton = (action, text, testid, disabled = false) =>
    `<button type="button" class="add" data-action="${action}" data-testid="${testid}"${disabled ? ' disabled' : ''}>+ ${text}</button>`;

  // --- About us ---------------------------------------------------------------

  function about(plan) {
    const ages = App.agesIn(plan, plan.lastYear);
    return lines('about-list', [
      ...plan.people.map((person, i) => line({
        testid: `person-${i + 1}`, action: 'edit-person', id: i, title: esc(person.name),
        detail: `Born ${person.born} · ${person.lifeTable} life table`,
        tags: person.lifeTable === 'average' ? App.tag() : '',
      })),
      line({
        testid: 'retirement-year', action: 'edit-retirement', title: 'Both retired from', value: plan.retirementYear,
        detail: `The first full year without pay from a main job${plan.retirementYear > plan.startYear ? `<br><span data-testid="new-savings-note">${NEW_SAVINGS_NOTE}</span>` : ''}`,
      }),
      line({ testid: 'plan-last-year', action: 'edit-last-year', title: 'The plan’s last year', detail: `At ages ${ages[0]} and ${ages[1]}`, value: plan.lastYear }),
    ]);
  }

  const RETIRE_QUESTION = 'What will be the first full year you’re BOTH retired?';
  const RETIRE_NOTE = 'One of you may stop earlier. Until this year, we assume the pay still coming in covers your spending.';
  const NEW_SAVINGS_NOTE = 'New savings before then aren’t counted. If you save more, you’ll be better off than this shows.';

  function retirementError(plan, year) {
    if (!Number.isInteger(year) || year < 1990) return 'Type a year, such as 2027.';
    if (year > plan.startYear + 5) return `Choose ${plan.startYear + 5} or earlier. The app covers up to 5 working years.`;
  }

  App.actions['edit-person'] = (el) => {
    const plan = App.editing();
    const person = plan.people[el.dataset.id];
    App.drawer({
      title: person.name,
      fields: [
        { key: 'name', label: 'Name or nickname', type: 'text', value: person.name },
        { key: 'born', label: 'Birth year', type: 'year', value: person.born },
        { key: 'lifeTable', label: 'Life table', type: 'select', value: person.lifeTable, options: [['average', 'Average'], ['female', 'Female'], ['male', 'Male']] },
      ],
      save: (v) => {
        if (!v.name) return 'Type a name.';
        if (!v.born || v.born < 1900 || v.born > 2010) return 'Type a birth year, such as 1970.';
        Object.assign(person, v);
        touch();
      },
    });
  };
  App.actions['edit-retirement'] = () => {
    const plan = App.editing();
    App.drawer({
      title: 'Retirement year',
      fields: [{ key: 'year', label: RETIRE_QUESTION, type: 'year', value: plan.retirementYear, help: RETIRE_NOTE }],
      save: (v) => {
        const error = retirementError(plan, v.year);
        if (error) return error;
        plan.retirementYear = v.year;
        touch();
      },
    });
  };
  // The 2062 figure is the PRD's example for Alex and Sam (RDY-02): ages 92 and 90.
  const EXAMPLE = { source: 'alex-sam', year: 2062, longer: '4 in 10' };

  /** What choosing a year would mean, shown while it is typed. */
  function lastYearEffect(plan, year) {
    if (!Number.isInteger(year) || year < plan.startYear + 5 || year > plan.startYear + 99 || year === plan.sample.planLastYear) return '';
    const ages = App.agesIn(plan, year);
    const example = plan.source === EXAMPLE.source && year === EXAMPLE.year
      ? `<p><strong data-testid="last-year-example">About ${EXAMPLE.longer} couples your age would need their money to last longer.</strong></p>` : '';
    return `<div data-testid="last-year-result"><p>In ${year} you would be ${ages[0]} and ${ages[1]}.</p>${example}
      <p class="help">This mockup doesn’t recalculate the success rate.</p></div>`;
  }

  App.actions['edit-last-year'] = () => {
    const plan = App.editing();
    App.drawer({
      title: 'The plan’s last year',
      fields: [
        { key: 'year', label: 'Plan to this year', type: 'year', value: plan.lastYear, help: `The app’s own year is ${plan.sample.planLastYear}. Choose an earlier or later one, at least 5 years ahead.` },
        { key: 'effect', type: 'note', render: (v) => lastYearEffect(plan, v.year) },
      ],
      save: (v) => {
        if (!v.year || v.year < plan.startYear + 5) return `Choose ${plan.startYear + 5} or later.`;
        if (v.year > plan.startYear + 99) return `Choose ${plan.startYear + 99} or earlier.`;
        if (v.year !== plan.lastYear) {
          App.setLastYear(plan, v.year);
          App.refreshChrome();
        }
      },
    });
  };

  // --- Phases: names and dates only (SET-06) -----------------------------------

  const selected = (plan) => plan.phases.find((p) => p.id === App.ui.phase) ?? plan.phases[0];

  function phases(plan) {
    const spans = App.spans(plan);
    const inside = spans.filter((s) => s.inside);
    const current = selected(plan);
    const span = spans.find((s) => s.phase === current);
    return `
      <p class="help">Names and dates only. Drag a dividing line or use its arrow keys, or type the years below. Click a phase to rename it.</p>
      <div class="timeline" data-testid="timeline">
        <div class="track">
          ${inside.map((s) => `
            <button type="button" class="segment-phase c${s.index + 1}" data-action="select-phase" data-id="${s.phase.id}" data-seg="${s.phase.id}" data-testid="timeline-phase-${s.index + 1}" aria-pressed="${s.phase === current}">
              <span class="long"><span data-name>${esc(s.phase.name)}</span><small data-length></small></span><span class="short">${s.index + 1}</span>
            </button>`).join('')}
          ${inside.slice(1).map((s, i) => `
            <div class="divider" role="slider" tabindex="0" data-handle="${inside[i].phase.id}" data-testid="divider-${i + 1}"
              aria-label="Where ${esc(inside[i].phase.name)} ends and ${esc(s.phase.name)} begins"></div>`).join('')}
        </div>
        <div class="scale" data-testid="timeline-ages">
          ${['start', ...inside.slice(1).map((s) => s.phase.id), 'end'].map((mark) => `<span data-mark="${mark}"><b></b><small></small></span>`).join('')}
        </div>
      </div>
      <p class="help">The lower numbers are ${App.names(plan).map(esc).join(' and ')}’s ages.</p>
      <div class="phase-editor" data-testid="phase-editor">
        <label for="phase-name">Name of phase ${plan.phases.indexOf(current) + 1}</label>
        <input id="phase-name" type="text" maxlength="60" value="${esc(current.name)}" data-change="phase-name" data-id="${current.id}" data-testid="phase-name-input">
        <button type="button" data-action="split-phase" data-testid="split-phase"${plan.phases.length >= 6 || !span.inside || span.last - span.first < 1 ? ' disabled' : ''}>Split in two</button>
        <button type="button" data-action="remove-phase" data-testid="remove-phase"${plan.phases.length <= 1 ? ' disabled' : ''}>Remove</button>
      </div>
      <ol class="phase-list" data-testid="phase-list">
        ${spans.map((s) => `
          <li data-row="${s.phase.id}" data-testid="phase-row-${s.index + 1}">
            <button type="button" class="linkish name" data-action="select-phase" data-id="${s.phase.id}" data-testid="phase-row-${s.index + 1}-name"><i class="dot c${s.index + 1}">${s.index + 1}</i> <span data-name>${esc(s.phase.name)}</span></button>
            <span class="years"><span data-first data-testid="phase-row-${s.index + 1}-first"></span> to
              ${s.phase.last === null
                ? `<span data-testid="phase-row-${s.index + 1}-last">the end of the plan</span>`
                : `<input class="year" type="number" data-change="phase-end" data-id="${s.phase.id}" data-testid="phase-row-${s.index + 1}-last" aria-label="Last year of ${esc(s.phase.name)}" value="${s.phase.last}">`}</span>
            <span class="ages" data-ages data-testid="phase-row-${s.index + 1}-ages"></span>
          </li>`).join('')}
      </ol>
      <p class="warn" id="phase-error" data-testid="phase-error" role="alert"></p>
      ${addButton('add-phase', 'Add a phase', 'add-phase', plan.phases.length >= 6 || lengthOf(longest(plan)) < 2)}
      <p class="help">“Add a phase” splits the longest one and copies its spending. To split another, select it and use “Split in two.” Up to 6.</p>`;
  }

  /** Positions and dates, updated in place so that dragging and typing are not interrupted. */
  function layoutPhases() {
    const root = document.querySelector('[data-testid="timeline"]');
    if (!root) return;
    const plan = App.editing();
    const spans = App.spans(plan);
    const inside = spans.filter((s) => s.inside);
    const start = plan.retirementYear;
    const total = plan.lastYear - start + 1;
    const percent = (year) => ((year - start) / total) * 100;
    for (const s of inside) {
      const seg = root.querySelector(`[data-seg="${s.phase.id}"]`);
      seg.style.left = `${percent(s.first)}%`;
      seg.style.width = `${percent(s.last + 1) - percent(s.first)}%`;
      seg.classList.remove('tight');
      // The drag handles cover each end, so a narrow phase shows its number.
      seg.classList.toggle('tight', seg.clientWidth < 72 || seg.querySelector('.long').scrollWidth > seg.clientWidth - 8);
      seg.querySelector('[data-length]').textContent = yearsText(lengthOf(s));
      seg.title = `${s.phase.name}, ${s.first}–${s.last}, ${yearsText(lengthOf(s))}`;
    }
    inside.slice(1).forEach((s, i) => {
      const handle = root.querySelector(`[data-handle="${inside[i].phase.id}"]`);
      handle.style.left = `${percent(s.first)}%`;
      handle.setAttribute('aria-valuemin', inside[i].first + 1);
      handle.setAttribute('aria-valuemax', s.last);
      handle.setAttribute('aria-valuenow', s.first);
      handle.setAttribute('aria-valuetext', `${s.phase.name} begins in ${s.first}`);
    });
    const marks = [['start', start], ...inside.slice(1).map((s) => [s.phase.id, s.first]), ['end', plan.lastYear]];
    let taken = -Infinity;
    const scale = root.querySelector('.scale');
    const width = scale.clientWidth;
    const room = 52;
    for (const [mark, year] of marks) {
      const node = scale.querySelector(`[data-mark="${mark}"]`);
      const at = mark === 'end' ? width - room : Math.min((percent(year) / 100) * width, width - room);
      node.querySelector('b').textContent = year;
      node.querySelector('small').textContent = App.agesIn(plan, year).join(' · ');
      node.style.left = `${at}px`;
      const hide = mark !== 'start' && mark !== 'end' && (at < taken + room || at > width - 2 * room);
      node.hidden = hide;
      if (!hide) taken = at;
    }
    for (const s of spans) {
      const row = document.querySelector(`[data-row="${s.phase.id}"]`);
      row.querySelector('[data-first]').textContent = s.inside ? s.first : '—';
      row.classList.toggle('outside', !s.inside);
      row.querySelector('[data-ages]').innerHTML = s.inside
        ? `${yearsText(lengthOf(s))} · ages ${App.agesIn(plan, s.first).join(' and ')} to ${App.agesIn(plan, s.last).join(' and ')}`
        : 'Outside the plan. Kept, but not used.';
      const input = row.querySelector('input');
      if (input && document.activeElement !== input) input.value = s.phase.last;
    }
  }
  App.layoutPhases = layoutPhases;

  /** Moves the end of a phase. Every phase keeps at least one year. */
  function setEnd(plan, id, year) {
    const spans = App.spans(plan);
    const i = spans.findIndex((s) => s.phase.id === id);
    const low = spans[i].first;
    const next = spans[i + 1];
    const high = (next.phase.last ?? plan.lastYear) - 1;
    if (!Number.isInteger(year) || year < low || year > high) return { low, high };
    if (spans[i].phase.last !== year) {
      spans[i].phase.last = year;
      touch();
    }
    return null;
  }

  App.actions['select-phase'] = (el) => {
    App.ui.phase = el.dataset.id;
    App.render();
    document.querySelector('[data-testid="phase-name-input"]')?.focus();
  };
  App.changes['phase-name'] = (input) => {
    const plan = App.editing();
    const phase = plan.phases.find((p) => p.id === input.dataset.id);
    const name = input.value.trim().slice(0, 60);
    if (!name) {
      input.value = phase.name;
      return;
    }
    phase.name = name;
    document.querySelector(`[data-seg="${phase.id}"] [data-name]`)?.replaceChildren(name);
    document.querySelector(`[data-row="${phase.id}"] [data-name]`).textContent = name;
    touch();
    layoutPhases();
  };
  App.changes['phase-end'] = (input) => {
    const plan = App.editing();
    const problem = setEnd(plan, input.dataset.id, Number(input.value));
    const message = document.getElementById('phase-error');
    message.textContent = problem ? (problem.low > problem.high ? 'The next phase has no year to spare.' : `Choose a year from ${problem.low} to ${problem.high}.`) : '';
    if (problem) input.value = plan.phases.find((p) => p.id === input.dataset.id).last;
    layoutPhases();
  };
  const lengthOf = (span) => (span.inside ? span.last - span.first + 1 : 0);
  const yearsText = (n) => `${n} ${n === 1 ? 'year' : 'years'}`;
  /** The longest phase, and the earlier one when two are equally long (see Q-69). */
  const longest = (plan) => App.spans(plan).reduce((best, s) => (lengthOf(s) > lengthOf(best) ? s : best));

  function splitPhase(phase) {
    const plan = App.editing();
    const span = App.spans(plan).find((s) => s.phase === phase);
    if (plan.phases.length >= 6 || lengthOf(span) < 2) {
      document.getElementById('phase-error').textContent = 'Pick a phase of 2 years or more to split.';
      return;
    }
    const copy = {
      id: plan.nextId(), name: 'New phase', last: phase.last, baseline: phase.baseline, lifestyle: phase.lifestyle,
      estimated: { ...phase.estimated },
    };
    phase.last = span.first + Math.ceil((span.last - span.first + 1) / 2) - 1;
    plan.phases.splice(plan.phases.indexOf(phase) + 1, 0, copy);
    App.ui.phase = copy.id;
    touch();
    App.render();
    const name = document.querySelector('[data-testid="phase-name-input"]');
    name.focus();
    name.select();
  }
  App.actions['split-phase'] = () => splitPhase(selected(App.editing()));
  App.actions['add-phase'] = () => splitPhase(longest(App.editing()).phase);
  App.actions['remove-phase'] = () => {
    const plan = App.editing();
    if (plan.phases.length <= 1) return;
    const i = plan.phases.indexOf(selected(plan));
    const [removed] = plan.phases.splice(i, 1);
    // The one before runs longer. If the first goes, the next starts in the retirement year.
    if (i > 0) plan.phases[i - 1].last = removed.last;
    App.ui.phase = plan.phases[Math.max(0, i - 1)].id;
    App.ui.spendColumn = 0;
    touch();
    App.render();
  };

  // Dragging a dividing line, or moving it with the arrow keys.
  document.addEventListener('pointerdown', (event) => {
    const handle = event.target.closest('[data-handle]');
    if (!handle) return;
    event.preventDefault();
    handle.focus();
    handle.setPointerCapture(event.pointerId);
    const track = handle.parentElement;
    const move = (e) => {
      const plan = App.editing();
      const rect = track.getBoundingClientRect();
      const boundary = plan.retirementYear + Math.round(((e.clientX - rect.left) / rect.width) * (plan.lastYear - plan.retirementYear + 1));
      const spans = App.spans(plan);
      const i = spans.findIndex((s) => s.phase.id === handle.dataset.handle);
      const high = (spans[i + 1].phase.last ?? plan.lastYear) - 1;
      setEnd(plan, handle.dataset.handle, Math.max(spans[i].first, Math.min(high, boundary - 1)));
      layoutPhases();
    };
    const stop = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', stop);
      handle.removeEventListener('pointercancel', stop);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', stop);
    handle.addEventListener('pointercancel', stop);
  });
  document.addEventListener('keydown', (event) => {
    const handle = event.target.closest?.('[data-handle]');
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!handle || !step) return;
    event.preventDefault();
    const plan = App.editing();
    setEnd(plan, handle.dataset.handle, plan.phases.find((p) => p.id === handle.dataset.handle).last + step);
    layoutPhases();
  });

  // --- Savings ------------------------------------------------------------------

  const ownerName = (plan, account) =>
    account.owner === 'joint' ? 'Joint' : account.owner === 'split' ? 'Split between you' : esc(plan.people[account.owner].name);
  const typeName = (account) =>
    account.type === 'preTax' && account.owner !== 'split'
      ? `Pre-tax, ${account.planType === 'ira' ? 'IRA' : account.planType === 'government457b' ? '457(b)' : 'employer plan'}`
      : App.TAX_TYPES[account.type];

  const savingsFoot = (plan) => {
    const mix = overallMix(plan);
    return `
      <div class="totals">
        <div><span>Total</span><strong data-testid="savings-total">${money(savingsTotal(plan))}</strong></div>
        <div><span>Your overall mix</span><strong data-testid="savings-mix">${mix.text}</strong></div>
      </div>
      ${mix.stale ? '<p class="help" data-testid="savings-mix-note">The overall mix is the sample’s. This mockup doesn’t recalculate it.</p>' : ''}`;
  };

  function savings(plan) {
    return `
      ${lines('savings-list', plan.savings.map((a, i) => line({
        testid: `savings-${i + 1}`, action: 'edit-account', id: a.id, title: esc(a.name),
        detail: `${ownerName(plan, a)} · ${typeName(a)}${a.type === 'cash' ? '' : ` · ${App.mixName(a.stock)}`}`,
        tags: `${mixGuessed(a) ? App.tag() : ''}${a.include ? '' : App.tag('left out')}`,
        value: money(a.balance),
      })))}
      ${addButton('add-account', 'Add savings', 'add-savings')}
      ${savingsFoot(plan)}`;
  }

  const mixOptions = [...App.PRESETS.map(([key, label, share]) => [key, `${label} (${share}% stocks)`]), ['typed', 'Type a percentage']];

  function accountDrawer(account) {
    const plan = App.editing();
    const isNew = !account;
    const a = account ?? { name: '', owner: 'joint', type: 'taxable', balance: null, stock: 60, mixEstimated: true, include: true, planType: 'ira', left55: true, costBasis: 50 };
    const preset = App.PRESETS.find(([, , share]) => share === a.stock);
    App.drawer({
      title: isNew ? 'Add savings' : a.name,
      fields: [
        { key: 'name', label: 'Name', type: 'text', value: a.name },
        { key: 'type', label: 'Tax type', type: 'select', value: a.type, options: Object.entries(App.TAX_TYPES) },
        { key: 'owner', label: 'Owner', type: 'select', value: String(a.owner), options: [['joint', 'Joint'], ...plan.people.map((p, i) => [String(i), p.name]), ...(a.owner === 'split' ? [['split', 'Split between you']] : [])] },
        { key: 'balance', label: 'Balance', type: 'money', value: a.balance, help: 'Rounded to the nearest $1,000.' },
        { key: 'mix', label: 'Investment mix', type: 'select', value: preset ? preset[0] : 'typed', options: mixOptions, show: (v) => v.type !== 'cash' },
        { key: 'stock', label: 'Percent in stocks', type: 'number', value: a.stock, help: 'The rest is bonds.', show: (v) => v.type !== 'cash' && v.mix === 'typed' },
        { key: 'costBasis', label: 'Cost basis, percent', type: 'number', value: a.costBasis ?? 50, help: 'The share of today’s value that you originally paid. It will be used for tax later.', show: (v) => v.type === 'taxable' },
        { key: 'planType', label: 'Kind of plan', type: 'select', value: a.planType, options: [['employerPlan', 'Employer plan'], ['government457b', 'Government 457(b)'], ['ira', 'IRA']], show: (v) => v.type === 'preTax' },
        { key: 'left55', label: 'Did you leave, or will you leave, this employer in or after the year you turned 55?', type: 'checkbox', value: a.left55, show: (v) => v.type === 'preTax' && v.planType === 'employerPlan' },
        { key: 'include', label: 'Count this in the plan', type: 'checkbox', value: a.include, help: LEAVE_OUT_HELP },
      ],
      save: (v) => {
        if (!v.name) return 'Type a name.';
        if (v.balance === null || Number.isNaN(v.balance)) return 'Type a balance, such as 150,000.';
        if (v.owner === 'joint' && !['cash', 'taxable'].includes(v.type)) return 'Only cash and taxable savings can be joint.';
        const stock = v.type === 'cash' ? null : v.mix === 'typed' ? v.stock : App.PRESETS.find(([key]) => key === v.mix)[2];
        if (v.type !== 'cash' && !(stock >= 0 && stock <= 100)) return 'Type a percentage from 0 to 100.';
        const changedMix = stock !== a.stock || v.mix !== (preset ? preset[0] : 'typed');
        const next = {
          name: v.name, type: v.type, owner: ['joint', 'split'].includes(v.owner) ? v.owner : Number(v.owner),
          balance: Math.round(v.balance / 1000) * 1000, stock, costBasis: v.type === 'taxable' ? v.costBasis : null,
          planType: v.planType, left55: v.left55, include: v.include,
          mixEstimated: v.type !== 'cash' && a.mixEstimated && !changedMix,
        };
        if (isNew) plan.savings.push({ id: plan.nextId(), ...next });
        else Object.assign(a, next);
        touch('savings');
      },
      remove: isNew ? null : () => {
        plan.savings.splice(plan.savings.indexOf(a), 1);
        touch('savings');
      },
    });
  }
  App.actions['add-account'] = () => accountDrawer(null);
  App.actions['edit-account'] = (el) => accountDrawer(App.editing().savings.find((a) => a.id === el.dataset.id));

  // --- Spending: one column for each phase (SET-04) -----------------------------

  const shown = (yearly) => (yearly === null ? null : App.state.unit === 'monthly' ? Math.round(yearly / 12) : yearly);
  const shownTotal = (phase) => (spendTotal(phase) === null ? '—' : money((shown(phase.baseline) ?? 0) + (shown(phase.lifestyle) ?? 0)));

  /** The one spending table, in Our plan and What if?: a column for each phase (SET-04, CMP-02). */
  App.spendTable = ({ plan, spans, prefix = '', cell, total, changed = () => false }) => {
    const column = Math.min(App.ui.spendColumn ?? 0, spans.length - 1);
    const row = (kind, label) => `
      <tr><th scope="row">${label}</th>${spans.map((s, i) => `<td data-col="${i}">${cell(s, i, kind, label)}</td>`).join('')}</tr>`;
    return `
      <div class="switch-row">
        <span class="help">Type amounts in today’s dollars</span>
        ${App.segment('unit', 'Type amounts by month or year', [['monthly', 'a month'], ['yearly', 'a year']], App.state.unit)}
      </div>
      <div class="column-picker" role="group" aria-label="Phase shown">
        ${spans.map((s, i) => `<button type="button" class="${changed(s) ? 'has-change' : ''}" data-action="spend-column" data-value="${i}" data-testid="${prefix}spend-phase-${i + 1}" aria-pressed="${i === column}">${esc(s.phase.name)}</button>`).join('')}
      </div>
      <table class="spend" data-show="${column}" data-testid="${prefix}spending-table">
        <thead><tr><td></td>${spans.map((s, i) => `
          <th scope="col" data-col="${i}" data-testid="${prefix}spend-head-${i + 1}">${esc(s.phase.name)}<small>${App.phaseYears(plan, s)}</small></th>`).join('')}</tr></thead>
        <tbody>
          ${row('baseline', 'Essentials')}
          ${row('lifestyle', 'Lifestyle')}
          <tr class="total"><th scope="row">Total</th>${spans.map((s, i) => `<td data-col="${i}" data-total="${i}" data-testid="${prefix}total-${i + 1}">${total(s, i)}</td>`).join('')}</tr>
        </tbody>
      </table>
      <p class="warn" id="spend-error" data-testid="${prefix}spend-error" role="alert"></p>`;
  };
  /** A phase's years and both ages (SET-04). */
  App.phaseYears = (plan, span) => {
    if (!span.inside) return 'outside the plan';
    const ages = plan.people.map((person) => `${span.first - person.born}–${span.last - person.born}`);
    return `${span.first}–${span.last}<span>ages ${ages.join(' and ')}</span>`;
  };
  App.shownAmount = shown;
  App.readAmount = digits;

  function spendingTable(plan) {
    const table = App.spendTable({
      plan,
      spans: App.spans(plan),
      cell: (s, i, kind, label) => `
        <span class="money-box">$<input type="text" inputmode="numeric" class="money" data-change="spend" data-index="${i}" data-kind="${kind}" data-testid="${kind}-${i + 1}"
          aria-label="${label} in ${esc(s.phase.name)}, ${App.per(App.state.unit)}" value="${shown(s.phase[kind])?.toLocaleString('en-US') ?? ''}"></span>
        <span class="tag" data-estimated="${kind}-${i}" data-testid="${kind}-${i + 1}-estimated"${amountGuessed(s.phase, kind) ? '' : ' hidden'}>estimated</span>`,
      total: (s) => shownTotal(s.phase),
    });
    return `${table}
      <p class="help" data-testid="spending-meaning">Essentials are must-have spending. Lifestyle is everything you’d like on top. The mortgage, health and care costs are added separately.</p>
      <div id="phase-checks">${phaseChecks(plan)}</div>
      <details data-testid="did-you-include">
        <summary data-testid="did-you-include-toggle">Did you include?</summary>
        <p class="help">Roof and home repairs, property tax and home insurance, cars under ${money(goalMinimum())}, dental, vision and hearing, travel, gifts and investment adviser fees. A $25,000 roof every 20 years is about $1,250 a year.</p>
      </details>`;
  }

  // --- Entry checks (SET-15): questions, never blocks ----------------------------

  const checkList = (testid, texts) => texts.filter(Boolean).map((text) => `<p class="note check-note" data-testid="${testid}">${text}</p>`).join('');
  const phaseChecks = (plan) => checkList('entry-check-phase', App.spans(plan).filter((s) => s.inside)
    .map((s) => App.entryCheck(plan, s.phase.name, spendTotal(s.phase) ?? 0, ' a year')));
  const goalChecks = (plan) => checkList('entry-check-goal', plan.goals.filter((goal) => goal.on)
    .map((goal) => App.entryCheck(plan, goal.name, goal.amount)));

  /** A goal's schedule, also shown in What if? (CMP-02). */
  App.goalSchedule = (goal, first = goal.first) =>
    `${goal.label === 'baseline' ? 'essentials' : goal.label} · ${goal.every ? `every ${goal.every} years, ${first} to ${goal.last ?? 'the end of the plan'}` : `once, in ${first}`}`;

  function goals(plan) {
    return `
      <h3>Goals</h3>
      <p class="help">A single cost of ${money(goalMinimum())} or more, once or repeated, such as a car, a wedding or a home bought with cash.</p>
      ${lines('expense-list', plan.goals.map((e, i) => line({
        testid: `expense-${i + 1}`, action: 'edit-expense', id: e.id, title: esc(e.name),
        detail: `${App.goalSchedule(e)}${e.on ? '' : '. Left out of the plan. Nothing is deleted.'}`,
        tags: e.on ? '' : App.tag('left out'), value: `${money(e.amount)}${e.every ? ' each' : ''}`,
      })))}
      ${goalChecks(plan)}
      ${addButton('add-expense', 'Add a goal', 'add-expense')}`;
  }

  const spending = (plan) => `${spendingTable(plan)}${goals(plan)}`;

  App.changes.spend = (input) => {
    const plan = App.editing();
    const i = Number(input.dataset.index);
    const kind = input.dataset.kind;
    const typed = digits(input.value);
    const error = document.getElementById('spend-error');
    if (typed === null || Number.isNaN(typed)) {
      error.textContent = 'Type a whole number of dollars. $0 is fine.';
      input.value = shown(plan.phases[i][kind])?.toLocaleString('en-US') ?? '';
      return;
    }
    error.textContent = '';
    const yearly = App.state.unit === 'monthly' ? typed * 12 : typed;
    plan.phases[i][kind] = yearly;
    plan.phases[i].estimated[kind] = false;
    // A later phase follows the first until one of its own amounts is typed (SET-04).
    if (i === 0) {
      for (const phase of plan.phases.slice(1)) {
        if (phase[kind] === null || App.follows(phase)) {
          phase[kind] = yearly;
          phase.estimated[kind] = true;
        }
      }
    }
    plan.phases.forEach((phase, n) => {
      const cell = document.querySelector(`input[data-kind="${kind}"][data-index="${n}"]`);
      cell.value = shown(phase[kind])?.toLocaleString('en-US') ?? '';
      document.querySelector(`[data-estimated="${kind}-${n}"]`).hidden = !amountGuessed(phase, kind);
      document.querySelector(`[data-total="${n}"]`).textContent = shownTotal(phase);
    });
    document.getElementById('phase-checks').innerHTML = phaseChecks(plan);
    touch();
  };
  App.actions.unit = (el) => {
    App.state.unit = el.dataset.value;
    App.render();
  };
  App.actions['spend-column'] = (el) => {
    App.ui.spendColumn = Number(el.dataset.value);
    App.render();
  };

  /** `tried` takes a goal added in Dream bigger or What if?, which isn't saved yet. */
  function goalDrawer(goal, tried) {
    const plan = App.editing();
    const isNew = !goal;
    const e = goal ?? { name: '', amount: null, label: 'baseline', first: plan.retirementYear, every: null, last: null, on: true };
    App.drawer({
      title: isNew ? 'Add a goal' : e.name,
      fields: [
        { key: 'name', label: 'Name', type: 'text', value: e.name },
        { key: 'amount', label: 'Amount each time, in today’s dollars', type: 'money', value: e.amount },
        { key: 'label', label: 'Label', type: 'select', value: e.label, options: [['baseline', 'Essentials'], ['lifestyle', 'Lifestyle']] },
        { key: 'first', label: 'First year', type: 'year', value: e.first },
        { key: 'every', label: 'Repeats every this many years', type: 'number', value: e.every, help: 'Leave empty if it happens once.' },
        { key: 'last', label: 'Last year', type: 'year', value: e.last, help: 'Leave empty to repeat to the end of the plan.', show: (v) => !!v.every },
        ...(tried ? [] : [{ key: 'on', label: 'Count this in the plan', type: 'checkbox', value: e.on, help: LEAVE_OUT_HELP }]),
      ],
      save: (v) => {
        if (!v.name) return 'Type a name.';
        if (!(v.amount >= goalMinimum())) return `Goals start at ${money(goalMinimum())}. Add anything smaller to your yearly totals.`;
        if (!v.first) return 'Type the first year.';
        if (v.every !== null && !(v.every >= 1 && v.every <= 50)) return 'Repeat every 1 to 50 years, or leave it empty.';
        if (v.every && v.last && v.last < v.first) return 'The last year can’t come before the first.';
        const next = { ...v, every: v.every ?? null, last: v.every ? v.last : null };
        if (tried) {
          tried({ on: true, ...next });
          return;
        }
        if (isNew) plan.goals.push({ id: plan.nextId(), ...next });
        else Object.assign(e, next);
        touch();
      },
      remove: isNew ? null : () => {
        plan.goals.splice(plan.goals.indexOf(e), 1);
        touch();
      },
    });
  }
  App.goalDrawer = goalDrawer;
  App.actions['add-expense'] = () => goalDrawer(null);
  App.actions['edit-expense'] = (el) => goalDrawer(App.editing().goals.find((e) => e.id === el.dataset.id));

  // --- Homes --------------------------------------------------------------------

  function homes(plan) {
    const sale = (h) => {
      if (!h.saleYear) return '';
      const estimate = App.homeSale(plan, h);
      return ` · sell in ${h.saleYear}${estimate ? `, bringing ${App.saleText(estimate)} (an estimate, before tax)` : ''}`;
    };
    return `
      ${lines('home-list', plan.homes.map((h, i) => line({
        testid: `home-${i + 1}`, action: 'edit-home', id: h.id, title: esc(h.name),
        detail: `${h.kind === 'main' ? 'Main home' : 'Second home or rental'} · ${h.payment ? `mortgage ${money(h.payment)} a month, last payment in ${h.lastYear}` : 'no mortgage'}${sale(h)}`,
        value: h.value === null ? '' : money(h.value),
      })))}
      ${addButton('add-home', 'Add a home', 'add-home', plan.homes.length >= 2)}
      <p class="help">A home you haven’t planned to sell never counts toward being ready. If selling changes what you spend, start a phase that year and change its essentials. A next home bought with cash is a goal.</p>`;
  }

  /** CAL-37, step by step, for what is in the drawer now. */
  function saleSteps(plan, home) {
    const sale = App.homeSale(plan, home);
    if (!sale) return '<p class="help">Type the value today, the sale year and any loan balance to see the estimate.</p>';
    const inflation = App.setting('generalInflation');
    const row = (label, amount, testid) => `<tr data-testid="sale-${testid}"><th scope="row">${label}</th><td>${amount}</td></tr>`;
    const loan = !sale.mortgage ? row('No mortgage to pay off', money(0), 'loan')
      : sale.paidOff ? row('Mortgage already paid off by then', money(0), 'loan')
        : row('Less the loan balance today', money(-sale.loan), 'loan');
    return `
      <div class="estimate" data-testid="sale-estimate">
        <p><strong data-testid="sale-headline">Cash from the sale: ${App.saleText(sale)}.</strong></p>
        <table>
          ${row('Value today', money(sale.value), 'value')}
          ${row(`In ${home.saleYear}, rising ${inflation}% a year for ${sale.years} ${sale.years === 1 ? 'year' : 'years'}`, money(sale.price), 'price')}
          ${row(`Less selling costs, ${sale.costs}%`, money(-sale.fees), 'costs')}
          ${loan}
          ${row('Cash from the sale', money(sale.cash), 'cash')}
          ${row('In today’s dollars', money(sale.today), 'today')}
        </table>
        <p class="help" data-testid="sale-caution">A rough, cautious estimate. Tax isn’t included. The loan is kept at today’s balance.</p>
      </div>`;
  }

  function homeDrawer(home) {
    const plan = App.editing();
    const isNew = !home;
    const h = home ?? { name: '', kind: 'second', value: null, payment: 0, firstYear: null, lastYear: null, saleYear: null, loanBalance: null };
    App.drawer({
      title: isNew ? 'Add a home' : h.name,
      fields: [
        { key: 'name', label: 'Name', type: 'text', value: h.name },
        { key: 'kind', label: 'Kind', type: 'select', value: h.kind, options: [['main', 'Main home'], ['second', 'Second home or rental']] },
        { key: 'value', label: 'Value today', type: 'money', value: h.value },
        { key: 'payment', label: 'Mortgage payment a month', type: 'money', value: h.payment, help: '0 if there is none. It doesn’t rise with inflation.' },
        { key: 'lastYear', label: 'Year of the last mortgage payment', type: 'year', value: h.lastYear, show: (v) => v.payment > 0 },
        { key: 'loanBalance', label: 'Loan balance today', type: 'money', value: h.loanBalance, help: LOAN_HELP, show: (v) => v.payment > 0 },
        { key: 'saleYear', label: 'Year you plan to sell it', type: 'year', value: h.saleYear, help: 'Leave empty if you don’t plan to.' },
        { key: 'estimate', type: 'note', show: (v) => !!v.saleYear, render: (v) => (v.saleYear ? saleSteps(plan, v) : '') },
      ],
      save: (v) => {
        if (!v.name) return 'Type a name.';
        if (v.payment > 0 && !v.lastYear) return 'Type the year of the last mortgage payment.';
        if (v.saleYear) {
          if (!(v.saleYear >= plan.startYear && v.saleYear <= plan.startYear + 99)) return `Choose a sale year from ${plan.startYear}.`;
          if (v.value === null) return 'Type the value today, so the app can estimate the cash from the sale.';
          if (v.payment > 0 && v.saleYear <= v.lastYear && v.loanBalance === null) return 'Type the loan balance today.';
        }
        const next = { ...v, payment: v.payment ?? 0 };
        if (isNew) plan.homes.push({ id: plan.nextId(), firstYear: null, ...next });
        else Object.assign(h, next);
        touch();
      },
      remove: isNew ? null : () => {
        plan.homes.splice(plan.homes.indexOf(h), 1);
        touch();
      },
    });
  }
  App.actions['add-home'] = () => homeDrawer(null);
  App.actions['edit-home'] = (el) => homeDrawer(App.editing().homes.find((h) => h.id === el.dataset.id));

  // --- Income -------------------------------------------------------------------

  const CATEGORIES = [['partTime', 'Part-time work'], ['pension', 'Pension'], ['annuity', 'Annuity'], ['rent', 'Rent'], ['oneTime', 'One-time amount']];

  const incomeLines = (plan) => plan.income.map((item, i) => line({
    testid: `income-${i + 1}`, action: 'edit-income', id: item.id, title: esc(item.name),
    detail: `${CATEGORIES.find(([key]) => key === item.category)[1]} · from ${item.first}${item.last ? ` to ${item.last}` : ''}${item.on ? '' : '. Left out of the plan. Nothing is deleted.'}`,
    tags: item.on ? '' : App.tag('left out'), value: `${money(item.amount)}${item.category === 'oneTime' ? '' : ' a year'}`,
  }));

  function income(plan) {
    return App.benefitAsk(plan, false) + lines('income-list', [
      ...plan.people.map((person, i) => line({
        testid: `social-security-${i + 1}`, action: 'edit-benefit', id: i, title: `${esc(person.name)}’s Social Security`,
        detail: `Claim at ${person.claim}`, tags: claimGuessed(person) ? App.tag() : '', value: `${money(person.benefit)} a month at 67`,
      })),
      ...incomeLines(plan),
    ]) + addButton('add-income', 'Add income', 'add-income');
  }

  App.actions['edit-benefit'] = (el) => {
    const person = App.editing().people[el.dataset.id];
    App.drawer({
      title: `${person.name}’s Social Security`,
      fields: [
        { key: 'benefit', label: 'Monthly benefit at 67', type: 'money', value: person.benefit, help: 'Use an estimate that assumes work stops at your retirement date. 0 if none.' },
        { key: 'claim', label: 'Claiming age', type: 'number', value: person.claim, help: '62 to 70.' },
      ],
      save: (v) => {
        if (v.benefit === null || Number.isNaN(v.benefit)) return 'Type a monthly amount.';
        if (!(v.claim >= 62 && v.claim <= 70)) return 'Choose an age from 62 to 70.';
        Object.assign(person, v);
        const plan = App.editing();
        if (plan.checkBenefits) {
          const waiting = plan.checkBenefits.waiting.filter((i) => i !== Number(el.dataset.id));
          plan.checkBenefits = waiting.length ? { ...plan.checkBenefits, waiting } : null;
        }
        touch();
      },
    });
  };

  function incomeDrawer(item) {
    const plan = App.editing();
    const isNew = !item;
    const it = item ?? { name: '', category: 'partTime', owner: 0, amount: null, first: plan.retirementYear, last: null, cola: false, tax: 'ordinary', on: true };
    App.drawer({
      title: isNew ? 'Add income' : it.name,
      fields: [
        { key: 'name', label: 'Name', type: 'text', value: it.name },
        { key: 'category', label: 'Kind', type: 'select', value: it.category, options: CATEGORIES },
        { key: 'owner', label: 'Whose', type: 'select', value: String(it.owner), options: [...plan.people.map((p, i) => [String(i), p.name]), ['joint', 'Joint']] },
        { key: 'linkedHome', label: 'Which home is it from?', type: 'select', value: plan.homes.some((h) => h.id === it.linkedHome) ? it.linkedHome : '', options: [...plan.homes.map((h) => [h.id, h.name]), ['', 'None']], help: 'The rent stops when that home is sold.', show: (v) => v.category === 'rent' },
        { key: 'amount', label: 'Amount a year', type: 'money', value: it.amount, help: 'In today’s dollars. For a pension or annuity, what its first year will pay.' },
        { key: 'first', label: 'First year', type: 'year', value: it.first },
        { key: 'last', label: 'Last year', type: 'year', value: it.last, help: 'Leave empty for the end of the plan.', show: (v) => v.category !== 'oneTime' },
        { key: 'cola', label: 'Cost of living adjustment (COLA): it rises with inflation', type: 'checkbox', value: !!it.cola, show: (v) => ['pension', 'annuity'].includes(v.category) },
        { key: 'survivorSharePercent', label: 'Share that continues to the survivor, percent', type: 'number', value: it.survivorSharePercent ?? 50, help: 'How much your spouse would keep receiving.', show: (v) => ['pension', 'annuity'].includes(v.category) },
        { key: 'tax', label: 'Taxed as', type: 'select', value: it.tax, options: [['ordinary', 'Ordinary income'], ['taxFree', 'Tax-free']] },
        { key: 'on', label: 'Count this in the plan', type: 'checkbox', value: it.on, help: LEAVE_OUT_HELP },
      ],
      save: (v) => {
        if (!v.name) return 'Type a name.';
        if (!(v.amount >= 0)) return 'Type an amount.';
        if (!v.first) return 'Type the first year.';
        if (v.last && v.last < v.first) return 'The last year can’t come before the first.';
        if (v.owner === 'joint' && ['partTime', 'pension', 'annuity'].includes(v.category)) return 'Choose whose it is.';
        const survives = ['pension', 'annuity'].includes(v.category);
        const share = v.survivorSharePercent;
        if (survives && !(share !== null && share >= 0 && share <= 100)) return 'Type a share from 0 to 100.';
        const next = { ...v, owner: v.owner === 'joint' ? 'joint' : Number(v.owner), survivorSharePercent: survives ? share : null, cola: survives && v.cola, linkedHome: (v.category === 'rent' && v.linkedHome) || null };
        if (isNew) plan.income.push({ id: plan.nextId(), ...next });
        else Object.assign(it, next);
        touch();
      },
      remove: isNew ? null : () => {
        plan.income.splice(plan.income.indexOf(it), 1);
        touch();
      },
    });
  }
  App.actions['add-income'] = () => incomeDrawer(null);
  App.actions['edit-income'] = (el) => incomeDrawer(App.editing().income.find((i) => i.id === el.dataset.id));

  // --- Health and care, Legacy ---------------------------------------------------

  // National medians from the CareScout survey, in 2027 prices (SET-13).
  const CARE_TYPES = [
    ['inHome', 'In-home care', 88000], ['assistedLiving', 'Assisted living', 82000],
    ['nursingHomeShared', 'Nursing home, shared room', 127000], ['nursingHomePrivate', 'Nursing home, private room', 143000],
  ];
  const CARE_SOURCE = 'National medians from the CareScout survey, in 2027 prices.';
  const STATE_LATER = 'State costs come with the app.';
  const STATES = [
    ['AL', 'Alabama'], ['AK', 'Alaska'], ['AZ', 'Arizona'], ['AR', 'Arkansas'], ['CA', 'California'], ['CO', 'Colorado'],
    ['CT', 'Connecticut'], ['DE', 'Delaware'], ['DC', 'District of Columbia'], ['FL', 'Florida'], ['GA', 'Georgia'],
    ['HI', 'Hawaii'], ['ID', 'Idaho'], ['IL', 'Illinois'], ['IN', 'Indiana'], ['IA', 'Iowa'], ['KS', 'Kansas'],
    ['KY', 'Kentucky'], ['LA', 'Louisiana'], ['ME', 'Maine'], ['MD', 'Maryland'], ['MA', 'Massachusetts'],
    ['MI', 'Michigan'], ['MN', 'Minnesota'], ['MS', 'Mississippi'], ['MO', 'Missouri'], ['MT', 'Montana'],
    ['NE', 'Nebraska'], ['NV', 'Nevada'], ['NH', 'New Hampshire'], ['NJ', 'New Jersey'], ['NM', 'New Mexico'],
    ['NY', 'New York'], ['NC', 'North Carolina'], ['ND', 'North Dakota'], ['OH', 'Ohio'], ['OK', 'Oklahoma'],
    ['OR', 'Oregon'], ['PA', 'Pennsylvania'], ['RI', 'Rhode Island'], ['SC', 'South Carolina'], ['SD', 'South Dakota'],
    ['TN', 'Tennessee'], ['TX', 'Texas'], ['UT', 'Utah'], ['VT', 'Vermont'], ['VA', 'Virginia'], ['WA', 'Washington'],
    ['WV', 'West Virginia'], ['WI', 'Wisconsin'], ['WY', 'Wyoming'],
  ];
  const careType = (key) => CARE_TYPES.find(([type]) => type === key);

  /** Care comes in the last years of the plan (CAL-39). Years before retirement aren't counted. */
  function careYearsText(plan, years) {
    const first = Math.max(plan.retirementYear, plan.lastYear - years + 1);
    const count = plan.lastYear - first + 1;
    return `The last ${count === 1 ? 'year' : `${count} years`} of the plan, ${count === 1 ? plan.lastYear : `${first}–${plan.lastYear}`}.`;
  }

  function careDetail(plan, care) {
    const [, name, cost] = careType(care.type);
    const where = care.state ? STATES.find(([code]) => code === care.state)[1] : '';
    const price = care.ownCost !== null ? `${name}, your own ${money(care.ownCost)} a year.`
      : where ? `${name} in ${where}. ${STATE_LATER}` : `${name}, about ${money(cost)} a year.`;
    return `${price} ${careYearsText(plan, care.years)}`;
  }

  /**
   * The first year of care's cost in today's dollars (SET-13). An unchanged sample entry reads it from the
   * file, so that it matches Year by year. A changed one is worked out. null when there is no cost to use.
   */
  function careToday(plan, i) {
    const care = plan.care[i];
    const first = Math.max(plan.retirementYear, plan.lastYear - care.years + 1);
    const { sample } = plan;
    const made = sample.ourPlan.care;
    const unchanged = sample.ourPlan.careDefault.endsWith(sample.name.split(' and ')[i]) &&
      care.type === 'assistedLiving' && !care.state && care.ownCost === null &&
      care.years === made.lastYear - made.firstYear + 1 && first === made.firstYear;
    const read = unchanged ? sample.markets.average.rows.find((row) => row.year === first)?.careCost.today : null;
    if (read) return { year: first, amount: read };
    // State costs aren't in the mockup, so a state without an amount of their own has none to work from.
    const cost = care.ownCost ?? (care.state ? null : careType(care.type)[2]);
    if (cost === null) return null;
    const rise = (key) => (1 + App.setting(key) / 100) ** (first - plan.startYear);
    return { year: first, amount: Math.round((cost * rise('healthInflation')) / rise('generalInflation') / 1000) * 1000 };
  }

  function careTodayText(plan, i) {
    const found = careToday(plan, i);
    if (!found) return '';
    const why = App.setting('healthInflation') > App.setting('generalInflation') ? ', because care costs rise faster than other prices' : '';
    return `<span class="care-today" data-testid="care-today-${i + 1}">In ${found.year}, that’s like paying about ${money(found.amount)} a year today${why}.</span>`;
  }

  /** Where the health estimate comes from, for each partner (SET-12). Every figure is read from the file. */
  function healthTable(plan) {
    const breakdown = plan.sample.ourPlan.healthBreakdown;
    const { before65, from65 } = plan.health;
    const own = (v) => `${money(v)} <small>your own</small>`;
    const row = (label, cell, testid) => `
      <tr data-testid="health-${testid}"><th scope="row">${label}</th>${breakdown.people.map((p, i) => `<td>${cell(p, i)}</td>`).join('')}</tr>`;
    return `
      <div data-testid="health-costs">
        <table class="estimate-table" data-testid="health-table">
          <thead><tr><th scope="col">A year, in today’s dollars</th>${breakdown.people.map((p, i) => `<th scope="col">${esc(plan.people[i].name)}, ${p.age}</th>`).join('')}</tr></thead>
          <tbody>
            ${row('Premium, a national average for your age', (p, i) => (before65[i] === null ? money(p.premium) : '—'), 'premium')}
            ${row('Out of pocket', (p, i) => (before65[i] === null ? money(p.outOfPocket) : '—'), 'out-of-pocket')}
            ${row(`Total in ${breakdown.year}`, (p, i) => (before65[i] === null ? money(p.total) : own(before65[i])), 'total')}
            ${row('From 65, with Medicare', (p, i) => (from65[i] === null ? money(p.from65) : own(from65[i])), 'from-65')}
          </tbody>
        </table>
        ${before65.every((v) => v === null) ? `<p data-testid="health-costs-value">About ${money(breakdown.totalForBoth)} in ${breakdown.year} for both.</p>` : ''}
        <p class="help" data-testid="health-note">Before any subsidy. Premiums are a national average and vary by state. Costs fall when each of you starts Medicare: ${
          breakdown.people.map((p, i) => `${esc(plan.people[i].name)} in ${p.medicareYear}`).join(', ')}.</p>
        <button type="button" data-action="edit-health" data-testid="use-own-amounts">Use our own amounts</button>
      </div>`;
  }

  function health(plan) {
    // The younger partner's entry is the one on by default (SET-13).
    const younger = 1 - App.older(plan);
    return `
      <h2>Health costs ${ownHealth(plan) ? '' : App.tag()}</h2>
      ${healthTable(plan)}
      <h2 class="next">Long-term care</h2>
      ${lines('health-list', plan.care.map((care, i) => line({
        testid: i === younger ? 'long-term-care' : 'long-term-care-other', action: 'edit-care', id: i,
        title: `Long-term care for ${esc(plan.people[i].name)}`,
        detail: care.on ? `${careDetail(plan, care)}${careTodayText(plan, i)}` : 'Not planned',
        tags: care.on && !care.confirmed ? App.tag() : '', value: care.on ? 'On' : 'Off',
      })))}
      <table class="estimate-table narrow" data-testid="care-costs">
        <thead><tr><th scope="col">What each kind of care costs</th><th scope="col">A year</th></tr></thead>
        <tbody>${CARE_TYPES.map(([key, name, cost]) => `<tr data-testid="care-cost-${key}"><th scope="row">${name}</th><td>${money(cost)}</td></tr>`).join('')}</tbody>
      </table>
      <p class="help" data-testid="care-costs-source">${CARE_SOURCE}</p>`;
  }

  App.actions['edit-health'] = () => {
    const plan = App.editing();
    App.drawer({
      title: 'Health costs',
      note: 'Type your own yearly amounts, or leave them empty to use the estimate.',
      fields: plan.people.flatMap((person, i) => [
        { key: `b${i}`, label: `${person.name}, a year before 65`, type: 'money', value: plan.health.before65[i] },
        { key: `f${i}`, label: `${person.name}, a year from 65`, type: 'money', value: plan.health.from65[i] },
      ]),
      save: (v) => {
        plan.health.before65 = plan.people.map((_, i) => v[`b${i}`]);
        plan.health.from65 = plan.people.map((_, i) => v[`f${i}`]);
        touch();
      },
    });
  };
  App.actions['edit-care'] = (el) => {
    const plan = App.editing();
    const i = Number(el.dataset.id);
    const care = plan.care[i];
    App.drawer({
      title: `Long-term care for ${plan.people[i].name}`,
      fields: [
        { key: 'on', label: 'Plan for long-term care', type: 'checkbox', value: care.on },
        { key: 'type', label: 'Kind of care', type: 'select', value: care.type, show: (v) => v.on,
          options: CARE_TYPES.map(([key, name, cost]) => [key, `${name}, ${money(cost)} a year`]) },
        { key: 'source', type: 'note', show: (v) => v.on, render: () => `<p class="help" data-testid="care-source">${CARE_SOURCE}</p>` },
        { key: 'state', label: 'State where you expect care', type: 'select', value: care.state, options: [['', 'National'], ...STATES], show: (v) => v.on },
        { key: 'stateLater', type: 'note', show: (v) => v.on && !!v.state, render: () => `<p class="note" data-testid="care-state-later">${STATE_LATER}</p>` },
        { key: 'ownCost', label: 'Our own yearly cost', type: 'money', value: care.ownCost, help: 'Leave empty to use the survey’s cost.', show: (v) => v.on },
        { key: 'years', label: 'Number of years', type: 'number', value: care.years, help: '1 to 10.', show: (v) => v.on },
        { key: 'covers', type: 'note', show: (v) => v.on && v.years >= 1 && v.years <= 10, render: (v) => `<p class="help" data-testid="care-covers">${v.years >= 1 && v.years <= 10 ? careYearsText(plan, v.years) : ''}</p>` },
      ],
      save: (v) => {
        if (v.on && !(Number.isInteger(v.years) && v.years >= 1 && v.years <= 10)) return 'Choose 1 to 10 years.';
        Object.assign(care, v.on ? v : { on: false }, { confirmed: true });
        touch();
      },
    });
  };

  const legacy = (plan) => lines('legacy-list', [line({
    testid: 'legacy', action: 'edit-legacy', title: 'What you plan to leave behind',
    detail: plan.legacy.countHome ? 'The main home counts toward it' : 'The home doesn’t count toward it',
    tags: plan.legacy.amount > 0 && !plan.legacy.confirmed ? App.tag() : '', value: money(plan.legacy.amount),
  })]);

  App.actions['edit-legacy'] = () => {
    const plan = App.editing();
    App.drawer({
      title: 'What you plan to leave behind',
      fields: [
        { key: 'amount', label: 'Amount, in today’s dollars', type: 'money', value: plan.legacy.amount, help: '$0 is fine.' },
        { key: 'countHome', label: 'Count our main home toward it', type: 'checkbox', value: plan.legacy.countHome },
      ],
      save: (v) => {
        if (!(v.amount >= 0)) return 'Type an amount. $0 is fine.';
        Object.assign(plan.legacy, v, { confirmed: true });
        touch();
      },
    });
  };

  const CONTENT = { about, phases, savings, spending, homes, income, health, legacy };

  // --- Our plan -----------------------------------------------------------------

  App.sectionMenu = (plan, current) => `
    <ul>${SECTIONS.map((s) => `
      <li><a href="#plan/${s.key}" data-testid="section-${s.key}"${s.key === current ? ' aria-current="page"' : ''}>
        <strong>${s.name}</strong>${s.estimated(plan) ? App.tag('estimated', 'section-estimated') : ''}
        <small data-testid="section-${s.key}-summary">${s.summary(plan)}</small></a></li>`).join('')}
    </ul>`;

  App.screens.plan = () => {
    const plan = App.plan();
    const { sub } = App.route();
    const section = SECTIONS.find((s) => s.key === sub) ?? SECTIONS[0];
    return `
      <div class="plan" data-open="${!!sub}">
        <nav class="sections" aria-label="Our plan sections" data-testid="section-menu">${App.sectionMenu(plan, section.key)}</nav>
        <section class="panel section" data-testid="section-content">
          <a class="back" href="#plan" data-testid="all-sections">‹ All sections</a>
          <h1 data-testid="screen-title">${section.name}</h1>
          ${CONTENT[section.key](plan)}
        </section>
      </div>`;
  };

  // --- Quick start (SET-18) -----------------------------------------------------

  const STEPS = ['about', 'phases', 'savings', 'spending', 'homes', 'income'];
  App.QUICK_STEPS = STEPS.map((key) => [key, SECTIONS.find((s) => s.key === key).name]);

  /** The first sample's figures with the app's own names, so that a new household has a result to show. */
  function newHousehold() {
    const plan = App.makeSample(App.SAMPLES[0]);
    const rename = (text) => plan.people.reduce((out, person, i) => out.replace(person.name, `Partner ${i + 1}`), text);
    for (const account of plan.savings) account.name = rename(account.name);
    plan.people.forEach((person, i) => { person.name = `Partner ${i + 1}`; });
    return Object.assign(plan, { key: App.newKey(), name: 'Our household', isNew: true, sampleId: null, updated: 'today' });
  }

  /** A working copy. Savings are asked as one total for each tax type, each with its own mix. */
  App.startDraft = ({ fresh = false } = {}) => {
    const source = fresh ? newHousehold() : App.plan();
    const copy = (value) => structuredClone(value);
    let n = 0;
    const savings = Object.keys(App.TAX_TYPES).map((type) => ({
      id: `q-${type}`, type,
      name: type === 'cash' ? 'Joint cash' : type === 'taxable' ? 'Joint taxable' : `${App.TAX_TYPES[type]} savings`,
      owner: type === 'cash' || type === 'taxable' ? 'joint' : 'split',
      balance: sumOf(source.savings.filter((a) => a.type === type && a.include), 'balance'),
      stock: type === 'cash' ? null : 60, mixEstimated: type !== 'cash', include: true,
      planType: 'ira', left55: true, costBasis: type === 'taxable' ? 50 : null,
    }));
    App.draft = {
      from: source.key,
      isNew: fresh,
      source,
      plan: {
        ...source,
        dirty: false,
        savingsChanged: false,
        checkBenefits: null,
        people: copy(source.people), phases: copy(source.phases), savings,
        goals: copy(source.goals), homes: copy(source.homes), income: copy(source.income),
        health: copy(source.health), care: copy(source.care), legacy: copy(source.legacy),
        nextId: () => `q${++n}`,
      },
    };
  };

  function quickAbout(plan) {
    return `
      <p data-testid="quick-intro">A few questions for a first answer. You can add detail later in Our plan.</p>
      <div class="fields">
        <div class="field wide"><label for="household-name">A name for your household</label>
          <input id="household-name" type="text" maxlength="60" value="${esc(plan.name)}" data-change="quick-name" data-testid="quick-household-name">
          <p class="help">A nickname. Please don’t use real names.</p></div>
        ${plan.people.map((person, i) => `
          <div class="field"><label for="born-${i}">${esc(person.name)}’s birth year</label>
            <input id="born-${i}" class="year" type="number" value="${person.born}" data-change="quick" data-field="born" data-index="${i}" data-testid="quick-born-${i + 1}"></div>`).join('')}
        <div class="field wide"><label for="retire">${RETIRE_QUESTION}</label>
          <input id="retire" class="year" type="number" value="${plan.retirementYear}" data-change="quick" data-field="retire" data-testid="quick-retirement-year">
          <p class="help">${RETIRE_NOTE}</p>
          <p class="help" id="quick-new-savings" data-testid="new-savings-note"${plan.retirementYear > plan.startYear ? '' : ' hidden'}>${NEW_SAVINGS_NOTE}</p></div>
      </div>
      <p class="warn" id="quick-about-warn" data-testid="quick-about-warn">${ageWarning(plan)}</p>`;
  }

  function ageWarning(plan) {
    const ages = plan.people.map((p) => plan.startYear - p.born);
    if (ages.some((age) => age < 50 || age > 64)) return 'This app isn’t designed for you yet: both of you should be 50 to 64.';
    if (Math.abs(plan.people[0].born - plan.people[1].born) > 3) return 'This app isn’t designed for you yet: your birth years should be no more than 3 apart.';
    return '';
  }

  function quickSavings(plan) {
    return `
      <p class="help">One total for each tax type, with its investment mix.</p>
      <table class="quick-savings" data-testid="quick-savings">
        <thead><tr><th scope="col">Tax type</th><th scope="col">Total</th><th scope="col">Investment mix</th></tr></thead>
        <tbody>${plan.savings.map((a) => `
          <tr>
            <th scope="row">${App.TAX_TYPES[a.type]}</th>
            <td><span class="money-box">$<input type="text" inputmode="numeric" class="money" value="${a.balance.toLocaleString('en-US')}" aria-label="${App.TAX_TYPES[a.type]} total" data-change="quick" data-field="balance" data-index="${a.type}" data-testid="quick-${a.type}-total"></span></td>
            <td>${a.type === 'cash' ? '<span class="help">No mix</span>' : `
              <select aria-label="${App.TAX_TYPES[a.type]} investment mix" data-change="quick" data-field="mix" data-index="${a.type}" data-testid="quick-${a.type}-mix">
                ${App.PRESETS.map(([key, label, share]) => `<option value="${share}"${share === a.stock ? ' selected' : ''}>${label}, ${share}% stocks</option>`).join('')}
              </select>
              <button type="button" class="linkish" data-action="quick-confirm" data-value="${a.type}" data-testid="quick-${a.type}-confirm"${mixGuessed(a) ? '' : ' hidden'}>This is right</button>
              ${mixGuessed(a) ? App.tag('estimated', `quick-${a.type}-estimated`) : ''}`}</td>
          </tr>`).join('')}
        </tbody>
      </table>
      ${savingsFoot(plan)}`;
  }

  const quickContent = {
    about: quickAbout,
    phases,
    savings: quickSavings,
    spending: (plan) => `${spendingTable(plan)}
      <p class="help">Type the first phase. The others follow it, marked “estimated,” until you type in them.
        <button type="button" class="linkish" data-action="quick-clear" data-testid="quick-clear-spending">Clear the sample amounts</button></p>
      ${goals(plan)}`,
    homes: (plan) => {
      const home = plan.homes[0];
      return `
        <div class="fields">
          <div class="field"><label for="payment">Mortgage payment a month</label>
            <span class="money-box">$<input id="payment" type="text" inputmode="numeric" class="money" value="${(home?.payment ?? 0).toLocaleString('en-US')}" data-change="quick" data-field="payment" data-testid="quick-mortgage-payment"></span>
            <p class="help">0 if there is no mortgage.</p></div>
          <div class="field"><label for="mortgage-end">Year of the last mortgage payment</label>
            <input id="mortgage-end" class="year" type="number" value="${home?.lastYear ?? ''}" data-change="quick" data-field="mortgageEnd" data-testid="quick-mortgage-last-year"></div>
        </div>
        <p class="help" data-testid="quick-homes-later">Add a second home or a planned sale later in Our plan.</p>`;
    },
    income: (plan) => `
      <p class="help">Each person’s Social Security estimate, assuming work stops at your retirement date.</p>
      <div class="fields">
        ${plan.people.map((person, i) => `
          <div class="field"><label for="benefit-${i}">${esc(person.name)}, a month at 67</label>
            <span class="money-box">$<input id="benefit-${i}" type="text" inputmode="numeric" class="money" value="${person.benefit.toLocaleString('en-US')}" data-change="quick" data-field="benefit" data-index="${i}" data-testid="quick-benefit-${i + 1}"></span></div>`).join('')}
      </div>
      <h3>Other income (optional)</h3>
      <p class="help">Such as a pension, part-time work or rent.</p>
      ${plan.income.length ? lines('income-list', incomeLines(plan)) : ''}
      ${addButton('add-income', 'Add other income', 'add-other-income')}`,
  };

  App.screens['quick-start'] = () => {
    const plan = App.draft.plan;
    const step = Math.max(0, STEPS.indexOf(App.route().sub));
    const key = STEPS[step];
    const next = STEPS[step + 1];
    return `
      <section class="panel section quick" data-testid="quick-step-${key}">
        <p class="help" data-testid="quick-progress">Step ${step + 1} of ${STEPS.length} · ${App.draft.isNew
          ? 'A new household, filled in with sample amounts'
          : `${App.names(plan).map(esc).join(' and ')}, a sample household`}</p>
        <h1 data-testid="screen-title">${App.QUICK_STEPS[step][1]}</h1>
        ${key === 'savings' || key === 'spending' ? '<p class="help" data-testid="quick-estimated-help">Estimated means we filled this in for you.</p>' : ''}
        ${quickContent[key](plan)}
        <p class="warn" id="quick-error" data-testid="quick-error" role="alert"></p>
        <div class="actions">
          ${step ? `<a class="button" href="#quick-start/${STEPS[step - 1]}" data-testid="quick-back">Back</a>` : ''}
          <button type="button" class="primary" data-action="quick-next" data-testid="quick-next">${next ? 'Next' : 'See our result'}</button>
          ${next ? `<a class="button quiet" href="#quick-start/${next}" data-testid="quick-skip">Skip</a>` : ''}
        </div>
      </section>`;
  };

  App.changes['quick-name'] = (input) => {
    const name = input.value.trim().slice(0, 60);
    if (!name) input.value = App.draft.plan.name;
    else App.draft.plan.name = name;
  };

  App.changes.quick = (input) => {
    const plan = App.draft.plan;
    const { field, index } = input.dataset;
    const value = digits(input.value);
    const bad = () => {
      document.getElementById('quick-error').textContent = 'Type a whole number.';
    };
    if (field === 'mix') {
      const account = plan.savings.find((a) => a.type === index);
      account.stock = Number(input.value);
      account.mixEstimated = false;
      touch('savings');
      App.render();
      return;
    }
    if (field === 'mortgageEnd') {
      if (plan.homes[0]) plan.homes[0].lastYear = value;
    } else if (value === null || Number.isNaN(value)) {
      bad();
      return;
    } else if (field === 'born') {
      plan.people[index].born = value;
      document.getElementById('quick-about-warn').textContent = ageWarning(plan);
    } else if (field === 'retire') {
      const error = retirementError(plan, value);
      document.getElementById('quick-error').textContent = error ?? '';
      if (error) return;
      plan.retirementYear = value;
      document.getElementById('quick-new-savings').hidden = value <= plan.startYear;
    } else if (field === 'balance') {
      const account = plan.savings.find((a) => a.type === index);
      account.balance = Math.round(value / 1000) * 1000;
      input.value = account.balance.toLocaleString('en-US');
      document.querySelector('[data-testid="savings-total"]').textContent = money(savingsTotal(plan));
      touch('savings');
      return;
    } else if (field === 'payment') {
      if (plan.homes[0]) plan.homes[0].payment = value;
      input.value = value.toLocaleString('en-US');
    } else if (field === 'benefit') {
      plan.people[index].benefit = value;
      input.value = value.toLocaleString('en-US');
    }
    touch();
  };
  App.actions['quick-confirm'] = (el) => {
    App.draft.plan.savings.find((a) => a.type === el.dataset.value).mixEstimated = false;
    App.render();
  };
  App.actions['quick-clear'] = () => {
    for (const phase of App.draft.plan.phases) {
      phase.baseline = phase.lifestyle = null;
      phase.estimated = { baseline: false, lifestyle: false };
    }
    touch();
    App.render();
  };
  App.actions['quick-next'] = () => {
    const step = Math.max(0, STEPS.indexOf(App.route().sub));
    const draft = App.draft.plan;
    const blank = draft.phases[0].baseline === null || draft.phases[0].lifestyle === null;
    if (STEPS[step] === 'spending' && blank) {
      document.getElementById('quick-error').textContent = 'Type the first phase’s essentials and lifestyle, or choose Skip.';
      return;
    }
    if (STEPS[step + 1]) {
      location.hash = `#quick-start/${STEPS[step + 1]}`;
      return;
    }
    finishQuickStart();
  };

  function finishQuickStart() {
    const { isNew, source } = App.draft;
    // A new household is only saved now, so that leaving early adds nothing.
    const plan = isNew ? source : App.plan();
    const draft = App.draft.plan;
    plan.name = draft.name; // A name changes no result.
    if (draft.dirty) {
      // Amounts cleared and then skipped keep the sample's.
      for (const phase of draft.phases) {
        const before = plan.phases.find((p) => p.id === phase.id) ?? plan.phases[0];
        phase.baseline ??= before.baseline;
        phase.lifestyle ??= before.lifestyle;
      }
      for (const key of ['retirementYear', 'people', 'phases', 'goals', 'homes', 'income']) plan[key] = draft[key];
      if (draft.savingsChanged) {
        plan.savings = draft.savings.filter((a) => a.balance > 0);
        plan.savingsChanged = true;
        plan.updated = 'today';
      }
      plan.dirty = true;
    }
    plan.fromQuickStart = true;
    if (isNew) {
      App.households[plan.key] = plan;
      App.state.household = plan.key;
    }
    location.hash = '#overview';
  }
})();
