# What can we enjoy?

Based on PRD version 1.24. `Open: Q-n` means the point isn't settled: see [open-questions.md](../../product/open-questions.md). `{ }` in a test id is a placeholder.

## Match

- ENJ-01: `#enjoy` (`wireframes/app/results.js`), with Dream bigger (`trying.js`).
- NAV-01: opens only when Ready. It stays open if a change made on it takes the plan below Ready.

## Good news and bars

- ENJ-01: `good-news`: `good-news-amount` is the first phase’s extra, naming the phase, adding “years” unless the name ends with it. `good-news-effect`: “Using all of it takes your success rate from {a}% to about {b}%.”
- ENJ-01: a first phase that has already ended: Open: Q-127
- ENJ-01: no extra left: only `no-room`, “Your plan uses all the room you have.” The patterns, legend and extra amounts go.
- ENJ-02: `pattern-funAndComfort` (default), `pattern-funFirst`, `pattern-even`. Choosing one saves it for the household and solves again.
- ENJ-01: `levels-chart`, one `phase-{n}` per phase, 1 to 6: `phase-{n}-name`, `-extra`, `-your-plan`, `-could-plan`, with years and both ages. All bars share one scale.
- ENJ-08: switches `period-*` and `dollars-*`. In future dollars each phase adds “in {first year} dollars”. Extra is rounded once and added to the rounded plan amount.
- ENJ-01: `left-out`: “Health costs, goals and care are already covered in your plan.”
- RDY-05: `first-look-label`, as on Overview.

## Dream bigger

- ENJ-11: `dream-bigger` opens and closes `dream-panel` below, and scrolls to it.
- ENJ-11: it starts from the current plan. Nothing is marked as extra or limited.
- ENJ-11: `dream-line`: `dream-result` (result and success rate), `dream-room` (“Room left: up to {amount} more a year in {first phase}”).
- ENJ-08: whether Room left follows the switches: Open: Q-125
- ENJ-11: Room left when the tried plan isn’t Ready: Open: Q-126
- ENJ-11: only while still working: `dream-retire-earlier`, `dream-retire-later`, `dream-retire-year`, from the start year to the retirement year. The first phase starts earlier and gets longer (SET-19).
- ENJ-11: an earlier year shows `dream-social-security` at once: “Please update the Social Security estimates if you stop working in {year}.”
- CMP-02: `dream-spending-table` (`dream-baseline-{n}`, `dream-lifestyle-{n}`, `dream-total-{n}`, `dream-spend-head-{n}`), `unit-*`. A changed value is highlighted, with “Original {value}” (`…-original`). A later phase still estimated follows the first.
- CMP-02: `dream-goals`: `dream-goal-{n}-amount` with `-every` (repeating) or `-year` (once). Goals left out aren’t listed.
- CMP-02: `dream-add-goal` opens the goal panel without “Count this in the plan”. Added goals (`dream-added-goal-{n}`, marked “new”) have `-remove`.
- ENJ-11: `dream-run-simulations` works out results. Until pressed, the last ones stay, with “Press Run simulations to update the results.” (`dream-waiting`). The button stays in view while scrolling; on small screens: Open: Q-131

## Keep, copy or discard

- CMP-05: `dream-keep` saves the changes: “Kept. These changes are now in Our plan.” With none: “Nothing has changed.”
- CMP-05: `dream-save-copy` saves a separate copy, “{name}, copy”: “Saved as “{name}, copy.””
- CMP-05: `dream-discard` drops them: “Discarded. Your plan is unchanged.”
- CMP-05: leaving the screen with changes, and what stays after a copy: Open: Q-128
- ENJ-11: keeping an earlier year makes it the retirement year and the new limit, and `check-social-security` shows with a link to Our plan until both estimates are saved. Retiring later again is done in Our plan.

## Errors and limits

- SET-04: amounts (`dream-spend-error`): “Type a whole number of dollars. $0 is fine.” The old value returns.
- SET-20: goals (`dream-goal-error`): “Type a whole number.”, “Goals start at $20,000. Add anything smaller to your yearly totals.”, “Repeat every 1 to 50 years.”, “Choose a year from {start year}.” (up to 99 years later).

## While calculating

- ENJ-02: solving the extra can take several seconds and must show progress, here and after Run simulations. What it looks like: Open: Q-105

## Phone

- ENJ-01: phases are listed one under another.
- CMP-02: one phase column at a time, chosen with `dream-spend-phase-{n}`; a dot marks a phase with changes.
