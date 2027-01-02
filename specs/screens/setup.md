# Our plan and Quick start

Based on PRD version 1.25. `{ }` in a test id is a placeholder. The side panel is in [every-screen.md](every-screen.md).

## Match

- NAV-02: Our plan, `#plan/{section}` (`wireframes/app/plan.js`).
- SET-18: Quick start, `#quick-start/{step}`, same file.

## Section menu

- NAV-02: in order: `section-about`, `section-phases`, `section-savings`, `section-spending`, `section-homes`, `section-income`, `section-health`, `section-legacy`, each with `section-{key}-summary`. Inside `section-menu`; the open one is in `section-content`.
- NAV-02: “estimated” (`section-estimated`) shows if anything inside still is; never for something $0 or off.
- NAV-03: an empty list is just its “Add” button, with no message.

## Estimated marks

- SET-18: every default in PRD section 8, “Used when the couple skips a question”, is marked “estimated”, in Quick start and Our plan. Names aren’t marked. Later phases’ copied spending is (SET-04).
- SET-18: saving a panel with `edit-save` clears its marks, changed or not. (The mockup still marks an Average life table and a claiming age of 67 after saving. Don’t.)
- SET-06: suggested phases’ names and years are never marked.

## About us

- SET-01: `about-list`. `person-{n}` edits name or nickname, birth year and life table (average, female, male). Age limits aren’t applied to a saved household.
- SET-01: errors: “Type a name.”, “Type a birth year, such as 1970.” (also before 1900).
- SET-19: `retirement-year` asks “What will be the first full year you’re BOTH retired?” with “One of you may stop earlier. Until this year, we assume the pay still coming in covers your spending.”
- SET-19: any year from 1990, up to the limit in Assumptions (5 years after the start year). “Choose {year} or earlier. The app covers up to 5 working years.” Anything else: “Type a year, such as 2027.”
- SET-19: after the start year, `new-savings-note`: “New savings before then aren’t counted. If you save more, you’ll be better off than this shows.”
- SET-19: changing the year moves part-time work by as many years. Nothing else entered changes. (The mockup doesn’t move it.)
- RDY-02: `plan-last-year` takes a year from 5 ahead (“Choose {year} or later.”) to 99 after the start year (“Choose {year} or earlier.”).
- RDY-02: while a year is typed, `last-year-result` shows both ages in it. If it is earlier than the default, “About {x} in 10 couples your age would need their money to last longer.” (`last-year-example`). Never a life expectancy.
- RDY-02: “Use the app’s year” (`use-app-year`) in that panel goes back to the app’s own. A typed year is kept as chosen. (The button isn’t in the mockup.)

## Phases

- SET-06: no money here. `timeline`, `timeline-phase-{n}`, `divider-{n}`, `timeline-ages`, `phase-list`, `phase-row-{n}` (`-name`, `-first`, `-last`, `-ages`), `phase-editor`.
- SET-06: drag a divider, focus it and press left or right, or type a last year. Each phase keeps at least a year. The last phase ends with the plan.
- SET-06: click a phase to select it. `phase-name-input` renames it (up to 60 characters; an empty name goes back).
- SET-06: `split-phase` halves the selected phase; `add-phase` halves the longest (the earlier if equal). The new one is “New phase”, with copied spending.
- SET-06: `remove-phase` removes without asking. The one before runs longer; if the first goes, the next starts in the retirement year.
- SET-06: 1 to 6 phases. At the limit, or with nothing long enough to split, the buttons are off.
- SET-06: errors (`phase-error`): “Choose a year from {low} to {high}.”, “The next phase has no year to spare.”, “Pick a phase of 2 years or more to split.”
- SET-06: a phase outside the plan says “Outside the plan. Kept, but not used.”

## Savings

- SET-02: `savings-list`, `savings-{n}` (`savings-{n}-value`), `add-savings`. Fields: name, tax type, owner, balance, investment mix, percent in stocks, cost basis, kind of plan, the age-55 question, “Count this in the plan”.
- SET-02: cost basis shows for taxable; kind of plan for pre-tax; “Did you leave, or will you leave, this employer in or after the year you turned 55?” for employer plans. It starts at yes if the retirement year is at least the birth year + 55.
- SET-02: balances are saved to the nearest $1,000; $500 rounds up.
- SET-02: unchecking “Count this in the plan” keeps the item, marked “left out”.
- SET-03: every type but cash has a mix: four presets or a typed percentage, 0 to 100. A new one starts at Moderate.
- SET-02: errors: “Type a name.”, “Type a balance, such as 150,000.”, “Only cash and taxable savings can be joint.”, “Type a percentage from 0 to 100.”
- SET-03: `savings-total`, and `savings-mix`: “Your overall mix: {x}% stocks, {y}% bonds.” With nothing but cash, or nothing saved, there is no mix line.

## Spending and goals

- SET-04: `spending-table`, one column a phase (`spend-head-{n}` with years and ages), `baseline-{n}`, `lifestyle-{n}`, `total-{n}`.
- SET-04: `unit-monthly`, `unit-yearly` set how amounts are typed, in today’s dollars.
- SET-04: later phases copy the first and follow it, marked `baseline-{n}-estimated` or `lifestyle-{n}-estimated`, until either amount is typed in them.
- SET-04: $0 is fine. Blank or not a whole number: “Type a whole number of dollars. $0 is fine.” (`spend-error`), and the old amount returns.
- SET-04: under the table, `spending-meaning`. Nothing typed yet: total “—”.
- SET-05: `did-you-include` starts closed; `did-you-include-toggle` opens it.
- SET-20: `expense-list`, `expense-{n}`, `add-expense`. Fields: name, amount, label (Essentials or Lifestyle), first year, repeats every, last year (only if repeating), “Count this in the plan”.
- SET-20: first and last year take a year, not an age. Under each box, both ages in that year (`note-first`, `note-last`). (Not in the mockup.)
- SET-20: errors: “Type a name.”, “Goals start at $20,000. Add anything smaller to your yearly totals.”, “Type the first year.”, “Repeat every 1 to 50 years, or leave it empty.”, “The last year can’t come before the first.” The $20,000 comes from Assumptions.
- SET-20: a goal left out says “Left out of the plan. Nothing is deleted.”
- SET-15: above 10% of total investments, cash included (Assumptions): “{name}: {amount} is {x}% of your investments. Is that right?” A phase total adds “a year”. Shown as `entry-check-phase` or `entry-check-goal`; saving is never blocked.
- CAL-35: a goal that needs pre-tax money in a working year, in the poor market, says on its line: “Paying for this while you’re still working would take pre-tax money. Tax isn’t included.” (`expense-{n}-pretax`). Every goal falling in such a year has it. Nothing shows on Overview. (Not in the mockup.)

## Homes

- SET-11: `home-list`, `home-{n}`, `add-home`. A main home and one second home or rental; with two, `add-home` is off.
- SET-11: a second main home is refused: “You already have a main home.” (Not in the mockup.)
- SET-11: the last payment year and loan balance show only with a payment above 0.
- CAL-37: typing a sale year shows the steps: `sale-estimate`, `sale-headline`, `sale-value`, `sale-price`, `sale-costs`, `sale-loan`, `sale-cash`, `sale-today`, `sale-caution` (tax isn’t included). Until there is enough: “Type the value today, the sale year and any loan balance to see the estimate.”
- SET-11: errors: “Type a name.”, “Type the year of the last mortgage payment.”, “Choose a sale year from {start year}.” (also above start year + 99), “Type the value today, so the app can estimate the cash from the sale.”, “Type the loan balance today.”
- SET-11: no home: the summary says “No home”.

## Income

- SET-07: `social-security-{n}`, one a person, can’t be removed. Monthly benefit at 67 (0 if none; assume work stops at the retirement date) and claiming age 62 to 70. Errors: “Type a monthly amount.”, “Choose an age from 62 to 70.”
- SET-08: `income-list`, `income-{n}`, `add-income`. Pension and annuity also have a COLA box (off) and the survivor’s share (50%, “How much your spouse would keep receiving.”).
- SET-09: every item asks “Taxed as” (`field-tax`): Ordinary income (to start) or Tax-free.
- SET-09: rent asks “Which home is it from?”, with the homes and “None”. One-time amounts have no last year.
- SET-09: empty last year means the end of the plan.
- SET-08: first and last year take a year, not an age. Under each box, both ages in that year (`note-first`, `note-last`). (Not in the mockup.)
- SET-09: errors: “Type a name.”, “Type an amount.”, “Type the first year.”, “The last year can’t come before the first.”, “Choose whose it is.” (joint part-time work, pension or annuity), “Type a share from 0 to 100.”
- ENJ-11: after an earlier year is kept, `check-social-security`: “Please update the Social Security estimates if you stop working in {year}.” It stays until both estimates are saved again.

## Health and care

- SET-12: `health-table` for each partner: `health-premium`, `health-out-of-pocket`, `health-total`, `health-from-65`; `health-costs-value` (“About {amount} in {year} for both.”); `health-note` (before any subsidy, varies by state, when each starts Medicare).
- SET-12: the screen also says that the amount before 65 rises with age and health inflation. (Not in the mockup.)
- SET-12: `use-own-amounts`: before 65 and from 65 for each; empty uses the estimate. An own amount is marked “your own”, and `health-costs-value` hides if either is before 65.
- SET-13: `long-term-care` (younger, on by default) and `long-term-care-other` (off). Fields: on or off, kind, state, own yearly cost, years (1 to 10, starts at 3). Error: “Choose 1 to 10 years.”
- SET-13: `note-covers` shows which years care falls in (`care-covers`); years before retirement don’t count.
- SET-13: when on, `care-today-{n}` gives the first year’s cost in today’s dollars, adding “because care costs rise faster than other prices” only while health inflation is higher.
- SET-13: `care-costs`, `care-cost-{type}`, `care-costs-source`, and `care-source` in the panel.
- SET-13: a state with no survey figure uses the national cost and says so beside it. (Not in the mockup.)

## Legacy

- SET-14: `legacy-list`, `legacy`. Amount ($0 is fine) and “Count our main home toward it”. Error: “Type an amount. $0 is fine.”
- SET-14: counting a home with no value is refused, under the box: “To count your home, type its value in Homes first.” Emptying that value in Homes while it counts: “Type the value today. Your home counts toward what you leave behind.” (Not in the mockup.)

## Quick start

- SET-18: steps `step-{key}` in `quick-steps`: About us, Phases, Savings, Spending, Homes, Income. `quick-progress` (“Step {n} of 6”), `quick-step-{key}`. No main menu or result bar.
- SET-18: `quick-back`, `quick-next` (last step: “See our result”, which saves and opens Overview). `quick-skip` only on Phases and Homes. `quick-exit` leaves and saves nothing.
- SET-18: a step is marked done only when what it asks for is filled in; passing or skipping it isn’t enough. Phases come filled in.
- SET-18: filled in: “Our household”, “Partner 1”, “Partner 2”, “Joint cash”, and the suggested phases.
- SET-18: birth years, retirement year, savings totals, spending and Social Security estimates start empty. No goals, homes or other income are filled in. (The mockup fills in sample amounts, says so, and has “Clear the sample amounts”. Don’t.)
- SET-18: `quick-next` with something required missing stays put and says what (`quick-error`): “Type both birth years and the retirement year.”, “Type at least one savings total.”, “Type the first phase’s essentials and lifestyle.”, “Type both Social Security estimates, or 0 for none.”
- SET-18: About us: `quick-intro`, `quick-household-name`, `quick-born-{n}`, `quick-retirement-year`, `new-savings-note`.
- SET-01: `quick-about-warn`: “This app isn’t designed for you yet: both of you should be 50 to 64.” or “…your birth years should be no more than 3 apart.” `quick-next` stays on About us until they are within the limits.
- SET-18: Savings: `quick-savings`, `quick-{type}-total`, `quick-{type}-mix`, `quick-{type}-estimated`; `quick-{type}-confirm` (“This is right”) confirms Moderate.
- SET-03: `quick-{type}-mix` also offers “Type a percentage” (`quick-{type}-percent`): “Type a percentage from 0 to 100.” (Not in the mockup.)
- SET-18: an empty total counts as $0. At least one total above $0 is needed.
- SET-18: pre-tax, Roth and HSA totals are saved as one line for each person, split evenly. If a total doesn’t split evenly to $1,000, the first person gets the extra $1,000. (The mockup shows “Split between you”.)
- SET-18: Savings and Spending explain “Estimated means we filled this in for you.” (`quick-estimated-help`)
- SET-18: Spending has the table and goals.
- SET-18: Homes: `quick-mortgage-payment`, `quick-mortgage-last-year`, and `quick-homes-later`. A payment needs its last year: “Type the year of the last mortgage payment.”
- SET-18: Income: `quick-benefit-{n}`, and optional `add-other-income`.
- SET-18: a bad number: “Type a whole number.” (`quick-error`)
- SET-18: afterward Overview’s first-look line ends “Add your details to sharpen this.”

## While calculating

- NAV-04: saving a change keeps the last results, with “Working…”, as on [every screen](every-screen.md). A failed save or calculation shows there too.

## Phone

- NAV-02: the section list and a section are separate views; `all-sections` goes back.
- SET-04: one phase column at a time, chosen with `spend-phase-{n}`.
- SET-06: a narrow phase on the timeline shows its number.
