# Year by year

Based on PRD version 1.25. `{ }` in a test id is a placeholder.

## Match

- ENJ-04: `#years` (`wireframes/app/explore.js`).

## Controls

- ENJ-07: market switch, with `steady-return`: “For your plan, like earning 4.0% every year, before inflation.”
- ENJ-08: dollars switch. Always yearly.
- RDY-05: `first-look-label`, as on Overview. (Not in the mockup.)
- ENJ-04: `export-csv` downloads every row of the market and dollars on screen, with start of year, net cash flow and growth added (CAL-38), headed with the screen’s words. (The mockup doesn’t build it.)
- ENJ-04: the file has whole dollars and every column needed to check a row, shortfall included even when it is all $0. Every row still adds up (CAL-38).
- ENJ-04: the file name has the household’s name and the market.

## Table

- ENJ-04: `table-wrap`, `yearly-table`, one `row-{year}` per plan year from the start year. Cells are `cell-{year}-{key}`.
- ENJ-04: groups in order (`group-in`, `group-out`, `group-withdrawal`, `group-save`, `group-details`, `group-types`). Columns are `column-{key}`.
- ENJ-04: money in: `social-security`, then `pensionOrAnnuity`, `partTime`, `rent`, `oneTime`, `homeSale` (the names in `contract/projection-api.yaml`). Only those the plan ever has; `money-in` total only with more than one.
- ENJ-04: money out: `baseline` (“Essentials*”), `lifestyle`, `health`, `large` (Goals), `money-out`.
- ENJ-04: essentials include mortgage and care; goals and health are only in their own columns. `baseline-footnote`: “Essentials include mortgage and care.”
- CAL-38: `withdrawals` is a positive number, blank when money in is at least money out. Withdrawals are never money in.
- CAL-28: `rate`, one decimal, no help, color or warning. Blank in working years.
- CAL-38: `shortfall` shows on screen only if savings run out.
- ENJ-04: ending balance `total`. By account type: `from-{type}` (withdrawals), `{type}` (balances), only types held, in the chart’s order (`cash`, `taxable`, `preTax`, `roth`, `hsa`).
- ENJ-04: a $0 cell is blank.
- SEC-07: amounts on screen are to the nearest $1,000.
- ENJ-04: a `band-{year}` row starts the working years and each phase. Working rows are marked “Working” and show only goals, one-time money, home sale cash and savings.
- RDY-07: the first year short has `runs-short-flag`, “Savings run out”. It and later short years are shaded.
- CAL-27: rows are the steady-return market, not one simulated future.

## Empty, errors and limits

- ENJ-04: never empty, and nothing is typed. A failed calculation or export shows as on [every screen](every-screen.md).

## While calculating

- ENJ-04: the last rows stay, with “Working…”, as on [every screen](every-screen.md).

## Phone

- ENJ-04: the table scrolls sideways and down inside its box; year, ages and headings stay in place.
