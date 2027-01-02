# Charts on Overview

Based on PRD version 1.25. `{ }` in a test id is a placeholder. The What if? chart is in [what-if.md](what-if.md).

## Match

- ENJ-05: the two charts on `#overview` (`wireframes/app/mainchart.js`, `chart.js`).

## Main chart

- ENJ-05: `main-chart-panel`, `main-chart`, `main-svg`. No chart title, axis titles, goal icons, labels over bars or extra.
- ENJ-05: right axis: yearly bars of income by source, and the planned spending line (`line-planned`). Left axis: savings (`line-savings`). Always yearly.
- ENJ-05: `main-legend`, `legend-{key}` for each source, `legend-planned`, `legend-savings` (“Savings (left axis)”). Each hides or shows its series, and both axes refit.
- ENJ-05: only sources the plan has are listed. Keys: `socialSecurity`, `pensionOrAnnuity`, `partTime`, `rent`, `oneTime`, `homeSale` (the names in `contract/projection-api.yaml`), the account types (`cash`, `taxable`, `preTax`, `roth`, `hsa`) and `short`.
- ENJ-05: “Pension or annuity”, “Part-time work”, “Rent”, “One-time money” and “Home sale” each have a color no other series uses. (Not in the mockup.)
- ENJ-05: point at or tap a year, or use left, right, Home and End; Escape closes. `main-numbers`: `number-year`, `number-{key}`, `number-planned`, `number-savings`, `number-cause` (each goal with its price, and care).
- ENJ-05: working years show savings, goals, one-time money and home sale cash only, with no spending line.
- RDY-07: the year savings run out is marked (`mark-short`). Spending not covered is hatched from that year on.
- ENJ-05: phases are marked by name, or by number with `main-phase-key` where a name doesn’t fit.
- ENJ-05: `main-note` says the ages are under each year.
- ENJ-05: a screen reader gets a description with the years, the market and whether savings run out.

## Major events

- ENJ-05: lettered under the chart (`marker-{year}`) and listed (`main-events`, `event-{year}`). Same year, same letter.
- ENJ-05: “Both retired”; Social Security starts; pension, annuity, rent or part-time work starts or ends; Medicare starts; last mortgage payment; home sold; long-term care starts.
- CAL-04: each person’s Social Security starts at their claiming age or in the retirement year, whichever is later.
- ENJ-05: goals, one-time income, new phases and savings running out aren’t events.

## Savings by account type

- ENJ-05: `chart-tax-panel`, `chart-tax`, `chart-legend`: Cash, Taxable, Pre-tax, Roth, HSA, only those held. No hiding.
- ENJ-05: point or use left and right for a year’s figures (`chart-tax-tooltip`). `chart-tax-phase-key` where phase names don’t fit.
- RDY-07: marked “Savings run out {year}”.

## Switches

- CAL-27: both charts follow the market switch (ENJ-07) and the dollars switch (ENJ-08).

## Empty, errors and limits

- ENJ-05: a series that is all $0 isn’t in the legend. No entry errors.

## While calculating

- ENJ-05: the charts keep the last results, with “Working…”, as on [every screen](every-screen.md).

## Phone

- ENJ-05: the legend starts closed behind `legend-button`, “What the colors mean”, with “({n} hidden)” when some are.
- ENJ-05: a year’s numbers show under the chart, which first says “Tap a year to see its numbers.”
