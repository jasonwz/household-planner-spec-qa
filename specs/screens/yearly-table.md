# Year by year

Based on PRD version 1.24. `Open: Q-n` means the point isn't settled: see [open-questions.md](../../product/open-questions.md). `{ }` in a test id is a placeholder.

## Match

- ENJ-04: `#years` (`wireframes/app/explore.js`).

## Controls

- ENJ-07: market switch and `steady-return`.
- ENJ-08: dollars switch. Always yearly.
- ENJ-04: `export-csv` downloads every row, with start of year, net cash flow and growth added (CAL-38), headed with the screen’s words. Other details: Open: Q-132

## Table

- ENJ-04: `table-wrap`, `yearly-table`, one `row-{year}` per plan year from the start year. Cells are `cell-{year}-{key}`.
- ENJ-04: groups in order (`group-in`, `group-out`, `group-withdrawal`, `group-save`, `group-details`, `group-types`). Columns are `column-{key}`.
- ENJ-04: money in: `social-security`, then pension or annuity, part-time work, rent, one-time money, home sale. Only those the plan ever has; `money-in` total only with more than one. Keys for the others: Open: Q-123
- ENJ-04: money out: `baseline` (“Essentials*”), `lifestyle`, `health`, `large` (Goals), `money-out`.
- ENJ-04: essentials include mortgage and care; goals and health are only in their own columns. `baseline-footnote`: “Essentials include mortgage and care.”
- CAL-38: `withdrawals` is a positive number, blank when money in is at least money out. Withdrawals are never money in.
- CAL-28: `rate`, one decimal, no help, color or warning. Blank in working years.
- CAL-38: `shortfall` shows only if savings run out.
- ENJ-04: ending balance `total`. By account type: `from-{type}` (withdrawals), `{type}` (balances), only types held, in the chart’s order (`cash`, `taxable`, `preTax`, `roth`, `hsa`).
- ENJ-04: a $0 cell is blank.
- ENJ-04: a `band-{year}` row starts the working years and each phase. Working rows are marked “Working” and show only goals, one-time money, home sale cash and savings.
- RDY-07: the first year short has `runs-short-flag`, “Savings run out”. It and later short years are shaded.
- CAL-27: rows are the steady-return market, not one simulated future.

## Empty, errors and limits

- ENJ-04: never empty, and nothing is typed. A failed calculation or export: Open: Q-105

## While calculating

- ENJ-04: progress while rows are worked out: Open: Q-105

## Phone

- ENJ-04: the table scrolls sideways and down inside its box; year, ages and headings stay in place.
