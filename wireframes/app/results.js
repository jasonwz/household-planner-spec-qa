// Overview and "What can we enjoy?", with Dream bigger.
'use strict';

(() => {
  const { esc, money } = App;

  App.bands = (plan) => plan.sample.phases.map((p, i) => ({ name: App.phaseName(plan, i), from: p.firstYear, to: p.lastYear }));
  App.yearAxis = (rows) => ({
    years: rows.map((r) => r.year),
    ageText: (i) => `${rows[i].ages[0]}/${rows[i].ages[1]}`,
    tipTitle: (i) => `${rows[i].year}, ages ${rows[i].ages[0]} and ${rows[i].ages[1]}`,
  });
  App.setLastYear = (plan, year) => {
    plan.lastYear = year;
    plan.dirty = true;
  };

  // --- Overview: one result box, then the two charts (RDY-05, ENJ-05) ----------

  App.screens.overview = () => {
    const household = App.plan();
    const plan = App.results(household);
    const { sample } = plan;
    const ages = App.agesIn(plan, plan.lastYear);
    return `
      ${App.resultsNote(household)}
      <section class="result-box ${App.verdictClass(sample.result)}" data-testid="answer">
        <div class="headline">
          <h1 data-testid="screen-title"><small>Success rate</small> <span data-testid="answer-rate">${App.rate(sample.successRatePercent)}</span></h1>
          <span class="badge">${App.verdictMark(sample.result)} <strong data-testid="answer-result">${App.resultText(sample.result, household)}</strong></span>
        </div>
        ${App.essentials(plan)}
        <p data-testid="fact-last-year"><span class="label">Plan runs to</span> <strong class="value">${plan.lastYear}</strong> <span class="detail">Ages ${ages[0]} and ${ages[1]}</span></p>
      </section>
      ${App.firstLook(household)}
      <div class="switch-row chart-controls">
        ${App.marketSwitch(plan)}
        ${App.dollarSwitch()}
      </div>
      ${App.mainChartPanel(plan)}
      ${App.taxChartPanel(plan)}
      <p class="help" data-testid="assumptions-used">Uses ${plan.startYear} figures. <a href="#assumptions" data-testid="see-assumptions">See all assumptions</a></p>`;
  };

  // --- What can we enjoy? (ENJ-01, ENJ-02) --------------------------------------

  const PATTERNS = [
    ['funAndComfort', 'Fun and comfort', 'Most while healthy, plus comfort and care later.'],
    ['funFirst', 'Fun first', 'As much as possible early.'],
    ['even', 'Even', 'The same extra throughout.'],
  ];
  const NO_ROOM = 'Your plan uses all the room you have.';

  /** One bar for each phase: the planned level with the extra stacked on top, all on one scale. */
  function bars(plan) {
    const phases = plan.sample.phases;
    const none = !!App.ui.noRoom;
    const amounts = phases.map((p) => {
      const planned = App.pick(p.yourPlan);
      return { planned, extra: none ? 0 : App.pick(p.extra[plan.pattern]), could: none ? planned : App.pick(p.couldPlanFor[plan.pattern]) };
    });
    const max = Math.max(...amounts.map((a) => a.could));
    const percent = (value) => ((value / max) * 100).toFixed(2);
    return `
      ${none ? '' : App.legend([['Your plan', '#c3ced1', 'block'], ['Room for more', 'var(--average)', 'block']])}
      <div class="levels" data-testid="levels-chart" role="list">
        ${phases.map((phase, i) => {
          const a = amounts[i];
          const last = phase.lastYear ?? plan.lastYear;
          const ages = plan.people.map((person) => `${phase.firstYear - person.born}–${last - person.born}`);
          return `
            <div class="level" role="listitem" data-testid="phase-${i + 1}">
              <h3><span data-testid="phase-${i + 1}-name">${esc(App.phaseName(plan, i))}</span> <small>${phase.firstYear}–${last}</small> <small>ages ${ages.join(' and ')}</small></h3>
              <div class="bar" aria-hidden="true">
                <i class="could" style="--p:${percent(a.could - a.planned)}%"></i>
                <i class="yours" style="--p:${percent(a.planned)}%"></i>
              </div>
              ${none ? '' : `<p class="added" data-testid="phase-${i + 1}-extra">+${money(a.extra)}</p>`}
              <p class="range"><span data-testid="phase-${i + 1}-your-plan">${money(a.planned)}</span>${none ? '' : ` <span aria-hidden="true">→</span><span class="sr-only">to</span> <span data-testid="phase-${i + 1}-could-plan">${money(a.could)}</span>`}</p>
              ${App.state.dollars === 'future' ? `<p class="range">in ${phase.firstYear} dollars</p>` : ''}
            </div>`;
        }).join('')}
      </div>`;
  }

  /** ENJ-01: the screen opens as good news. */
  function goodNews(plan) {
    const extra = plan.sample.phases[0].extra?.[plan.pattern];
    if (App.ui.noRoom || !extra?.yearlyToday) {
      return `<section class="good-news none" data-testid="good-news"><h2 data-testid="no-room">${NO_ROOM}</h2></section>`;
    }
    const after = plan.sample.usingAllTheExtra[plan.pattern];
    const name = App.phaseName(plan, 0);
    const years = /\byears$/i.test(name) ? name : `${name} years`;
    return `
      <section class="good-news" data-testid="good-news">
        <h2>Good news: you have room for more.</h2>
        <p class="more">Up to <strong data-testid="good-news-amount">${money(App.pick(extra))}</strong> more ${App.per()} in your ${esc(years)}, for planning something BIG.</p>
        <p data-testid="good-news-effect">Using all of it takes your success rate from ${App.rate(plan.sample.successRatePercent)} to about ${App.rate(after.successRatePercent)}.</p>
      </section>`;
  }

  // --- Dream bigger (ENJ-11) ----------------------------------------------------

  const NOT_RECALCULATED = 'Not recalculated in this mockup';

  /** The file's figures for what is tried: only the retirement year and the first phase's lifestyle. */
  function dreamResult(tried) {
    const { plan } = tried;
    const { sample } = plan;
    const first = plan.phases.find((p) => p.from === 0);
    if (!first || !sample.dreamBigger) return null;
    const key = `lifestyle-${first.id}`;
    if (!App.asSample(tried, [key])) return null;
    const added = tried.value(key) - sample.phases[0].lifestyleYearly;
    const option = sample.dreamBigger.options.find((o) => o.retirementYear === tried.value('retire') && o.addedToFirstPhaseLifestyle === added);
    if (!option) return null;
    // The file's room left is for Fun and comfort. The other patterns are known only for the plan as it is.
    const unchanged = !added && option.retirementYear === sample.retirementYear;
    const room = plan.pattern === 'funAndComfort' ? option.roomLeftYearly : unchanged ? sample.phases[0].extra[plan.pattern].yearlyToday : null;
    return { result: option.result, rate: option.successRatePercent, room };
  }

  const PATTERN_KEYS = PATTERNS.map(([key]) => key);

  /** The figures of the last run; before the first one, those of the plan as it is. */
  function shownDream(tried) {
    const { plan } = tried;
    const ran = tried.lastRun();
    if (ran) return ran.figures[plan.pattern];
    if (!tried.any()) return dreamResult(tried);
    const { sample } = plan;
    return { result: sample.result, rate: sample.successRatePercent, room: sample.phases[0].extra[plan.pattern].yearlyToday };
  }

  /** The line above the table: the retirement year, the result and the room left. */
  function dreamLine(tried) {
    const { plan } = tried;
    const retire = tried.value('retire');
    const entered = plan.retirementYear;
    const found = shownDream(tried);
    const step = (by, label, text, off) =>
      `<button type="button" data-action="dream-retire" data-value="${by}" data-testid="dream-retire-${label}" aria-label="Retire a year ${label}"${off ? ' disabled' : ''}>${text}</button>`;
    const room = () => {
      if (App.ui.noRoom || found.room === 0) return NO_ROOM;
      if (found.room === null) return `Room left: ${NOT_RECALCULATED.toLowerCase()}`;
      return `Room left: up to <strong>${money(found.room)}</strong> more a year in ${esc(tried.plan.phases[0].name)}`;
    };
    return `
      <div class="dream-line">
        ${entered > plan.startYear ? `
          <span class="retire">Retire in ${step(-1, 'earlier', '−', retire <= plan.startYear)}
            <strong data-testid="dream-retire-year">${retire}</strong>
            ${step(1, 'later', '+', retire >= entered)}</span>` : ''}
        ${found ? `
          <span class="${App.verdictClass(found.result)}" data-testid="dream-result">${App.verdictMark(found.result)} <strong>${App.resultText(found.result)}</strong> · Success rate ${App.rate(found.rate)}</span>
          <span data-testid="dream-room">${room()}</span>`
        : `<span data-testid="dream-not-recalculated">${NOT_RECALCULATED}</span>`}
        ${tried.waiting() ? '<span class="help" data-testid="dream-waiting">Press Run simulations to update the results.</span>' : ''}
      </div>
      ${retire < entered ? `<p class="note" data-testid="dream-social-security">${App.benefitMessage(retire)}</p>` : App.benefitAsk(App.plan())}`;
  }

  App.afterTry.dream = (tried) => {
    document.getElementById('dream-line').innerHTML = dreamLine(tried);
  };

  function dreamPanel(plan) {
    const tried = App.trial('dream', plan);
    const switched = App.state.period !== 'yearly' || App.state.dollars !== 'today';
    return `
      <section class="panel dream" id="dream" data-testid="dream-panel">
        <div class="run-row" data-pinned>
          <h2>Dream bigger</h2>
          <button type="button" class="primary" data-action="dream-run" data-testid="dream-run-simulations">Run simulations</button>
        </div>
        <div id="dream-line" aria-live="polite" data-testid="dream-line">${dreamLine(tried)}</div>
        ${switched ? '<p class="help" data-testid="dream-units">The room left is yearly, in today’s dollars.</p>' : ''}
        ${App.trySpending(tried)}
        ${App.tryGoals(tried)}
        ${App.tryButtons('dream')}
      </section>`;
  }

  App.actions['dream-open'] = () => {
    App.ui.dream = !App.ui.dream;
    App.render();
    if (App.ui.dream) document.getElementById('dream').scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  App.actions['dream-run'] = () => {
    const tried = App.trial('dream');
    // One set for each pattern, so that choosing another afterwards needs no new run.
    tried.run(Object.fromEntries(PATTERN_KEYS.map((pattern) => [pattern, dreamResult({ ...tried, plan: { ...tried.plan, pattern } })])));
    App.render();
  };
  App.actions['dream-retire'] = (el) => {
    const tried = App.trial('dream');
    tried.set('retire', tried.value('retire') + Number(el.dataset.value));
    App.render();
  };
  App.actions['no-room'] = () => {
    App.ui.noRoom = !App.ui.noRoom;
    App.render();
    window.scrollTo(0, 0);
  };

  App.screens.enjoy = () => {
    const household = App.plan();
    const plan = App.results(household);
    return `
      ${App.resultsNote(household)}
      ${App.screenHead('What can we enjoy?', App.switches())}
      ${goodNews(plan)}
      ${App.firstLook(household)}
      <section class="panel" data-testid="phase-comparison">
        ${App.ui.noRoom ? '' : `<fieldset>
          <legend>How should the extra be spread?</legend>
          <div class="choices">
            ${PATTERNS.map(([value, title, text]) => `
              <label class="choice"><input type="radio" name="pattern" value="${value}" data-change="pattern" data-testid="pattern-${value}"${plan.pattern === value ? ' checked' : ''}><span><strong>${title}</strong><span class="help">${text}</span></span></label>`).join('')}
          </div>
        </fieldset>`}
        ${bars(plan)}
        <p class="covered" data-testid="left-out">Health costs, goals and care are already covered in your plan.</p>
      </section>
      <div class="actions center">
        <button type="button" class="primary" data-action="dream-open" data-testid="dream-bigger" aria-expanded="${!!App.ui.dream}">Dream bigger</button>
      </div>
      ${App.ui.dream ? dreamPanel(plan) : ''}`;
  };

  App.changes.pattern = (input) => {
    App.plan().pattern = input.value; // The sample data has all three, so this needs no recalculation.
    App.render();
  };
})();
