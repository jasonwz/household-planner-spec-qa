// Trying changes without saving them, in "Dream bigger" (ENJ-11) and What if? (CMP-02). Both use the
// same Spending table and goals, and nothing is saved until the couple chooses (CMP-05).
'use strict';

(() => {
  const { esc, money } = App;

  /** What has been tried on one screen. `scope` is 'dream' or 'whatif'. */
  const state = (scope) => (App.ui[`try-${scope}`] ??= { values: {}, held: {}, added: [] });

  /** Every value that can be tried, with what the household has now. */
  function fields(plan) {
    const list = [];
    const add = (key, original, apply, more = {}) => list.push({ key, original, apply, ...more });

    add('retire', plan.retirementYear, (v) => { plan.retirementYear = v; });
    // A still-estimated phase follows the first (SET-04).
    plan.phases.forEach((phase, i) => {
      for (const kind of ['baseline', 'lifestyle']) {
        add(`${kind}-${phase.id}`, phase[kind] ?? 0, (v, typed) => {
          phase[kind] = v;
          if (typed) phase.estimated[kind] = false;
        }, { phase, kind, follows: i > 0 && App.follows(phase) ? `${kind}-${plan.phases[0].id}` : null });
      }
    });
    for (const goal of plan.goals.filter((g) => g.on)) {
      add(`amount-${goal.id}`, goal.amount, (v) => { goal.amount = v; }, { goal });
      if (goal.every) add(`every-${goal.id}`, goal.every, (v) => { goal.every = v; }, { goal });
      else add(`first-${goal.id}`, goal.first, (v) => { goal.first = v; }, { goal });
    }
    plan.people.forEach((person, i) => add(`claim-${i}`, person.claim, (v) => { person.claim = v; }));
    add('mix', App.overallMix(plan).stocks, (v) => {
      for (const a of plan.savings) if (a.type !== 'cash') Object.assign(a, { stock: v, mixEstimated: false });
      plan.savingsChanged = true;
    });
    add('legacy', plan.legacy.amount, (v) => { plan.legacy.amount = v; });
    return list;
  }

  /** The tried values of one screen, for the household whose figures it shows. */
  function trial(scope, plan = App.results()) {
    const own = state(scope);
    const list = fields(plan);
    const find = (key) => list.find((f) => f.key === key);
    const value = (key) => {
      const field = find(key);
      return own.values[key] ?? own.held[key] ?? (field.follows ? own.values[field.follows] : undefined) ?? field.original;
    };
    const changed = (key) => value(key) !== find(key).original;
    const inputs = () => JSON.stringify([list.filter((f) => changed(f.key)).map((f) => [f.key, value(f.key)]), own.added]);
    return {
      scope, plan, list, find, value, changed,
      // Results change only when "Run simulations" is pressed, not while the couple is typing.
      lastRun: () => own.ran,
      run: (figures) => { own.ran = { inputs: inputs(), figures }; },
      waiting: () => inputs() !== (own.ran?.inputs ?? JSON.stringify([[], []])),
      added: own.added,
      set(key, next) {
        const field = find(key);
        if (field.follows) {
          // Typing in a phase stops it following. Its other amount stays where it was.
          for (const other of list.filter((f) => f.phase === field.phase && f !== field)) {
            if (!(other.key in own.values)) own.held[other.key] = value(other.key);
          }
          own.values[key] = next;
        } else if (next === field.original) delete own.values[key];
        else own.values[key] = next;
      },
      any: () => own.added.length > 0 || list.some((f) => changed(f.key)),
      clear() {
        App.ui[`try-${scope}`] = { values: {}, held: {}, added: [] };
      },
    };
  }
  App.trial = trial;

  /** ENJ-11: Social Security estimates assume a stop year, so an earlier one calls for new estimates. */
  App.benefitMessage = (year) => `Please update the Social Security estimates if you stop working in ${year}.`;
  /** The same request after an earlier year is kept, until both estimates are saved again. */
  App.benefitAsk = (household, link = true) => {
    if (!household.checkBenefits) return '';
    return `<p class="note" data-testid="check-social-security">${App.benefitMessage(household.retirementYear)}${link ? ' <a href="#plan/income">Update them in Our plan</a>' : ''}</p>`;
  };

  /** Whether Dream bigger or What if? holds changes that haven't been kept. */
  App.unkept = () => ['dream', 'whatif'].some((scope) => {
    const tried = App.ui[`try-${scope}`];
    return !!tried && (tried.added.length > 0 || Object.keys(tried.values).length > 0);
  });

  /**
   * Whether the sample file's figures still describe the tried plan: every spending amount and goal is
   * as the sample was made with, except those named in `free`.
   */
  App.asSample = (tried, free = []) => {
    const { plan, list, value } = tried;
    const { sample } = plan;
    const spending = plan.phases.length === sample.phases.length && plan.phases.every((phase) => {
      const made = sample.phases[phase.from];
      return made && ['baseline', 'lifestyle'].every((kind) => {
        const key = `${kind}-${phase.id}`;
        return free.includes(key) || value(key) === made[`${kind}Yearly`];
      });
    });
    const goals = plan.goals.filter((g) => g.on);
    const sameGoals = !tried.added.length && goals.length === sample.ourPlan.goals.length && goals.every((goal, i) => {
      const made = sample.ourPlan.goals[i];
      return value(`amount-${goal.id}`) === made.amount && (made.years.length > 1
        ? list.some((f) => f.key === `every-${goal.id}`) && value(`every-${goal.id}`) === made.years[1] - made.years[0]
        : value(`first-${goal.id}`) === made.years[0]);
    });
    return spending && sameGoals;
  };

  // --- The spending table ------------------------------------------------------

  const amount = (v) => App.shownAmount(v).toLocaleString('en-US');
  const wasAmount = (tried, key) => (tried.changed(key) ? `Original $${amount(tried.find(key).original)}` : '');
  const inPhase = (tried, phase) => tried.list.filter((f) => f.phase === phase);
  const total = (tried, phase) => {
    const own = inPhase(tried, phase);
    const now = App.sum(own.map((f) => App.shownAmount(tried.value(f.key))));
    const before = App.sum(own.map((f) => App.shownAmount(f.original)));
    return `${money(now)}<small class="was">${now === before ? '' : `Original ${money(before)}`}</small>`;
  };
  const spans = (tried) => App.spans({ ...tried.plan, retirementYear: tried.value('retire') });

  App.trySpending = (tried) => App.spendTable({
    plan: tried.plan,
    spans: spans(tried),
    prefix: `${tried.scope}-`,
    changed: (s) => inPhase(tried, s.phase).some((f) => tried.changed(f.key)),
    cell: (s, i, kind, label) => {
      const key = `${kind}-${s.phase.id}`;
      return `
        <span class="money-box">$<input type="text" inputmode="numeric" class="money${tried.changed(key) ? ' changed' : ''}" data-change="try" data-scope="${tried.scope}" data-key="${key}" data-testid="${tried.scope}-${kind}-${i + 1}"
          aria-label="${label} in ${esc(s.phase.name)}, ${App.per(App.state.unit)}" value="${amount(tried.value(key))}"></span>
        <small class="was" data-was="${key}" data-testid="${tried.scope}-${kind}-${i + 1}-original">${wasAmount(tried, key)}</small>`;
    },
    total: (s) => total(tried, s.phase),
  });

  // --- Goals -------------------------------------------------------------------

  const wasText = (tried, key) => {
    if (!tried.changed(key)) return '';
    const { original } = tried.find(key);
    return `Original ${key.startsWith('amount-') ? money(original) : original}`;
  };

  function goalBox(tried, key, label, kind, testid) {
    const value = tried.value(key);
    const shown = kind === 'money' ? value.toLocaleString('en-US') : value;
    const box = `<input type="text" inputmode="numeric" class="${kind}${tried.changed(key) ? ' changed' : ''}" data-change="try" data-scope="${tried.scope}" data-key="${key}" data-testid="${testid}" value="${shown}">`;
    return `
      <label class="try-field">${label}
        ${kind === 'money' ? `<span class="money-box">$${box}</span>` : box}
        <small class="was" data-was="${key}" data-testid="${testid}-original">${wasText(tried, key)}</small></label>`;
  }

  App.tryGoals = (tried) => {
    const id = tried.scope;
    const goals = tried.plan.goals.filter((g) => g.on);
    const items = goals.map((goal, i) => `
      <li data-testid="${id}-goal-${i + 1}">
        <strong>${esc(goal.name)}</strong>
        ${goalBox(tried, `amount-${goal.id}`, goal.every ? 'Cost each time' : 'Cost', 'money', `${id}-goal-${i + 1}-amount`)}
        ${goal.every
          ? `${goalBox(tried, `every-${goal.id}`, 'Every … years', 'year', `${id}-goal-${i + 1}-every`)}`
          : goalBox(tried, `first-${goal.id}`, 'In the year', 'year', `${id}-goal-${i + 1}-year`)}
      </li>`);
    const added = tried.added.map((goal, i) => `
      <li class="added" data-testid="${id}-added-goal-${i + 1}">
        <strong>${esc(goal.name)}</strong>
        <span class="what">${money(goal.amount)}${goal.every ? ` every ${goal.every} years from ${goal.first}` : ` in ${goal.first}`} · new</span>
        <button type="button" class="quiet" data-action="try-remove" data-scope="${id}" data-value="${i}" data-testid="${id}-added-goal-${i + 1}-remove">Remove</button>
      </li>`);
    return `
      <h3>Goals</h3>
      <ul class="try-goals" data-testid="${id}-goals">${[...items, ...added].join('')}</ul>
      <button type="button" class="add" data-action="try-add-goal" data-scope="${id}" data-testid="${id}-add-goal">+ Add a goal</button>
      <p class="warn" id="goal-error" data-testid="${id}-goal-error" role="alert"></p>`;
  };

  App.actions['try-add-goal'] = (el) => {
    const { scope } = el.dataset;
    App.goalDrawer(null, (goal) => state(scope).added.push(goal));
  };
  App.actions['try-remove'] = (el) => {
    state(el.dataset.scope).added.splice(Number(el.dataset.value), 1);
    App.render();
  };

  // --- Typing ------------------------------------------------------------------

  /** What each screen redraws above the table after a change. */
  App.afterTry = {};

  App.changes.try = (box) => {
    const { scope, key } = box.dataset;
    const tried = trial(scope);
    const field = tried.find(key);
    const typed = App.readAmount(box.value);
    const spending = !!field.phase;
    const error = document.getElementById(spending ? 'spend-error' : 'goal-error');
    const back = () => {
      if (spending) return amount(tried.value(key));
      return key.startsWith('amount-') ? tried.value(key).toLocaleString('en-US') : tried.value(key);
    };
    let problem = '';
    if (typed === null || Number.isNaN(typed)) problem = spending ? 'Type a whole number of dollars. $0 is fine.' : 'Type a whole number.';
    else if (key.startsWith('amount-') && typed < App.setting('goalMinimum')) {
      problem = `Goals start at ${money(App.setting('goalMinimum'))}. Add anything smaller to your yearly totals.`;
    } else if (key.startsWith('every-') && !(typed >= 1 && typed <= 50)) problem = 'Repeat every 1 to 50 years.';
    else if (key.startsWith('first-') && !(typed >= tried.plan.startYear && typed <= tried.plan.startYear + 99)) {
      problem = `Choose a year from ${tried.plan.startYear}.`;
    }
    error.textContent = problem;
    if (problem) {
      box.value = back();
      return;
    }
    if (spending) {
      // Typing back what is shown for the original means the original, whatever the rounding by month.
      tried.set(key, typed === App.shownAmount(field.original) ? field.original : typed * (App.state.unit === 'monthly' ? 12 : 1));
    } else tried.set(key, typed);
    refresh(trial(scope));
  };

  /** Updates in place, so that moving to the next box or a button isn't interrupted. */
  function refresh(tried) {
    const id = tried.scope;
    const table = document.querySelector(`[data-testid="${id}-spending-table"]`);
    spans(tried).forEach((s, i) => {
      table.querySelector(`[data-testid="${id}-spend-head-${i + 1}"] small`).innerHTML = App.phaseYears(tried.plan, s);
      table.querySelector(`[data-total="${i}"]`).innerHTML = total(tried, s.phase);
      document.querySelector(`[data-testid="${id}-spend-phase-${i + 1}"]`).classList.toggle('has-change', inPhase(tried, s.phase).some((f) => tried.changed(f.key)));
    });
    for (const box of document.querySelectorAll(`[data-change="try"][data-scope="${id}"]`)) {
      const { key } = box.dataset;
      const field = tried.find(key);
      box.classList.toggle('changed', tried.changed(key));
      box.value = field.phase ? amount(tried.value(key)) : key.startsWith('amount-') ? tried.value(key).toLocaleString('en-US') : tried.value(key);
      document.querySelector(`[data-was="${key}"]`).textContent = field.phase ? wasAmount(tried, key) : wasText(tried, key);
    }
    App.afterTry[id](tried);
    const saved = document.querySelector('[data-testid="result-saved"]');
    if (saved) saved.hidden = !App.unkept();
  }

  // A press on one of these straight after typing would otherwise redraw the screen before the click
  // lands, and the click could be lost. So the box keeps the focus until the click, then lets go.
  const AFTER_TYPING = '[data-action^="try-"], [data-action^="whatif-r"], [data-action^="dream-r"]';
  document.addEventListener('mousedown', (e) => {
    if (e.target.closest(AFTER_TYPING)) e.preventDefault();
  });
  document.addEventListener('click', (e) => {
    // Only a box lets go: someone using the keyboard stays on the button.
    if (e.target.closest(AFTER_TYPING) && document.activeElement?.matches('input, select')) document.activeElement.blur();
  }, true);

  // --- Keep, save a copy or discard (CMP-05) -----------------------------------

  App.tryButtons = (scope) => `
    <div class="actions">
      <button type="button" class="primary" data-action="try-keep" data-scope="${scope}" data-testid="${scope}-keep">Keep</button>
      <button type="button" data-action="try-copy" data-testid="${scope}-save-copy">Save a copy</button>
      <button type="button" class="quiet" data-action="try-discard" data-scope="${scope}" data-testid="${scope}-discard">Discard</button>
    </div>`;

  App.actions['try-discard'] = (el) => {
    trial(el.dataset.scope).clear();
    App.render();
    App.toast('Discarded. Your plan is unchanged.');
  };
  App.actions['try-copy'] = () => {
    App.toast(`Saved as “${App.plan().name}, copy.” This mockup doesn’t store it.`);
  };
  App.actions['try-keep'] = (el) => {
    const { scope } = el.dataset;
    const household = App.plan();
    const tried = trial(scope);
    if (!tried.any()) {
      App.toast('Nothing has changed.');
      return;
    }
    const kept = tried.list.filter((f) => tried.changed(f.key)).map((f) => [f.key, tried.value(f.key), f.key in state(scope).values]);
    // Into this household's own entries, which for a new household aren't the ones shown.
    const own = fields(household);
    const before = household.retirementYear;
    for (const [key, value, typed] of kept) own.find((f) => f.key === key)?.apply(value, typed);
    for (const goal of tried.added) household.goals.push({ ...goal, id: household.nextId() });
    household.dirty = true;
    if (household.retirementYear < before) household.checkBenefits = { waiting: [0, 1] };
    tried.clear();
    App.render();
    App.toast('Kept. These changes are now in Our plan.');
  };
})();
