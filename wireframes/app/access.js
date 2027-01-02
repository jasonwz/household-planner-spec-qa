// Sign-in and the list of households.
'use strict';

(() => {
  const { esc } = App;

  // --- Sign-in (SEC-01, SEC-06) ------------------------------------------------
  // A mockup: any text signs in, and what is typed is never kept or sent.

  const KEY = 'mockup-signed-in';
  const stored = () => {
    try {
      return sessionStorage.getItem(KEY) === 'yes';
    } catch {
      return false;
    }
  };
  let signedIn = stored();
  App.signedIn = () => signedIn;

  const MESSAGES = {
    wrong: 'That passcode isn’t right. Try again.',
    locked: 'Too many tries. Wait a few minutes, then try again.',
  };

  App.screens['sign-in'] = () => {
    const { sub } = App.route();
    const locked = sub === 'locked';
    const message = MESSAGES[sub] ?? '';
    return `
      <section class="panel sign-in" data-testid="sign-in-panel">
        <h1 data-testid="screen-title">Sign in</h1>
        <p data-testid="sign-in-purpose">See whether you can stop working, and how much you can enjoy.</p>
        <form novalidate data-testid="sign-in-form">
          <label for="passcode">Passcode</label>
          <input id="passcode" type="password" autocomplete="off" data-testid="passcode"${locked ? ' disabled' : ''}${message ? ' aria-describedby="sign-in-error"' : ''}>
          <p class="warn" id="sign-in-error" role="alert" data-testid="sign-in-error">${message}</p>
          <button type="submit" class="primary" data-testid="sign-in"${locked ? ' disabled' : ''}>Sign in</button>
        </form>
        <p class="notices"><span data-testid="fictional-notice">Fictional households only</span><span data-testid="advice-notice">For education, not financial advice.</span></p>
      </section>
      <p class="note sign-in-note" data-testid="mockup-note">Mockup: any text signs in. Nothing typed here is checked, kept or sent.
        See the <a href="#sign-in/wrong" data-testid="show-wrong">wrong-passcode message</a> or the <a href="#sign-in/locked" data-testid="show-locked">too-many-tries message</a>${
  sub ? ', or <a href="#sign-in" data-testid="show-sign-in">start over</a>' : ''}.</p>`;
  };

  document.addEventListener('submit', (event) => {
    if (event.target.dataset.testid !== 'sign-in-form') return;
    event.preventDefault();
    const box = event.target.elements.passcode;
    if (box.disabled) return;
    if (!box.value.trim()) {
      document.getElementById('sign-in-error').textContent = 'Type the passcode.';
      box.focus();
      return;
    }
    signedIn = true;
    try {
      sessionStorage.setItem(KEY, 'yes');
    } catch {
      // Without storage, reloading the page asks again.
    }
    if (location.hash === '#households') App.render();
    else location.hash = '#households';
  });

  // --- Households (SET-16, SEC-03, SEC-08) --------------------------------------

  const SAMPLE_ORDER = App.SAMPLES;
  const rank = (plan) => (plan.sampleId ? SAMPLE_ORDER.indexOf(plan.sampleId) : SAMPLE_ORDER.length);
  App.householdList = () => Object.values(App.households).sort((a, b) => rank(a) - rank(b));
  /** The households that have figures to show. */
  App.openable = () => App.householdList().filter((plan) => !plan.stub);

  let made = 0;
  App.newKey = () => `n${++made}`;

  function row(plan) {
    // Morgan and Casey have no sample figures, only what this list shows.
    const sample = plan.stub ? null : App.results(plan).sample;
    const result = sample?.result ?? plan.result;
    const rate = sample?.successRatePercent ?? plan.successRate;
    const year = plan.retirementYear;
    const id = plan.key;
    const button = (action, label, extra = '') =>
      `<button type="button" data-action="${action}" data-id="${id}" data-testid="${action.replace('household-', '')}-${id}" aria-label="${label} ${esc(plan.name)}"${extra}>${label}</button>`;
    return `
      <li data-testid="household-${id}">
        <div class="who">
          <strong data-testid="household-name-${id}">${esc(plan.name)}</strong>${plan.sampleId ? App.tag('Sample', `household-sample-${id}`) : ''}
          <small><span data-testid="household-retires-${id}">Retirement year ${year}</span> · <span data-testid="household-updated-${id}">Balances updated ${plan.updated}</span></small>${plan.isNew
            ? `<small data-testid="household-sample-results-${id}">Alex and Sam’s sample results, not yours</small>`
            : !plan.stub && App.edited(plan) ? `<small data-testid="household-stale-${id}">Sample results, before your changes</small>` : ''}
        </div>
        <p class="verdict ${App.verdictClass(result)}" data-testid="household-result-${id}"><strong>${App.resultText(result, plan)}</strong> Success rate ${App.rate(rate)}</p>
        <div class="row-actions">
          ${button('household-open', 'Open', ' class="primary"')}
          ${button('household-rename', 'Rename')}
          ${button('household-duplicate', 'Duplicate')}
          ${button('household-delete', 'Delete', ' class="remove"')}
        </div>
        ${App.ui.noFigures === id ? `<p class="note" role="status" data-testid="no-figures-${id}">The full sample comes with the app.</p>` : ''}
      </li>`;
  }

  const startButtons = `
    <button type="button" class="primary" data-action="household-new" data-testid="new-household">New household</button>
    <button type="button" data-action="samples-load" data-testid="load-samples">Load the samples</button>`;

  App.screens.households = () => {
    const preview = App.route().sub === 'empty';
    const list = preview ? [] : App.householdList();
    if (!list.length) {
      return `
        ${App.screenHead('Households')}
        ${preview ? '<p class="note" data-testid="empty-preview-note">Mockup: this is the list when it is empty. Your households are unchanged. <a href="#households" data-testid="back-to-list">Back to the list</a></p>' : ''}
        <section class="panel empty" data-testid="households-empty">
          <h2>No households yet</h2>
          <p>Start your own, or load the three fictional sample households.</p>
          <div class="actions">${startButtons}</div>
        </section>`;
    }
    return `
      ${App.screenHead('Households', `<div class="actions head">${startButtons}</div>`)}
      <ul class="households panel" data-testid="household-list">${list.map(row).join('')}</ul>
      <p class="help" data-testid="households-help">Results are estimates from sample figures, before tax. Morgan and Casey have no sample figures in this mockup.</p>
      <p class="help"><a href="#households/empty" data-testid="show-empty">Mockup: see the list when it is empty</a></p>`;
  };

  App.actions['household-open'] = (el) => {
    const plan = App.households[el.dataset.id];
    if (plan.stub) {
      App.ui.noFigures = plan.key;
      App.render();
      return;
    }
    App.state.household = plan.key;
    location.hash = '#overview';
  };

  App.actions['household-rename'] = (el) => {
    const plan = App.households[el.dataset.id];
    App.drawer({
      title: 'Rename household',
      fields: [{ key: 'name', label: 'Name', type: 'text', value: plan.name, help: 'A nickname. Please don’t use real names.' }],
      save: (v) => {
        if (!v.name) return 'Type a name.';
        plan.name = v.name;
      },
    });
  };

  /** A name no other household has. */
  function copyName(name) {
    const taken = new Set(Object.values(App.households).map((plan) => plan.name));
    let next = `${name}, copy`;
    for (let i = 2; taken.has(next); i += 1) next = `${name}, copy ${i}`;
    return next;
  }

  /** Everything the couple entered, copied. The sample figures behind it are only read, so both share them. */
  App.copyPlan = (plan) => {
    if (plan.stub) return { ...plan };
    const copy = { ...plan };
    for (const key of ['people', 'phases', 'savings', 'goals', 'homes', 'income', 'health', 'care', 'legacy']) {
      copy[key] = structuredClone(plan[key]);
    }
    let n = 0;
    copy.nextId = () => `c${App.newKey()}-${++n}`;
    return copy;
  };

  App.actions['household-duplicate'] = (el) => {
    const plan = App.households[el.dataset.id];
    const copy = App.copyPlan(plan);
    Object.assign(copy, { key: App.newKey(), name: copyName(plan.name), sampleId: null });
    App.households[copy.key] = copy;
    App.render();
    App.toast(`Made “${copy.name}.”`);
  };

  /** Keeps a household with figures selected, if there is one. */
  function reselect() {
    if (!App.plan()) App.state.household = App.openable()[0]?.key ?? null;
  }

  App.actions['household-delete'] = (el) => {
    const plan = App.households[el.dataset.id];
    App.drawer({
      title: `Delete ${plan.name}?`,
      note: 'All of its data is removed. This can’t be undone.',
      fields: [],
      saveText: 'Delete',
      danger: true,
      save: () => {
        delete App.households[plan.key];
        reselect();
        App.toast(`Deleted ${plan.name}.`);
      },
    });
  };

  const addSample = (sample) => {
    const plan = App.makeSample(sample);
    App.households[plan.key] = plan;
    return plan;
  };

  App.actions['samples-load'] = () => {
    const have = new Set(Object.values(App.households).map((plan) => plan.sampleId));
    const added = SAMPLE_ORDER.filter((sample) => !have.has(sample)).map((sample) => addSample(sample).name);
    reselect();
    if (location.hash !== '#households') location.hash = '#households';
    else App.render();
    App.toast(added.length ? `Added ${App.list(added)}.` : 'All three samples are already in the list.');
  };

  /** ADM-04: the three samples as they first were. Other households stay. */
  App.restoreSamples = () => {
    const open = App.plan()?.sampleId;
    for (const plan of Object.values(App.households)) if (plan.sampleId) delete App.households[plan.key];
    for (const sample of SAMPLE_ORDER) addSample(sample);
    if (open) App.state.household = open;
    reselect();
  };

  App.actions['household-new'] = () => {
    App.startDraft({ fresh: true });
    location.hash = '#quick-start/about';
  };
})();
