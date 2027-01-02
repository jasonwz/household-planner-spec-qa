# What if?

Based on PRD version 1.25. `{ }` in a test id is a placeholder.

## Match

- CMP-01: `#whatif` (`wireframes/app/explore.js`, `trying.js`). Always today’s dollars (ENJ-08).

## Comparison

- CMP-03: `whatif-chart-panel`, `whatif-chart`, `whatif-chart-tooltip`: savings by year, Original and Adjusted. It follows the market switch (ENJ-07). Point or use left and right to read a year.
- RDY-07: in the poor market, the chart marks “Savings run out {year}” for either plan.
- ENJ-07: the market switch, with no steady return beside it. (The mockup shows `steady-return` here. Don’t.)
- RDY-05: `first-look-label`, as on Overview. (Not in the mockup.)
- CMP-03: `key-numbers`: `compare-result`, `compare-works`, `compare-poor`, each with `-original` and `-adjusted`. Rows that differ are highlighted. Essentials odds aren’t shown (RDY-01).
- RDY-07: `compare-poor`: “Savings last the whole plan”, “Savings run out at about {older spouse’s age}”, “Savings run out in the plan’s last year” or “Everything is paid, but less is left than you plan to leave behind”.
- RDY-07: `compare-plan-age`, “The plan goes to {age}.”, when either plan runs out.
- RDY-05: facts only: no suggested fix and no guess at the cause.
- CMP-04: both sides use the same simulated markets.

## Running

- CMP-01: the original never changes. Before anything is tried, Adjusted equals it.
- CMP-01: `run-simulations` updates Adjusted. Until pressed, the last results stay, with “Press Run simulations to update the results.” (`whatif-waiting`).
- CMP-01: the button and the comparison stay in view while scrolling, on every screen size. The chart does too, except on a phone. (The mockup lets them all scroll away on a short screen.)

## What can be adjusted

- CMP-02: `adjustments`. Retirement year: `adjust-retire-{year}`, from the start year to the limit (SET-19), plus the current year if earlier.
- CMP-02: `whatif-spending-table`, `whatif-baseline-{n}`, `whatif-lifestyle-{n}`, `whatif-total-{n}`, `unit-*`.
- CMP-02: `whatif-goals`: `whatif-goal-{n}-amount` with `-every` or `-year`; `whatif-add-goal`; `whatif-added-goal-{n}-remove`.
- SET-20: under a one-time goal’s year box, both ages in that year. (Not in the mockup.)
- CMP-02: `adjust-claim-0`, `adjust-claim-1`: 62 to 70 (`adjust-claims`).
- CMP-02: `adjust-mix`, a box for one overall mix, any stock percentage from 0 to 100. (The mockup offers a list.)
- CMP-02: `adjust-legacy` only if the legacy is above $0.
- CMP-02: a changed value is highlighted, with “Original {value}” (`…-original`).
- CMP-02: not here: last year of the plan, long-term care, home sale, phases, pensions, part-time work, rent.

## Keep, copy or discard

- CMP-05: `whatif-keep`, `whatif-save-copy`, `whatif-discard`, with the same messages as [Dream bigger](what-can-we-enjoy.md). Nothing is saved until one of the first two.
- CMP-05: Keep of the mix gives every account but cash that percentage (SET-03).
- ENJ-11: keeping an earlier year asks for new Social Security estimates (`check-social-security`).
- CMP-05: after a copy is saved, the changes are cleared from this plan. A copy with an earlier retirement year asks for new estimates (ENJ-11).
- CMP-05: leaving the screen with changes not kept asks first (`leave-prompt`), as in [Dream bigger](what-can-we-enjoy.md).

## Errors and limits

- CMP-02: amounts and goals: the same messages and limits as Dream bigger (`whatif-spend-error`, `whatif-goal-error`).
- CMP-02: a bad mix: “Type a percentage from 0 to 100.” (`whatif-mix-error`).
- CMP-02: a bad legacy amount says under the box: “Type an amount. $0 is fine.” (`whatif-legacy-error`). (The mockup drops it silently.)

## Empty

- CMP-02: with no goals, only `whatif-add-goal` shows. Spending always has at least one phase (SET-06).

## While calculating

- CMP-01: after Run simulations, the last results stay, with “Working…”, and `run-simulations` is off. Failures show as on [every screen](every-screen.md).

## Phone

- CMP-01: chart first, then the numbers with Run simulations, which stay in view; the chart may scroll away.
- CMP-02: one phase column at a time, chosen with `whatif-spend-phase-{n}`.
