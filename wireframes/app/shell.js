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
    return { screen: name, sub: name === screen ? sub : '' };
  };

  // --- Header ------------------------------------------------------------------

  const GEAR = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/></svg>';

  /** NAV-04: the result stays in view. */
  function resultBar() {
    const plan = App.plan();
    const { result, worksInOf100 } = plan.sample;
    const ready = result === 'Ready';
    return `
      <div class="result-bar ${ready ? 'ready' : 'close'}" data-testid="result-bar">
        <div class="wrap">
          <span><strong data-testid="result-status"><span aria-hidden="true">${ready ? '●' : '◐'}</span> ${result}:</strong> <span data-testid="result-works">works in ${worksInOf100} of 100.</span></span>
          <span data-testid="result-poor">Poor market: ${App.poorText(plan)}.</span>
          ${plan.dirty || App.state.assumptionsChanged ? '<span class="dirty" data-testid="result-note">This mockup doesn’t recalculate.</span>' : ''}
        </div>
      </div>`;
  }

  const gear = (screen) =>
    `<a class="icon" href="#assumptions" data-testid="settings-button" aria-label="Settings: assumptions" title="Assumptions"${screen === 'assumptions' ? ' aria-current="page"' : ''}>${GEAR}</a>`;

  function header() {
    const { screen, sub } = App.route();
    if (screen === 'sign-in') return '';
    // The list is where a household is chosen, so no one household's menu or result shows there (Q-75).
    if (screen === 'households' || !App.plan() && screen !== 'quick-start') {
      return `
        <div class="topline wrap"><span class="brand">Household planner</span>
          ${screen === 'households' ? '' : '<a href="#households" data-testid="to-households">All households</a>'}
          ${gear(screen)}</div>`;
    }
    if (screen === 'quick-start') {
      // Quick start shows its steps instead of the menu (NAV-01).
      const at = Math.max(0, App.QUICK_STEPS.findIndex(([key]) => key === sub));
      return `
        <div class="topline wrap"><span class="brand">Household planner</span><span class="title">Quick start</span>
          <a href="#${App.draft?.isNew ? 'households' : 'overview'}" data-testid="quick-exit">Exit</a></div>
        <nav class="steps wrap" aria-label="Quick start steps" data-testid="quick-steps">
          ${App.QUICK_STEPS.map(([key, name], i) => `<a href="#quick-start/${key}" data-testid="step-${key}" class="${i < at ? 'done' : ''}"${i === at ? ' aria-current="step"' : ''}>${name}</a>`).join('')}
        </nav>`;
    }
    return `
      <div class="topline wrap">
        <span class="brand">Household planner</span>
        <select data-change="household" data-testid="household-switcher" aria-label="Household">
          ${App.openable().map((h) => `<option value="${h.key}"${h.key === App.state.household ? ' selected' : ''}>${esc(h.name)}</option>`).join('')}
          <option value="all-households">All households</option>
        </select>
        ${gear(screen)}
      </div>
      <nav class="menu wrap" aria-label="Main menu" data-testid="main-menu">
        ${MENU.map(([key, name]) => `<a href="#${key}" data-testid="menu-${key}"${key === screen ? ' aria-current="page"' : ''}>${name}</a>`).join('')}
      </nav>
      ${resultBar()}`;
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

  App.redraw = () => {
    // What sticks below the header needs to know how tall it is.
    document.documentElement.style.setProperty('--header-h', `${headerNode.offsetHeight}px`);
    for (const box of document.querySelectorAll('[data-chart]')) App.charts[box.dataset.chart](box);
    App.layoutPhases();
    const pinned = [...document.querySelectorAll('[data-pinned]')].find((node) => node.offsetHeight && getComputedStyle(node).position === 'sticky');
    const stuck = [headerNode, pinned].reduce((sum, node) => sum + (node && getComputedStyle(node).position === 'sticky' ? node.offsetHeight : 0), 0);
    document.documentElement.style.setProperty('--stuck-h', `${stuck}px`);
  };

  App.render = () => {
    const { screen } = App.route();
    if (screen === 'quick-start' && (!App.draft || (!App.draft.isNew && App.draft.from !== App.state.household))) App.startDraft();
    // Keep the keyboard where it was.
    const focused = document.activeElement?.dataset?.testid;
    headerNode.innerHTML = header();
    headerNode.hidden = screen === 'sign-in';
    document.getElementById('view').innerHTML = App.screens[screen]();
    App.redraw();
    if (focused) document.querySelector(`[data-testid="${focused}"]`)?.focus({ preventScroll: true });
  };

  let previous = App.route();
  window.addEventListener('hashchange', () => {
    const route = App.route();
    if (previous.screen === 'quick-start' && route.screen !== 'quick-start') App.draft = null;
    if (route.screen !== previous.screen) App.ui = { phase: App.ui.phase };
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

  /** spec: { title, note, fields: [{ key, label, type, value, options, help, show }], save(values) -> error, remove() } */
  App.drawer = (spec) => {
    panel = spec;
    const field = (f) => {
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
    return Object.fromEntries(panel.fields.map((f) => {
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
    for (const f of panel.fields) if (f.show) drawer.querySelector(`[data-field="${f.key}"]`).hidden = !f.show(now);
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
