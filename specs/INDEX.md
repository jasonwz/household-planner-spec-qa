# Spec index

Which spec file covers each PRD ID, by slice. Based on PRD version 1.25. Paths start from `specs/`.

- **Main spec** states the full requirement. **Also in** lists files that cover part of it.
- [data-model.md](data-model.md), [rules/slice-1.md](rules/slice-1.md) and the slice 1 screen files in [screens/](screens/) are approved.
- Questions that affect these specs are in [open-questions.md](../product/open-questions.md).

## Slice 1

72 IDs. CMP-02, CMP-03, CAL-27, CAL-28 and RDY-07 span slices 1 to 3, and CAL-34 and SET-11 each have a part that waits for slice 3; only their slice 1 parts belong here.

| PRD ID | Topic | Main spec | Also in |
|---|---|---|---|
| NAV-01 | Main menu and the app’s name; “What can we enjoy?” is gray until Ready | screens/every-screen.md |  |
| NAV-02 | Section menu in Our plan | screens/setup.md |  |
| NAV-03 | Lists first | screens/setup.md |  |
| NAV-04 | Result bar, showing the saved plan | screens/every-screen.md |  |
| SET-01 | Couple and who the app accepts | screens/setup.md | data-model.md |
| SET-19 | Retirement year and working years | screens/setup.md | data-model.md, rules/slice-1.md, screens/what-can-we-enjoy.md |
| SET-02 | Accounts | screens/setup.md | data-model.md |
| SET-03 | Investment mix for each savings item | screens/setup.md | data-model.md, rules/slice-1.md |
| SET-04 | Baseline and lifestyle for each phase | screens/setup.md | data-model.md, rules/slice-1.md |
| SET-05 | "Did you include?" reminder | screens/setup.md |  |
| SET-20 | Goals | screens/setup.md | data-model.md, rules/slice-1.md |
| SET-06 | Phases: names and dates | screens/setup.md | data-model.md, rules/slice-1.md |
| SET-07 | Social Security entry | screens/setup.md | data-model.md, rules/slice-1.md |
| SET-08 | Pension or annuity | screens/setup.md | data-model.md, rules/slice-1.md |
| SET-09 | Other income in retirement | screens/setup.md | data-model.md, rules/slice-1.md |
| SET-11 | Homes, loan balance and planned sales | screens/setup.md | data-model.md, rules/slice-1.md |
| SET-12 | Health costs and where the estimate comes from | screens/setup.md | data-model.md, rules/slice-1.md |
| SET-13 | Long-term care for each partner, in the last years of the plan | screens/setup.md | data-model.md, rules/slice-1.md |
| SET-14 | Legacy | screens/setup.md | data-model.md, rules/slice-1.md |
| SET-15 | Entry checks | screens/setup.md | data-model.md |
| SET-16 | Sample households | screens/households.md |  |
| SET-18 | Quick start | screens/setup.md | data-model.md |
| RDY-01 | The readiness test, and essentials alone | rules/slice-1.md | data-model.md, screens/overview.md |
| RDY-02 | How long the plan runs | rules/slice-1.md | data-model.md, screens/overview.md, screens/setup.md |
| RDY-05 | The result box; facts, not advice | screens/overview.md | screens/every-screen.md, screens/what-if.md |
| RDY-07 | When savings run out (slice 1 part) | rules/slice-1.md | screens/every-screen.md, screens/what-if.md, screens/yearly-table.md, screens/charts.md |
| ENJ-01 | Good news first, and one bar for each phase with its years and ages | screens/what-can-we-enjoy.md | rules/slice-1.md |
| ENJ-02 | The three patterns | screens/what-can-we-enjoy.md | data-model.md, rules/slice-1.md |
| ENJ-04 | Yearly table | screens/yearly-table.md | data-model.md |
| ENJ-05 | Main chart, savings by account type and major events | screens/charts.md | screens/overview.md, data-model.md |
| ENJ-07 | Market switch | screens/every-screen.md | screens/charts.md, screens/yearly-table.md, screens/what-if.md, data-model.md, rules/slice-1.md |
| ENJ-08 | Monthly or yearly, today’s or future dollars; What if? in today’s dollars | screens/every-screen.md | data-model.md |
| ENJ-11 | Dream bigger, “Run simulations” and keeping an earlier year | screens/what-can-we-enjoy.md | screens/what-if.md, screens/setup.md, data-model.md, rules/slice-1.md |
| CMP-01 | Original and adjusted side by side, run on request | screens/what-if.md |  |
| CMP-02 | What can be adjusted (slice 1 inputs) | screens/what-if.md | screens/what-can-we-enjoy.md |
| CMP-03 | What is compared (slice 1 results) | screens/what-if.md |  |
| CMP-04 | Same simulated markets on both sides | screens/what-if.md | rules/slice-1.md |
| CMP-05 | Keep, save a copy or discard | screens/what-if.md | screens/what-can-we-enjoy.md |
| CAL-34 | Timeline | rules/slice-1.md | data-model.md |
| CAL-35 | Working years | rules/slice-1.md | data-model.md, screens/setup.md, screens/overview.md |
| CAL-01 | Order of steps in each retirement year | rules/slice-1.md |  |
| CAL-02 | Inflation | rules/slice-1.md | data-model.md |
| CAL-03 | Spending by phase | rules/slice-1.md | data-model.md |
| CAL-04 | Social Security claiming age | rules/slice-1.md | screens/charts.md |
| CAL-05 | Spousal benefit | rules/slice-1.md |  |
| CAL-06 | Extra money | rules/slice-1.md | data-model.md |
| CAL-07 | Withdrawal order | rules/slice-1.md | data-model.md |
| CAL-16 | Health costs before 65 | rules/slice-1.md |  |
| CAL-18 | Health costs from 65 | rules/slice-1.md |  |
| CAL-20 | Simulation | rules/slice-1.md |  |
| CAL-36 | Overall mix | rules/slice-1.md | data-model.md |
| CAL-21 | Odds | rules/slice-1.md |  |
| CAL-22 | Horizon | rules/slice-1.md |  |
| CAL-23 | Freedom income | rules/slice-1.md | data-model.md |
| CAL-27 | Average, poor and strong markets as steady returns (slice 1 part) | rules/slice-1.md | data-model.md, screens/yearly-table.md, screens/charts.md |
| CAL-28 | Withdrawal rate (slice 1 part) | rules/slice-1.md | data-model.md, screens/yearly-table.md |
| CAL-33 | Cash accounts | rules/slice-1.md |  |
| CAL-37 | Cash from a home sale | rules/slice-1.md | data-model.md, screens/setup.md |
| CAL-38 | Every yearly row adds up | rules/slice-1.md | data-model.md, screens/yearly-table.md |
| CAL-39 | Long-term care years and cost | rules/slice-1.md | data-model.md |
| ADM-01 | App-wide assumptions | screens/assumptions.md | data-model.md |
| ADM-02 | Official figures and survey tables | screens/assumptions.md | data-model.md |
| ADM-03 | Figures’ year and a link to the assumptions, on Overview | screens/overview.md | screens/assumptions.md |
| ADM-04 | Admin passcode and restoring samples | screens/assumptions.md | data-model.md, screens/households.md |
| SEC-01 | Sign-in | screens/every-screen.md |  |
| SEC-02 | Numbers and names never asked for | screens/every-screen.md | data-model.md |
| SEC-03 | Multiple households | screens/households.md | data-model.md |
| SEC-04 | Educational notice | screens/every-screen.md |  |
| SEC-05 | Fictional households only | screens/every-screen.md | data-model.md |
| SEC-06 | Passcodes | screens/every-screen.md |  |
| SEC-07 | Precision | rules/slice-1.md | data-model.md, screens/every-screen.md |
| SEC-08 | Deleting a household | screens/households.md | data-model.md |

## Slice 2, slice 3 and the income floor add-on

Main specs are not mapped yet. These are only the IDs that the data model already cites.

| PRD ID | Topic | Slice | Main spec | Also in |
|---|---|---|---|---|
| SET-17 | Set aside an account | 2 | Not mapped yet | data-model.md |
| RDY-03 | Survivor check | 3 | Not mapped yet | data-model.md |
| RDY-04 | Bridge check | 2 | Not mapped yet | data-model.md |
| ENJ-09 | Spending buffer | 3 | Not mapped yet | data-model.md |
| FLR-01 | Turn on the income floor | Add-on | Not mapped yet | data-model.md |
| FLR-03 | Partial floor | Add-on | Not mapped yet | data-model.md |
| GRD-01 | Steady level and guardrail limits | 3 | Not mapped yet | data-model.md |
| GRD-08 | Works any time later | 3 | Not mapped yet | data-model.md |
| CAL-09 | Taxable account gains | 2 | Not mapped yet | data-model.md |
| CAL-10 | Federal tax | 2 | Not mapped yet | data-model.md |
| CAL-12 | State tax | 2 | Not mapped yet | data-model.md |
| CAL-13 | Required minimum distributions | 2 | Not mapped yet | data-model.md |
| CAL-14 | Early withdrawal penalty | 2 | Not mapped yet | data-model.md |
| CAL-15 | Roth conversion | 2 | Not mapped yet | data-model.md |
| CAL-30 | Survivor rules | 3 | Not mapped yet | data-model.md |
