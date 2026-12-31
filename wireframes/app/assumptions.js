// Assumptions (ADM-01 to ADM-04): app-wide settings for slice 1, and the official figures.
// The values and their basis come from PRD section 8. They change no result here; only the entry checks
// (SET-15, SET-20) and the home sale estimate (CAL-37) read them back.
'use strict';

(() => {
  const { esc, money } = App;

  const link = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
  const SURVEY = link('https://www.portfoliolab.app/capital-market-assumptions/horizon-actuarial', 'PortfolioLab');
  const VOLATILITY = link('https://www.associated-admin.com/zsvgml26/L338/338%20Pension/02.06.25/338P%20Horizon%20Report.pdf', 'an earlier edition');
  const AGE_TABLE = link('https://www.cms.gov/files/document/statespecagecrv042517pdf', 'CMS age table');
  const KFF = link('https://www.kff.org/affordable-care-act/state-indicator/marketplace-average-benchmark-premiums/', 'KFF');
  const MILLIMAN = link('https://media.milliman.com/v1/media/edge/images/millimaninc5660-milliman6442-prod27d5-0001/media/Milliman/PDFs/2026-Articles/11-9-26_Comparison-annual-beneficiary-health-care-spending-Medicare-coverage-2026.pdf', 'Milliman, 2026');
  const CARESCOUT = link('https://www.carescout.com/cost-of-care', 'CareScout Cost of Care Survey');
  const PART_B = link('https://www.cms.gov/newsroom/fact-sheets/2027-medicare-parts-b-premiums-deductibles', 'CMS fact sheet');
  const LIFE_TABLE = link('https://www.ssa.gov/oact/STATS/table4c6.html', 'Social Security Administration');

  // --- The settings ------------------------------------------------------------

  /** A setting with one number. `range` is the allowed range in the data model. */
  const one = (key, label, value, show, basis, range = [0, Infinity], more = {}) => ({
    key, label, basis, def: { v: value },
    fields: [{ key: 'v', label, type: 'decimal' }],
    show: (s) => show(s.v),
    check: (s) => {
      if (s.v === null || s.v < range[0] || s.v > range[1]) {
        return range[1] === Infinity ? `Type a number, ${range[0]} or more.` : `Type a number from ${range[0]} to ${range[1]}.`;
      }
      if (more.whole && !Number.isInteger(s.v)) return 'Type a whole number.';
    },
  });
  const percent = (v) => `${v}%`;
  const years = (v) => `${v} ${v === 1 ? 'year' : 'years'}`;
  const whole = { whole: true };

  const phase = (key, label, name, lastAge, show) => ({
    key, label, basis: 'CFP practice. Spending starts the same in each phase, which is the cautious choice.',
    def: lastAge === null ? { name } : { name, lastAge },
    fields: [{ key: 'name', label: 'Name', type: 'text' }, ...(lastAge === null ? [] : [{ key: 'lastAge', label: 'Older spouse’s age in its last year', type: 'decimal' }])],
    show,
    check: (s) => {
      if (!s.name) return 'Type a name.';
      if (lastAge !== null && !(Number.isInteger(s.lastAge) && s.lastAge >= 50 && s.lastAge <= 110)) return 'Type an age from 50 to 110.';
    },
  });

  const pattern = (key, label, first, middle, last, basis) => ({
    key, label, basis, def: { first, middle, last },
    fields: [['first', 'First phase'], ['middle', 'Every phase in between'], ['last', 'Last phase']]
      .map(([field, text]) => ({ key: field, label: `${text}, percent of the extra`, type: 'decimal' })),
    show: (s) => `First ${s.first}%, in between ${s.middle}%, last ${s.last}%`,
    check: (s) => {
      if ([s.first, s.middle, s.last].some((v) => v === null || v < 0 || v > 100)) return 'Each share is from 0 to 100.';
    },
  });

  const PATTERN_NAMES = [['funAndComfort', 'Fun and comfort'], ['funFirst', 'Fun first'], ['even', 'Even']];

  const GROUPS = [
    ['prices', 'Prices and inflation', [
      one('generalInflation', 'General inflation', 3, (v) => `${v.toFixed(1)}% a year`, 'CFP case studies.', [0, 20]),
      one('healthInflation', 'Health inflation', 5, (v) => `${v.toFixed(1)}% a year`, 'CFP case studies.', [0, 20]),
      one('homeSellingCost', 'Home selling costs', 6, (v) => `${v}% of the price`, 'Starting value.', [0, 100]),
    ]],
    ['investments', 'Investments', [
      one('stockReturn', 'Stocks: average yearly return', 8.38, percent, `Horizon Actuarial 2026 survey of 43 advisors, as reported by ${SURVEY}. Before fund fees.`, [-20, 30]),
      one('stockVolatility', 'Stocks: volatility', 16.5, percent, `The same survey, ${VOLATILITY}.`),
      one('bondReturn', 'Bonds: average yearly return', 5.27, percent, `The same survey, as reported by ${SURVEY}.`, [-20, 30]),
      one('bondVolatility', 'Bonds: volatility', 5.9, percent, `The same survey, ${VOLATILITY}.`),
      one('correlation', 'Correlation between stocks and bonds', 0.2, (v) => String(v), 'Starting value.', [-1, 1]),
      one('presetConservative', 'Conservative mix: stocks', 30, percent, 'Starting value. The rest is bonds.', [0, 100]),
      one('presetBalanced', 'Balanced mix: stocks', 50, percent, 'Starting value. The rest is bonds.', [0, 100]),
      one('presetModerate', 'Moderate mix: stocks', 60, percent, 'Starting value. The rest is bonds.', [0, 100]),
      one('presetAggressive', 'Aggressive mix: stocks', 80, percent, 'Starting value. The rest is bonds.', [0, 100]),
      one('cashReturn', 'Cash return', 3.5, (v) => `${v}% a year`, 'The same survey as the investment mixes.', [0, 20]),
      one('bufferYears', 'Spending buffer in cash and bonds', 4, years, 'CFP case studies (4 to 5 years), tested with our own simulation.', [1, 50], whole),
    ]],
    ['readiness', 'Readiness and how long plans run', [
      one('readyOdds', 'Ready: success rate of at least', 85, percent, 'Product decision. The poor market follows this limit.', [0, 100]),
      one('closeMargin', 'Close: within this far of the limit', 10, (v) => `${v} points`, 'Product requirement RDY-01.', [0, 100]),
      one('horizonChance', 'Share of couples whose money would need to last longer than the plan', 10, percent, 'Starting value.', [1, 100]),
      one('minimumYears', 'Shortest plan', 5, (v) => `${years(v)} ahead`, 'Product requirement RDY-02.', [1, 30], whole),
    ]],
    ['phases', 'Phases and extra spending', [
      phase('phase1', 'First suggested phase', 'Active years', 74, (s) => `${s.name}, to age ${s.lastAge}`),
      phase('phase2', 'Second suggested phase', 'Slower years', 84, (s) => `${s.name}, to age ${s.lastAge}`),
      phase('phase3', 'Last suggested phase', 'Later years', null, (s) => `${s.name}, the rest of the plan`),
      {
        key: 'defaultPattern', label: 'Pattern used unless a couple picks another', basis: 'Starting value.',
        def: { v: 'funAndComfort' }, fields: [{ key: 'v', label: 'Pattern', type: 'select', options: PATTERN_NAMES }],
        show: (s) => PATTERN_NAMES.find(([key]) => key === s.v)[1], check: () => undefined,
      },
      pattern('funAndComfort', 'Fun and comfort', 100, 50, 50, 'Starting value.'),
      pattern('funFirst', 'Fun first', 100, 50, 0, 'Product requirement, section 4.'),
      pattern('even', 'Even', 100, 100, 100, 'Product requirement, section 4.'),
    ]],
    ['health', 'Health costs', [
      one('premium40', 'Before 65: premium at age 40, a person', 703, (v) => `${money(v)} a month`, `${KFF} national average benchmark for 2027, with the ${AGE_TABLE}.`),
      one('pocket', 'Before 65: out of pocket, a person', 2500, (v) => `${money(v)} a year`, 'Starting value. No current official average was found.'),
      one('from65', 'From 65: supplement, drug plan and out of pocket, a person', 5000, (v) => `${money(v)} a year`, `${MILLIMAN}, rounded. Medicare Part B is under Official figures.`),
      one('healthPriceYear', 'Price year of these health costs', 2027, (v) => String(v), 'Product requirements, section 8.', [2000, 2100], whole),
    ]],
    ['care', 'Long-term care', [
      one('careHome', 'In-home care, 44 hours a week', 80000, (v) => `${money(v)} a year`, `National median, ${CARESCOUT}, rounded.`),
      one('careAssisted', 'Assisted living', 74000, (v) => `${money(v)} a year`, `National median, ${CARESCOUT}, rounded.`),
      one('careShared', 'Nursing home, shared room', 115000, (v) => `${money(v)} a year`, `National median, ${CARESCOUT}, rounded.`),
      one('carePrivate', 'Nursing home, private room', 130000, (v) => `${money(v)} a year`, `National median, ${CARESCOUT}, rounded.`),
      one('carePriceYear', 'Price year of these care costs', 2025, (v) => String(v), 'The year of the survey figures.', [2000, 2100], whole),
      one('careAge', 'Care starts at age', 85, (v) => String(v), 'Starting value.', [65, 110], whole),
      one('careYears', 'Care lasts', 3, years, 'Starting value.', [1, 20], whole),
    ]],
    ['limits', 'Limits and checks', [
      one('goalMinimum', 'Smallest goal, each time', 20000, money, 'Product decision. A one-time $20,000 lowers safe spending by about $800 a year.'),
      one('entryCheck', 'Ask “is that right?” above this share of investments', 10, percent, 'Product requirement SET-15.', [0, 100]),
      one('workingYears', 'Longest time until retirement', 5, years, 'Product decision.', [0, 20], whole),
    ]],
  ];

  const SETTINGS = GROUPS.flatMap(([, , list]) => list);
  const values = Object.fromEntries(SETTINGS.map((s) => [s.key, { ...s.def }]));
  const changed = (s) => JSON.stringify(values[s.key]) !== JSON.stringify(s.def);
  App.setting = (key) => values[key].v;
  App.assumptionsChanged = () => SETTINGS.some(changed);

  // The slice 1 official figures that the PRD gives (ADM-02).
  const OFFICIAL = [
    ['partB', 'Medicare Part B, a person', '$2,513 a year ($209.40 a month)', '2027',
      `${PART_B}, November 17, 2026.`],
    ['premiums', 'Health premium before 65, a person, by age', '$14,720 at 55 · $16,086 at 57 · $17,915 at 60 · $19,803 at 64, a year', '2027',
      `${AGE_TABLE}, applied to the ${KFF} benchmark premium.`],
    ['lifeTable', 'Life table, used for how long plans run', 'Chance of dying at each age', '2023',
      `2023 period table, from the 2026 Trustees Report, ${LIFE_TABLE}.`],
  ];

  // --- The screen --------------------------------------------------------------

  const admin = () => !!App.state.admin;

  /** Gives each source link in a row its own test id. */
  const marked = (id, html) => {
    let count = 0;
    return html.replace(/<a /g, () => `<a data-testid="${id}-link-${(count += 1)}" `);
  };

  const row = (s) => `
    <li data-testid="setting-${s.key}"${admin() ? ' class="editing"' : ''}>
      <div class="what">
        <strong>${esc(s.label)}</strong>${changed(s) ? `<span class="tag changed" data-testid="setting-${s.key}-changed">Changed from default</span>` : ''}
        <small data-testid="setting-${s.key}-basis">${marked(`setting-${s.key}`, s.basis)}</small>
        ${changed(s) ? `<small data-testid="setting-${s.key}-default">Default: ${esc(s.show(s.def))}</small>` : ''}
      </div>
      <div class="how" data-testid="setting-${s.key}-value">${esc(s.show(values[s.key]))}</div>
      ${admin() ? `
        <div class="row-actions">
          <button type="button" data-action="setting-edit" data-id="${s.key}" data-testid="edit-${s.key}" aria-label="Edit ${esc(s.label)}">Edit</button>
          ${changed(s) ? `<button type="button" class="quiet" data-action="setting-reset" data-id="${s.key}" data-testid="reset-${s.key}" aria-label="Reset ${esc(s.label)} to default">Reset to default</button>` : ''}
        </div>` : ''}
    </li>`;

  App.screens.assumptions = () => `
    ${App.screenHead('Assumptions', admin()
    ? '<button type="button" data-action="admin-done" data-testid="assumptions-done">Done editing</button>'
    : '<button type="button" class="primary" data-action="admin-unlock" data-testid="assumptions-edit">Edit</button>')}
    <p class="note" data-testid="assumptions-scope">These apply to every household. Changing one changes everyone’s results.</p>
    ${admin() ? `
      <section class="panel admin" data-testid="admin-panel">
        <p>You can change values below. <span class="help">This mockup doesn’t recalculate, and reloading brings the defaults back.</span></p>
        <button type="button" data-action="samples-restore" data-testid="restore-samples">Restore the sample households</button>
        <p class="help">Puts the three samples back as they first were. Your own households stay.</p>
      </section>` : ''}
    ${GROUPS.map(([key, title, list]) => `
      <section class="panel settings-group" data-testid="group-${key}">
        <h2>${title}</h2>
        <ul class="settings">${list.map(row).join('')}</ul>
      </section>`).join('')}
    <section class="panel settings-group" data-testid="group-official">
      <h2>Official figures</h2>
      <p class="help" data-testid="official-note">View only. Updated once a year.</p>
      <ul class="settings">${OFFICIAL.map(([key, label, value, year, source]) => `
        <li data-testid="official-${key}">
          <div class="what"><strong>${label}</strong>
            <small data-testid="official-${key}-year">Year: ${year}</small>
            <small data-testid="official-${key}-source">Source: ${marked(`official-${key}`, source)}</small></div>
          <div class="how" data-testid="official-${key}-value">${value}</div>
        </li>`).join('')}
      </ul>
    </section>`;

  App.actions['admin-unlock'] = () => {
    App.drawer({
      title: 'Admin passcode',
      note: 'Changing assumptions needs the admin passcode. In this mockup, any text works.',
      fields: [{ key: 'passcode', label: 'Admin passcode', type: 'password' }],
      saveText: 'Unlock',
      save: (v) => {
        if (!v.passcode) return 'Type the admin passcode.';
        App.state.admin = true;
      },
    });
  };
  App.actions['admin-done'] = () => {
    App.state.admin = false;
    App.render();
  };
  App.actions['setting-edit'] = (el) => {
    const s = SETTINGS.find((item) => item.key === el.dataset.id);
    App.drawer({
      title: s.label,
      note: 'This applies to every household.',
      fields: s.fields.map((f) => ({ ...f, value: values[s.key][f.key] })),
      save: (v) => {
        const error = s.check(v);
        if (error) return error;
        values[s.key] = Object.fromEntries(Object.keys(s.def).map((key) => [key, v[key]]));
      },
    });
  };
  App.actions['setting-reset'] = (el) => {
    const s = SETTINGS.find((item) => item.key === el.dataset.id);
    values[s.key] = { ...s.def };
    App.render();
    document.querySelector(`[data-testid="edit-${s.key}"]`)?.focus({ preventScroll: true });
  };
  App.actions['samples-restore'] = () => {
    App.restoreSamples();
    App.render();
    App.toast('Restored the three sample households.');
  };
})();
