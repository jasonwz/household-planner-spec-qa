// The shared frame: household switcher, main menu, result bar, routing, the edit panel and events.
'use strict';

(() => {
  const { esc } = App;
  // NAV-01: this order.
  const MENU = [['overview', 'Overview'], ['plan', 'Our plan'], ['enjoy', 'What can we enjoy?'], ['whatif', 'What if?'], ['years', 'Year by year']];

  // Screens that don't need a household to be chosen.
  const OPEN = ['sign-in', 'households', 'assumptions'];

  App.route = () => {
    const [screen = '', sub = ''] = location.hash.replace(/^#\/?/, '').split('/');
    // Sign-in comes first, whatever was asked for (SEC-01).
    if (!App.signedIn()) return { screen: 'sign-in', sub: screen === 'sign-in' ? sub : '' };
    const known = OPEN.includes(screen) || screen === 'quick-start' || MENU.some(([key]) => key === screen);
    let name = known ? screen : screen ? 'overview' : 'households';
    // With no household to show, everything else leads back to the list.
    if (!OPEN.includes(name) && !App.plan() && !(name === 'quick-start' && App.draft?.isNew)) name = 'households';
    if (name === 'enjoy' && !canEnjoy()) name = 'overview';
    return { screen: name, sub: name === screen ? sub : '' };
  };

  // --- Header ------------------------------------------------------------------

  const GEAR = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/></svg>';

  const SUCCESS_HELP = 'The share of 1,000 simulated markets in which your savings last the whole plan.';
  /** The three results and their limits, as Assumptions has them now (RDY-01). */
  function limitsHelp() {
    const ready = App.setting('readyOdds');
    const close = ready - App.setting('closeMargin');
    const [top, middle, bottom] = ['Ready', 'Close', 'Not yet'].map((result) => App.resultText(result));
    const between = close < ready ? ` ${middle} is ${close}% to ${ready - 1}%.` : '';
    return `${top} is ${ready}% or more.${between} ${bottom} is below ${close}%.`;
  }
  // "What can we enjoy?" is gray until the plan is Ready (NAV-01).
  const canEnjoy = () => App.results().sample.result === 'Ready';
  const notYet = () => `Opens when your plan is ${App.resultText('Ready')}.`;

  // Screens that open with their own note about whose results they show.
  const RESULT_SCREENS = ['overview', 'enjoy', 'whatif', 'years'];

  /** NAV-04: the result stays in view. */
  function resultBar(screen) {
    const household = App.plan();
    const plan = App.results(household);
    const { result, successRatePercent } = plan.sample;
    const help = plan.legacy.amount ? SUCCESS_HELP.replace('plan.', 'plan and leave what you plan to leave behind.') : SUCCESS_HELP;
    let note = '';
    if (!RESULT_SCREENS.includes(screen)) {
      if (household.isNew) note = 'Alex and Sam’s results, not yours. This mockup doesn’t recalculate.';
      else if (App.edited(household)) note = 'Sample results, before your changes. This mockup doesn’t recalculate.';
    }
    return `
      <div class="result-bar ${App.verdictClass(result)}" data-testid="result-bar">
        <div class="wrap">
          <span><span data-testid="result-saved"${App.unkept() ? '' : ' hidden'}>Saved plan · </span><strong data-testid="result-status">${App.verdictMark(result)} ${App.resultText(result, household)}</strong> · <span data-testid="result-works">Success rate ${App.rate(successRatePercent)}</span>
            <button type="button" class="help-mark" data-action="success-help" aria-expanded="${!!App.ui.successHelp}" aria-label="What success rate means" data-testid="success-help-button">?</button></span>
          <span data-testid="result-poor">${App.poorLine(plan)}</span>
          <span class="explain" data-testid="success-help"${App.ui.successHelp ? '' : ' hidden'}>${help} ${limitsHelp()}</span>
          ${note ? `<span class="dirty" data-testid="result-note">${note}</span>` : ''}
        </div>
      </div>`;
  }

  const gear = () =>
    `<a class="icon" href="#assumptions" data-testid="settings-button" aria-label="Settings: assumptions" title="Assumptions">${GEAR}</a>`;

  const menuItem = ([key, name], screen) => {
    if (key === 'enjoy' && !canEnjoy()) {
      return `<span class="menu-off"><button type="button" aria-disabled="true" data-action="menu-off" data-testid="menu-${key}" aria-describedby="menu-enjoy-hint">${name}</button>
        <span class="menu-hint${App.ui.menuHint ? ' open' : ''}" role="tooltip" id="menu-enjoy-hint" data-testid="menu-enjoy-hint">${notYet()}</span></span>`;
    }
    return `<a href="#${key}" data-testid="menu-${key}"${key === screen ? ' aria-current="page"' : ''}>${name}</a>`;
  };

  // NAV-01: the app's name is in the same place on every screen.
  const BRAND = '<span class="brand" data-testid="app-name">Household Financial Planner</span>';

  function header() {
    const { screen, sub } = App.route();
    // Assumptions belongs to no household, so it has no menu, result bar or switcher (NAV-01, NAV-04).
    if (screen === 'sign-in' || screen === 'assumptions') return `<div class="topline wrap">${BRAND}</div>`;
    // The list is where a household is chosen, so no one household's menu or result shows there (NAV-01).
    if (screen === 'households' || !App.plan() && screen !== 'quick-start') {
      return `
        <div class="topline wrap">${BRAND}
          ${screen === 'households' ? '' : '<a href="#households" data-testid="to-households">All households</a>'}
          ${gear()}</div>`;
    }
    if (screen === 'quick-start') {
      // Quick start shows its steps instead of the menu (NAV-01).
      const at = Math.max(0, App.QUICK_STEPS.findIndex(([key]) => key === sub));
      return `
        <div class="topline wrap quick">${BRAND}<span class="title">Quick start</span>
          <a class="exit" href="#${App.draft?.isNew ? 'households' : 'overview'}" data-testid="quick-exit">Exit</a></div>
        <nav class="steps wrap" aria-label="Quick start steps" data-testid="quick-steps">
          ${App.QUICK_STEPS.map(([key, name], i) => `<a href="#quick-start/${key}" data-testid="step-${key}" class="${i < at ? 'done' : ''}"${i === at ? ' aria-current="step"' : ''}>${name}</a>`).join('')}
        </nav>`;
    }
    return `
      <div class="topline wrap">
        ${BRAND}
        <select data-change="household" data-testid="household-switcher" aria-label="Household">
          ${App.openable().map((h) => `<option value="${h.key}"${h.key === App.state.household ? ' selected' : ''}>${esc(h.name)}</option>`).join('')}
          <option value="all-households">All households</option>
        </select>
        ${gear()}
      </div>
      <nav class="menu wrap" aria-label="Main menu" data-testid="main-menu">
        ${MENU.map((item) => menuItem(item, screen)).join('')}
      </nav>
      ${resultBar(screen)}`;
  }

  const headerNode = document.getElementById('app-header');

  /** Updates the menu, result bar and section summaries without touching what is being typed. */
  App.refreshChrome = () => {
    const { screen, sub } = App.route();
    if (screen === 'quick-start') return;
    headerNode.innerHTML = header();
    const sections = document.querySelector('.sections');
    if (sections) sections.innerHTML = App.sectionMenu(App.plan(), sub || 'about');
  };

  // --- Rendering ----------------------------------------------------------------

  App.actions['success-help'] = () => {
    App.ui.successHelp = !App.ui.successHelp;
    App.refreshChrome();
    document.querySelector('[data-testid="success-help-button"]')?.focus({ preventScroll: true });
    App.redraw();
  };

  App.redraw = () => {
    // What sticks below the header needs to know how tall it is.
    document.documentElement.style.setProperty('--header-h', `${headerNode.offsetHeight}px`);
    for (const box of document.querySelectorAll('[data-chart]')) App.charts[box.dataset.chart](box);
    App.layoutPhases();
    const pinned = [...document.querySelectorAll('[data-pinned]')].find((node) => node.offsetHeight && getComputedStyle(node).position === 'sticky');
    const stuck = [headerNode, pinned].reduce((sum, node) => sum + (node && getComputedStyle(node).position === 'sticky' ? node.offsetHeight : 0), 0);
    document.documentElement.style.setProperty('--stuck-h', `${stuck}px`);
  };

  App.actions['menu-off'] = () => {
    App.ui.menuHint = !App.ui.menuHint;
    App.refreshChrome();
    document.querySelector('[data-testid="menu-enjoy"]')?.focus({ preventScroll: true });
    App.redraw();
  };

  App.render = () => {
    const { screen } = App.route();
    // A household that isn't Ready has no "What can we enjoy?" to show.
    if (location.hash.startsWith('#enjoy') && screen === 'overview') history.replaceState(null, '', '#overview');
    const noRoom = document.querySelector('[data-testid="show-no-room"]');
    noRoom.hidden = screen !== 'enjoy';
    noRoom.textContent = App.ui.noRoom ? 'Hide the no-room message' : 'Show the no-room message';
    if (screen === 'quick-start' && (!App.draft || (!App.draft.isNew && App.draft.from !== App.state.household))) App.startDraft();
    // Keep the keyboard where it was.
    const focused = document.activeElement?.dataset?.testid;
    headerNode.innerHTML = header();
    document.getElementById('view').innerHTML = App.screens[screen]();
    App.redraw();
    if (focused) document.querySelector(`[data-testid="${focused}"]`)?.focus({ preventScroll: true });
  };

  let previous = App.route();
  // Assumptions has a "Back" to the screen it was opened from, with what was open there.
  let left = null;
  App.backHash = () => left?.hash ?? (App.plan() ? '#overview' : '#households');
  window.addEventListener('hashchange', (event) => {
    const route = App.route();
    if (previous.screen === 'quick-start' && route.screen !== 'quick-start') App.draft = null;
    if (route.screen === 'assumptions' && previous.screen !== 'assumptions') {
      left = { hash: new URL(event.oldURL).hash || '#households', screen: previous.screen, ui: App.ui };
      App.ui = {};
    } else if (route.screen !== previous.screen) {
      App.ui = previous.screen === 'assumptions' && left?.screen === route.screen ? left.ui : { phase: App.ui.phase };
    }
    previous = route;
    App.closeDrawer();
    App.render();
    window.scrollTo(0, 0);
  });

  let pending;
  window.addEventListener('resize', () => {
    clearTimeout(pending);
    pending = setTimeout(App.redraw, 120);
  });

  // --- Edit panel: the same side panel for every list ------------------------------

  const drawer = document.getElementById('drawer');
  let panel = null;

  App.closeDrawer = () => {
    if (drawer.open) drawer.close();
  };

  /**
   * spec: { title, note, fields: [{ key, label, type, value, options, help, show }], save(values) -> error, remove() }
   * A field of type 'note' holds no value: its render(values) is shown and kept up to date.
   */
  App.drawer = (spec) => {
    panel = spec;
    const field = (f) => {
      if (f.type === 'note') return `<div class="field" data-field="${f.key}" data-testid="note-${f.key}"></div>`;
      const id = `field-${f.key}`;
      const attrs = `id="${id}" name="${f.key}" data-testid="${id}"`;
      let control;
      if (f.type === 'password' || f.type === 'decimal') {
        control = f.type === 'password'
          ? `<input type="password" autocomplete="off" ${attrs}>`
          : `<input type="text" inputmode="decimal" class="year" ${attrs} value="${esc(f.value ?? '')}">`;
      } else if (f.type === 'select') {
        control = `<select ${attrs}>${f.options.map(([value, text]) => `<option value="${value}"${String(value) === String(f.value) ? ' selected' : ''}>${esc(text)}</option>`).join('')}</select>`;
      } else if (f.type === 'checkbox') {
        control = `<input type="checkbox" ${attrs}${f.value ? ' checked' : ''}>`;
      } else {
        const value = f.value === null || f.value === undefined ? '' : f.type === 'money' ? f.value.toLocaleString('en-US') : f.value;
        const extra = f.type === 'text' ? 'type="text" maxlength="60"' : f.type === 'money' ? 'type="text" inputmode="numeric" class="money"' : 'type="number" class="year"';
        control = `${f.type === 'money' ? '<span class="money-box">$' : ''}<input ${extra} ${attrs} value="${esc(value)}">${f.type === 'money' ? '</span>' : ''}`;
      }
      return `<div class="field${f.type === 'checkbox' ? ' check' : ''}" data-field="${f.key}">
        <label for="${id}">${esc(f.label)}</label>${control}${f.help ? `<p class="help">${esc(f.help)}</p>` : ''}</div>`;
    };
    drawer.innerHTML = `
      <form novalidate data-testid="edit-form">
        <h2 id="drawer-title" data-testid="edit-title">${esc(spec.title)}</h2>
        ${spec.note ? `<p class="help">${esc(spec.note)}</p>` : ''}
        ${spec.fields.map(field).join('')}
        <p class="warn" data-testid="edit-error" role="alert"></p>
        <div class="actions">
          <button type="submit" class="${spec.danger ? 'danger' : 'primary'}" data-testid="edit-save">${spec.saveText ?? 'Save'}</button>
          <button type="button" data-drawer="cancel" data-testid="edit-cancel"${spec.danger ? ' autofocus' : ''}>Cancel</button>
          ${spec.remove ? '<button type="button" class="remove" data-drawer="remove" data-testid="edit-remove">Remove</button>' : ''}
        </div>
      </form>`;
    showFields();
    drawer.showModal();
  };

  function values() {
    const form = drawer.querySelector('form');
    return Object.fromEntries(panel.fields.filter((f) => f.type !== 'note').map((f) => {
      const control = form.elements[f.key];
      if (f.type === 'checkbox') return [f.key, control.checked];
      const text = control.value.trim();
      if (f.type === 'text' || f.type === 'select' || f.type === 'password') return [f.key, text];
      if (text === '') return [f.key, null];
      return [f.key, Number(text.replace(/[$,\s]/g, ''))];
    }));
  }
  function showFields() {
    const now = values();
    for (const f of panel.fields) {
      const node = drawer.querySelector(`[data-field="${f.key}"]`);
      if (f.show) node.hidden = !f.show(now);
      if (f.type === 'note') node.innerHTML = f.render(now);
    }
  }
  drawer.addEventListener('input', showFields);
  drawer.addEventListener('submit', (event) => {
    event.preventDefault();
    const entered = values();
    const bad = panel.fields.find((f) => Number.isNaN(entered[f.key]));
    const error = bad ? `Type a number for “${bad.label}.”` : panel.save(entered);
    if (error) {
      drawer.querySelector('[data-testid="edit-error"]').textContent = error;
      return;
    }
    drawer.close();
    App.render();
  });
  drawer.addEventListener('click', (event) => {
    const what = event.target.closest('[data-drawer]')?.dataset.drawer;
    if (event.target === drawer || what === 'cancel') drawer.close();
    if (what === 'remove') {
      panel.remove();
      drawer.close();
      App.render();
    }
  });

  // --- Events ----------------------------------------------------------------------

  let toastTimer;
  App.toast = (text) => {
    const node = document.getElementById('toast');
    node.textContent = text;
    node.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { node.hidden = true; }, 5000);
  };

  const switchHousehold = (key) => {
    App.state.household = key;
    App.ui = {};
    App.render();
  };
  App.changes.household = (select) => {
    if (select.value !== 'all-households') return switchHousehold(select.value);
    location.hash = '#households';
  };
  App.actions['household-switch'] = (el) => switchHousehold(el.dataset.value);
  App.actions.period = (el) => {
    App.state.period = el.dataset.value;
    App.render();
  };
  App.actions.dollars = (el) => {
    App.state.dollars = el.dataset.value;
    App.render();
  };

  document.addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (el && !el.disabled) App.actions[el.dataset.action](el);
  });
  document.addEventListener('change', (event) => {
    const el = event.target.closest('[data-change]');
    if (el) App.changes[el.dataset.change](el);
  });
  document.addEventListener('input', (event) => {
    const el = event.target.closest('[data-input]');
    if (el) App.inputs[el.dataset.input](el);
  });

  App.render();
})();
