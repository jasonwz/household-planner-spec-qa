# Reference data

Official figures by year, and the shared random-number file. Every official figure needs a year and a link to an official source.

## One folder for each plan year

A plan uses the folder for its start year (ADM-02). Each folder, such as `2027/`, has one file for each table. Older folders are kept.

| File | Table | Rows |
|---|---|---|
| `benchmark-premium.json` | National average benchmark premium, a month | Age 40 |
| `age-curve.json` | Premium ratio by age, where age 21 is 1. Yearly premium at an age = monthly premium × 12 × ratio at that age ÷ ratio at 40 | Ages 0 to 14, each age from 15 to 63, and 64 and older (`ageTo` is `null`) |
| `medicare-part-b.json` | Medicare Part B standard premium, a month | One |
| `life-table.json` | Chance of dying within the year, for men and women | Ages 0 to 119 |
| `long-term-care.json` | Median yearly cost of each type of care | United States, 50 states and DC |

## In each file

| Field | Meaning |
|---|---|
| `tableYear` | The table's own year, which can be earlier than the plan year |
| `publisher`, `url` | Who published it, and the link |
| `dateRead` | The day the numbers were copied from the source |
| `rows` | The numbers, as the source prints them. Dollar amounts are not rounded further. The app rounds care costs to $1,000 when it uses them (PRD section 8) |
| `notInSource` | Figures the source doesn't give, such as `AK.nursingHomePrivate`. Their value is `null`. Only state care costs can be listed |

Copy every number from the source. Never use one from memory or fill a gap with an estimate. `npm run check` fails if a table is missing its year, source or a row.
