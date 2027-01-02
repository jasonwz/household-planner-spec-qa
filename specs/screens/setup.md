# Our plan and Quick start

Based on PRD version 1.24. `Open: Q-n` means the point isn't settled: see [open-questions.md](../../product/open-questions.md). `{ }` in a test id is a placeholder. The side panel is in [every-screen.md](every-screen.md).

## Match

- NAV-02: Our plan, `#plan/{section}` (`wireframes/app/plan.js`).
- SET-18: Quick start, `#quick-start/{step}`, same file.

## Section menu

- NAV-02: in order: `section-about`, `section-phases`, `section-savings`, `section-spending`, `section-homes`, `section-income`, `section-health`, `section-legacy`, each with `section-{key}-summary`. Inside `section-menu`; the open one is in `section-content`.
- NAV-02: “estimated” (`section-estimated`) shows if anything inside still is; never for something $0 or off. What counts and how it is cleared: Open: Q-112
- NAV-03: an empty list is just its “Add” button, with no message.

## About us

- SET-01: `about-list`. `person-{n}` edits name or nickname, birth year and life table (average, female, male). Age limits aren’t applied to a saved household.
- SET-01: errors: “Type a name.”, “Type a birth year, such as 1970.” Other limits: Open: Q-110
- SET-19: `retirement-year` asks “What will be the first full year you’re BOTH retired?” with “One of you may stop earlier. Until this year, we assume the pay still coming in covers your spending.”
- SET-19: any past year, this year, or up to the limit in Assumptions (5 years after the start year). “Choose {year} or earlier. The app covers up to 5 working years.” Anything else: “Type a year, such as 2027.”
- SET-19: after the start year, `new-savings-note`: “New savings before then aren’t counted. If you save more, you’ll be better off than this shows.”
- SET-19: changing the year moves part-time work by as many years. Nothing else entered changes. (The mockup doesn’t move it.)
- RDY-02: `plan-last-year` takes a year from 5 ahead (“Choose {year} or later.”) to 99 after the start year (“Choose {year} or earlier.”).
- RDY-02: while a year is typed, `last-year-result` shows both ages in it. If it is earlier than the default, “About {x} in 10 couples your age would need their money to last longer.” (`last-year-example`). Never a life expectancy.
- RDY-02: going back to the app’s own year: Open: Q-119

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
- SET-03: every type but cash has a mix: four presets or a typed percentage, 0 to 100. A new one starts at Moderate, estimated.
- SET-02: errors: “Type a name.”, “Type a balance, such as 150,000.”, “Only cash and taxable savings can be joint.”, “Type a percentage from 0 to 100.”
- SET-03: `savings-total`, and `savings-mix`: “Your overall mix: {x}% stocks, {y}% bonds.” With nothing but cash: Open: Q-121

## Spending and goals

- SET-04: `spending-table`, one column a phase (`spend-head-{n}` with years and ages), `baseline-{n}`, `lifestyle-{n}`, `total-{n}`.
- SET-04: `unit-monthly`, `unit-yearly` set how amounts are typed, in today’s dollars.
- SET-04: later phases copy the first and follow it, marked `baseline-{n}-estimated` or `lifestyle-{n}-estimated`, until either amount is typed in them.
- SET-04: $0 is fine. Blank or not a whole number: “Type a whole number of dollars. $0 is fine.” (`spend-error`), and the old amount returns.
- SET-04: under the table, `spending-meaning`. Nothing typed yet: total “—”.
- SET-05: `did-you-include` starts closed; `did-you-include-toggle` opens it.
- SET-20: `expense-list`, `expense-{n}`, `add-expense`. Fields: name, amount, label (Essentials or Lifestyle), first year, repeats every, last year (only if repeating), “Count this in the plan”.
- SET-20: errors: “Type a name.”, “Goals start at $20,000. Add anything smaller to your yearly totals.”, “Type the first year.”, “Repeat every 1 to 50 years, or leave it empty.”, “The last year can’t come before the first.” The $20,000 comes from Assumptions.
- SET-20: a goal left out says “Left out of the plan. Nothing is deleted.”
- SET-15: above 10% of total investments (Assumptions): “{name}: {amount} is {x}% of your investments. Is that right?” A phase total adds “a year”. Shown as `entry-check-phase` or `entry-check-goal`; saving is never blocked. Whether cash counts: Open: Q-120

## Homes

- SET-11: `home-list`, `home-{n}`, `add-home`. A main home and one second home or rental; with two, `add-home` is off.
- SET-11: the last payment year and loan balance show only with a payment above 0.
- CAL-37: typing a sale year shows the steps: `sale-estimate`, `sale-headline`, `sale-value`, `sale-price`, `sale-costs`, `sale-loan`, `sale-cash`, `sale-today`, `sale-caution` (tax isn’t included). Until there is enough: “Type the value today, the sale year and any loan balance to see the estimate.”
- SET-11: errors: “Type a name.”, “Type the year of the last mortgage payment.”, “Choose a sale year from {start year}.” (also above start year + 99), “Type the value today, so the app can estimate the cash from the sale.”, “Type the loan balance today.”
- SET-11: no home: the summary says “No home”.

## Income

- SET-07: `social-security-{n}`, one a person, can’t be removed. Monthly benefit at 67 (0 if none; assume work stops at the retirement date) and claiming age 62 to 70. Errors: “Type a monthly amount.”, “Choose an age from 62 to 70.”
- SET-08: `income-list`, `income-{n}`, `add-income`. Pension and annuity also have a COLA box (off) and the survivor’s share (50%, “How much your spouse would keep receiving.”).
- SET-09: rent asks “Which home is it from?”, with the homes and “None”. One-time amounts have no last year.
- SET-09: empty last year means the end of the plan.
- SET-09: errors: “Type a name.”, “Type an amount.”, “Type the first year.”, “The last year can’t come before the first.”, “Choose whose it is.” (joint part-time work, pension or annuity), “Type a share from 0 to 100.”
- SET-08: typing an age for a start or end year: Open: Q-118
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

## Quick start

- SET-18: steps `step-{key}` in `quick-steps`: About us, Phases, Savings, Spending, Homes, Income. `quick-progress`, `quick-step-{key}`. No main menu or result bar.
- SET-18: `quick-back`, `quick-next` (last step: “See our result”, which saves and opens Overview), `quick-skip` (not on the last step). `quick-exit` leaves and saves nothing.
- SET-18: progress shown on the steps: Open: Q-115
- SET-18: filled in: “Our household”, “Partner 1”, “Partner 2”, “Joint cash”. Empty boxes, required answers and Skip: Open: Q-113
- SET-18: About us: `quick-intro`, `quick-household-name`, `quick-born-{n}`, `quick-retirement-year`, `new-savings-note`.
- SET-01: `quick-about-warn`: “This app isn’t designed for you yet: both of you should be 50 to 64.” or “…your birth years should be no more than 3 apart.” Whether it blocks: Open: Q-114
- SET-18: Savings: `quick-savings`, `quick-{type}-total`, `quick-{type}-mix`, `quick-{type}-estimated`; `quick-{type}-confirm` (“This is right”) confirms Moderate. Typed percentage: Open: Q-116
- SET-18: pre-tax, Roth and HSA totals are split evenly. How they are listed afterward: Open: Q-117
- SET-18: Savings and Spending explain “Estimated means we filled this in for you.” (`quick-estimated-help`)
- SET-18: Spending has the table and goals. `quick-next` with the first phase blank: “Type the first phase’s essentials and lifestyle, or choose Skip.” (`quick-error`)
- SET-18: Homes: `quick-mortgage-payment`, `quick-mortgage-last-year`, and `quick-homes-later`.
- SET-18: Income: `quick-benefit-{n}`, and optional `add-other-income`.
- SET-18: a bad number: “Type a whole number.” (`quick-error`)
- SET-18: afterward Overview’s first-look line ends “Add your details to sharpen this.”

## While calculating

- NAV-04: what shows while a saved change is worked out: Open: Q-105

## Phone

- NAV-02: the section list and a section are separate views; `all-sections` goes back.
- SET-04: one phase column at a time, chosen with `spend-phase-{n}`.
- SET-06: a narrow phase on the timeline shows its number.
