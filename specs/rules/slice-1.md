# Calculation rules, slice 1

**Status:** Approved. Based on PRD version 1.24. No questions are open.

This says exactly how slice 1 calculates, so that the app and every test calculator give the same answer. The aim is an answer that is right in direction, not exact to the dollar.

- Each rule has the PRD ID it comes from. Other PRD IDs that it covers are in brackets.
- Field names are those in [data-model.md](../data-model.md). The request and response are in [projection-api.yaml](../../contract/projection-api.yaml).
- **All amounts here are before income tax and before any health subsidy.** Those arrive in slice 2.
- Every example number was worked out by code. Examples are not test targets.

## Basics used by every rule

**Symbols**

| Symbol | Meaning |
|---|---|
| *n* | Years since the start year. The start year is *n* = 0 |
| *N* | The plan's last year − the start year. The plan has *N* + 1 years |
| *i*, *h*, *c* | General inflation, health inflation and the cash return |
| *w* | Stock share of the overall mix (CAL-36) |

**Units**

- Time is in whole years. There are no months, and no part years.
- Amounts are US dollars a year. The two monthly inputs, `benefitAt67` and `mortgagePayment`, are multiplied by 12.
- Inputs are in today's dollars, which means dollars of the start year. The exceptions are the mortgage payment, and a pension or annuity, which is in dollars of its first year.
- The calculation runs in each year's own dollars. Results are turned into today's dollars only at the end (CAL-38).
- Percentages are saved as points: 3.5 means 3.5%, used as 0.035.

**Rounding (SEC-07)**

- Balances are rounded to the nearest $1,000 when saved. $500 rounds up.
- Only four things are rounded inside the calculation: the overall mix, to a whole percent (CAL-36); survey care costs, to $1,000 (CAL-39); steady returns, to 0.01 points (CAL-27); and the extra, to $1,000 (CAL-23). Everything else keeps full precision.
- An unpaid amount under 1 cent counts as $0. The same 1 cent is allowed when the legacy is checked.
- The success rate is compared with the limits before it is rounded. On screen it is rounded **down** to a whole percent, so 84.9% shows as 84% and never as a Ready-looking 85%.

*Example: a balance typed as $123,456 is saved as $123,000.*

**Limits**

- No balance goes below $0.
- A plan has at least 6 years (*N* = 5) and at most 100 (*N* = 99), because the random-number file has 100 columns.
- Items left out of the plan (`includeInPlan` or `on` is false) are ignored everywhere.
- Anything dated before the start year or after the plan's last year is ignored.

## Order of steps

**Once for each plan**

1. Find the plan's last year (CAL-22), then the phases' years (SET-06) and the care years (CAL-39).
2. Work out the overall mix from the starting balances (CAL-36).
3. Work out income and spending for every year. They are the same in every market.
4. Run the 1,000 markets (CAL-20), and count those that work (CAL-21).
5. Find the poor and strong markets, and build the three yearly tables (CAL-27, CAL-38).
6. If the plan is Ready, solve the freedom income (CAL-23).

**Within each year**

Everything in steps 1 to 4 happens at the start of the year. Growth covers the whole year.

| Step | Working year (CAL-35) | Retirement year (CAL-01) |
|---|---|---|
| 1. Money in | One-time income and home sale cash | The same, plus Social Security, pension or annuity, part-time work and rent |
| 2. Money out | Goals | Essentials and lifestyle spending, mortgage, health, care and goals |
| 3. If more comes in than goes out | The rest goes into the taxable account | The same (CAL-06) |
| 4. If less comes in than goes out | Withdraw: cash → taxable → Roth → pre-tax | Withdraw in the CAL-07 order |
| 5. Growth | On what is left, including money added in step 3 | The same |

Required withdrawals, Roth conversions and tax have a place in the CAL-01 order. They do nothing until slice 2.

## When money runs out

1. If the accounts that can be used don't cover a withdrawal, they pay what they can. The unpaid part is that year's **not covered** amount. On screen it is "Shortfall."
2. **Savings run out in the first year with a not covered amount.** That market has failed, whatever happens later.
3. The plan keeps running to its last year. Social Security and other income still pay what they can.
4. An unpaid amount is not carried into the next year. Nothing is borrowed.
5. If income is later higher than spending, or a home is sold, the extra goes into the taxable account as usual. The market still counts as failed.
6. An HSA whose owner is under 65 is not used, even then (CAL-07). Savings can therefore run out while an HSA still has money in it.
7. The app doesn't say which spending goes unpaid.

*Example: a couple aged 62 and 60 has $40,000 in a taxable account and a $25,000 HSA. They need $60,000 more than their income. The shortfall is $20,000, and savings have run out. The HSA stays and grows at the average-market return to $26,653. Next year their income is $12,000 more than they spend, so the taxable account ends that year at $12,794. The market still fails.*

## Timeline, income and spending

### CAL-34 Timeline

- Year *n* is `startYear` + *n*. Age = year − birth year, all year.
- A first or last year is included in full. There are three exceptions: pay stops in the retirement year, and a home's mortgage and the rent linked to it stop in its sale year.
- In slice 1, the start year doesn't move after it is saved.

*Example: in a plan from 2027 to 2068, N is 41 and there are 42 yearly rows. Alex, born 1970, is 57 in the first and 98 in the last.*

### CAL-22 Horizon (RDY-02)

1. The chance that a person is alive after *n* years = (1 − chance of dying at their age now) × (1 − chance at the next age) × … for *n* ages, from `life-table.json`. Age now is their age in the start year. Nobody lives past 119. For the "average" life table, work out the chance for a man and for a woman of that age, then average the two.
2. The chance that either is alive = 1 − (1 − A's chance) × (1 − B's chance).
3. The default *N* is the last *n* for which that is at least `horizonChance`. It is never below `minimumHorizonYears` or above 99.
4. If the couple chose a last year, *N* = that year − the start year, with the same limits.
5. If their year is earlier than the default, the share of couples who would need the money longer is the chance that either is alive in the year **after** it. Show it as "about X in 10."

*Example: for Alex and Sam, the chance is 11.9% after 41 years and 8.8% after 42, so the plan runs to 2068. If they choose 2062, at 92 and 90, the chance after 36 years is 35.8%: about 4 in 10.*

*Example, "average" life table: for a couple aged 57 and 56, the chance after 41 years is 9.99%, just under 10%. Their plan runs to 2067.*

### CAL-35 Working years (SET-19)

1. Working years run from the start year to the year before `retirementYear`. There are none if the retirement year is the start year or earlier.
2. Follow the working-year column in "Order of steps." All the cash can be used. The buffer in CAL-07 doesn't apply.
3. Left out: yearly spending, mortgage, health, care, Social Security, pension, annuity, part-time work, rent and new savings.
4. HSA money isn't used. If the other accounts can't pay for a goal, the rest is not covered, and the market fails.
5. Show the pre-tax warning if a goal uses pre-tax money in the poor market.
6. When the couple changes `retirementYear`, the app first moves the years of part-time work by the same number. No other saved date moves.

*Example: $3,000,000 in Moderate, retiring in 2030, with a $60,000 wedding in 2027. At the long-term return, the retirement year starts with $3,562,672, or $3,563,000 rounded.*

*Example: a $60,000 goal, $20,000 of one-time income, and $30,000 in cash. The income pays $20,000, cash pays $30,000 and the taxable account pays $10,000.*

*Example: part-time work in 2027–2029 moves to 2030–2032 when the retirement year moves from 2027 to 2030.*

### CAL-01 Order for each retirement year

Follow the retirement-year column in "Order of steps." Withdrawal needed = money out − money in, never below $0.

*Example: Alex and Sam in 2030, in the average market. Money out is $222,443: essentials spending $65,564, mortgage $18,000, lifestyle $43,709, health $45,997, car $49,173. They have no income yet, so they withdraw $222,443 from $3,089,769. What is left grows by $189,612, and the year ends at $3,056,938.*

### CAL-02 Inflation (SET-08)

| Item | Amount in year *n* |
|---|---|
| Spending, goals, part-time work, rent, one-time income, Social Security, home value | Today's amount × (1 + *i*)ⁿ |
| Health and care costs | Start-year amount × (1 + *h*)ⁿ |
| Pension or annuity with a COLA | Amount × (1 + *i*)^(year − its `firstYear`), even if it started before the plan |
| Pension or annuity without one | The same amount every year |
| Mortgage payment | The same amount every year |

- **Price years.** First raise a preset or survey cost to the start year: × (1 + *h*)^(start year − its price year). The price year is `tableYear` for the premium, Medicare Part B and care, and `healthCostPriceYear` for the two health presets. The age curve is a ratio, so it is never raised.
- If there is no reference-data folder for the start year, use the latest one. The same step brings its costs up to date.
- A pension or annuity pays from its `firstYear` or the retirement year, whichever is later, to its `lastYear`.

*Example: after 10 years, $1,000 becomes $1,344 with general inflation and $1,629 with health inflation. A pension of $18,000 that starts in 2035 pays $20,867 in 2040 with a COLA, and $18,000 without.*

### CAL-03 Spending by phase (SET-04, SET-06)

1. The first phase starts in the retirement year. Each later phase starts the year after the one before it ends. The last runs to the plan's last year.
2. A phase that falls completely before the retirement year or after the plan's last year is ignored.
3. Essentials and lifestyle in year *n* = the phase's two amounts × (1 + *i*)ⁿ. Inflation counts from the start year, not from the start of the phase.
4. Nothing falls with age unless the couple enters it.

*Example: in 2045 Alex and Sam are in their second phase, with $60,000 and $32,000. They spend $102,146 + $54,478 = $156,624.*

### SET-20 Goals

- A goal falls in `firstYear`, then every `everyNYears`, up to and including `lastYear`. Each one costs `amount` × (1 + *i*)ⁿ.
- Dates before the start year are skipped. The other dates don't move because of that.
- The label matters only for the essentials odds (CAL-21).

*Example: a car every 8 years from 2030 to 2054 falls in 2030, 2038, 2046, 2054.*

### SET-09 Other income

- Part-time work and rent count from their `firstYear` or the retirement year, whichever is later, to their `lastYear`.
- Rent linked to a home stops when the home is sold. There is no rent in the sale year, because the sale happens at the start of the year.
- One-time income counts once, in its year, even in a working year.
- In slice 1, taxed and tax-free income are treated the same.

*Example: rent is $24,000 in today's dollars, and the home is sold in 2037. The last rent is $31,315, in 2036.*

### CAL-04 Social Security claiming age (SET-07)

1. Benefits start in the year the person reaches `claimingAge`, or in the retirement year, whichever is later. They are paid for that whole year and every year after.
2. The age in that first year sets the percentage. Above 70, use 70.
3. Months = (67 − age) × 12. Early: minus 5/9 of 1% for each of the first 36 months, and 5/12 of 1% for each month beyond. Late: plus 2/3 of 1% for each month.
4. Amount in year *n* = `benefitAt67` × 12 × the percentage × (1 + *i*)ⁿ.

*Example: $3,000 a month at 67 becomes $2,100 at 62 (70.0%) and $3,720 at 70 (124.0%). If the person chose 62 but retires at 64, it is $2,400 (80.0%). Sam's $1,800 a month pays $30,796 in 2039, the year they turn 67.*

### CAL-05 Spousal benefit (SET-07)

1. Top-up before any reduction = 50% of the other person's `benefitAt67` − the larger of the person's own `benefitAt67` and their own benefit after any late increase. Never below $0.
2. It starts in the first year both are receiving benefits.
3. The person's age that year sets the reduction: 25/36 of 1% for each of the first 36 months before 67, then 5/12 of 1%. There is no increase after 67.
4. It is added to their own benefit, and rises with general inflation in the same way.

*The other person's benefit at 67 is $3,000 in every example, a month:*

| Own benefit at 67 | Claims at | Own benefit paid | Top-up | Note |
|---|---|---|---|---|
| $0 | 62 | $0 | $975 | |
| $1,000 | 62 | $700 | $325 | $1,025 together |
| $1,000 | 70 | $1,240 | $260 | The late increase lowers the top-up |
| $1,000 | 62 | $700 | $417, from age 65 | The other person claims 3 years later, so the reduction is 16.7% |

### CAL-06 Extra money

Money in above money out goes into the taxable account at the start of the year, then grows with it. If there is no taxable account, start one at $0.

*Example: $140,000 comes in, $120,000 goes out, and the taxable account holds $100,000. It becomes $120,000, and $127,935 after a year at the long-term Moderate return.*

### CAL-37 Cash from a home sale (SET-11)

1. Price = `value` × (1 + *i*)ⁿ, where *n* is the sale year − the start year.
2. Cash = price × (1 − selling costs) − the loan, never below $0.
3. The loan is `loanBalanceToday` if `mortgageLastYear` is the sale year or later. Otherwise it is $0.
4. The cash arrives at the start of the sale year, before anything is paid, in working years too.
5. Mortgage payments are paid in retirement years up to `mortgageLastYear`, or the year before the sale if that is earlier.
6. An unsold home is never counted, except toward the legacy if the couple chose that (SET-14).

*Example: $600,000 today with a $100,000 loan, sold in 10 years with the mortgage still running. The price is $806,350 and the cash is $657,969, or $489,591 in today's dollars. If the last payment was the year before, the cash is $757,969. A $100,000 home with a $200,000 loan brings $0.*

## Withdrawals

### CAL-07 Withdrawal order

In a retirement year, take the withdrawal needed (CAL-01) in this order:

1. **Care from an HSA.** If care is due, use HSAs whose owner is 65 or older. Take no more than that year's care cost, and no more than the withdrawal needed. An HSA can pay for either partner's care.
2. **Spare cash.**
3. **Taxable.**
4. **Pre-tax.**
5. **Roth.**
6. **Remaining cash.**
7. **HSAs whose owner is 65 or older,** for anything still unpaid.

**Spare cash** = cash − cash needed, never below $0.
**Cash needed** = `bufferYears` × planned withdrawals − bonds, never below $0.
**Planned withdrawals** = essentials, lifestyle, mortgage, health and care − Social Security, pension, annuity, part-time work and rent, never below $0. Goals, one-time income and home sale cash are left out.
**Bonds** = (1 − *w*) × all accounts except cash, HSAs included, at the start of the year before any money moves.

Accounts of the same tax type are treated as one pot. HSAs are one pot for each owner, used in the order the people are listed.

*Example: $150,000 in cash, $50,000 taxable and $450,000 pre-tax, at 60% stocks, so bonds are $200,000. They need $100,000, including a $20,000 goal, so planned withdrawals are $80,000. Cash needed is 4 × $80,000 − $200,000 = $120,000. They take $30,000 of spare cash, $50,000 taxable and $20,000 pre-tax.*

*Example: a couple over 65 has a $70,000 HSA and $500,000 taxable. They need $140,000 after income, and care costs $90,000. The HSA pays $70,000 and the taxable account pays $70,000.*

### CAL-28 Withdrawal rate

Withdrawal rate = the year's withdrawal ÷ the balance at the start of the year, before any money arrives. It includes withdrawals for goals. It is blank in a working year, and when the starting balance is $0.

*Example: $222,443 ÷ $3,089,769 = 7.2%.*

## Health and care costs

### CAL-16 Health costs before 65 (SET-12)

For each person, in each retirement year when they are under 65:

1. Premium = `monthlyPremium` × 12 × the curve's ratio at their age that year ÷ its ratio at 40.
2. Add `outOfPocketBefore65`.
3. Raise both by health inflation (CAL-02). The premium therefore rises with age as well as with prices.

*Example: for ages 57 and 55 in 2027, the premiums are $16,086 and $14,720. With $5,000 out of pocket, the total is $35,807 (the PRD shows $35,806 because it adds rounded parts). A year later, at 58, the first premium is $17,660.*

**If the couple typed their own yearly amount before 65,** it replaces the whole estimate, and rises with age in the same way:

- Amount in a year = their amount × the curve's ratio at their age that year ÷ its ratio at their age in the first year it counts, then raised by health inflation from the start year.
- The first year it counts is the start year or the retirement year, whichever is later.

*Example: $15,000 typed for someone aged 50 who has already retired. At 64 it is $25,196 in start-year prices, or $49,886 in that year's dollars.*

### CAL-18 Health costs from 65 (SET-12)

For each person, in each retirement year when they are 65 or older: `standardMonthlyPremium` × 12 + `otherHealthFrom65`, raised by health inflation. There is no age adjustment. The year they turn 65 counts as a full year on Medicare. If the couple typed their own amount from 65, it replaces the whole estimate and rises with health inflation.

*Example: $2,513 + $5,000 = $7,513 in 2027, and $11,100 in 2035.*

### CAL-39 Long-term care (SET-13)

1. Care falls in the last `years` years of the plan: every year after (last year − `years`). Years before the retirement year are not counted.
2. Cost = the survey figure for the type and state, rounded to $1,000. Use the national figure if no state is chosen or the survey has none. Then raise it by health inflation from its price year.
3. The couple's own cost is in start-year dollars, and is not rounded.
4. Costs for two partners are added together. Care is essentials spending. Yearly spending and health costs carry on as usual during care.

*Example: assisted living is $74,000 in 2025 prices, or $81,585 in 2027. For a plan that ends in 2068, 3 years of care fall in 2066–2068. The 2066 cost is $547,007, or $172,719 in today's dollars.*

## Markets and returns

### CAL-36 Overall mix (SET-03)

1. *w* = the sum of (balance × stock percentage) ÷ the sum of balances, for every account in the plan except cash, HSAs included. Round to a whole percent, with a half rounded up. Use the starting balances.
2. Average = *w* × stock average + (1 − *w*) × bond average.
3. Volatility² = (*w* × stock volatility)² + ((1 − *w*) × bond volatility)² + 2 × *w* × (1 − *w*) × correlation × stock volatility × bond volatility.
4. Long-term return = (1 + average) ÷ √(1 + volatility² ÷ (1 + average)²) − 1.
5. The mix never changes during the plan. Money added to the taxable account later also earns it.
6. If every account is cash, use the Moderate preset for money added later.

*Example: $300,000 at 80% stocks and $700,000 at 50%, with $100,000 in cash left out, is 59% stocks. At 60%, the average is 7.14%, the volatility 10.63% and the long-term return 6.61%.*

### CAL-33 Cash accounts

Cash earns the cash return, *c*, every year and in every market.

*Example: $150,000 left after withdrawals becomes $155,250.*

### CAL-20 Simulation: from random numbers to yearly returns (CMP-04)

**The file.** One shared file, `reference-data/random-numbers.csv`, has 1,000 lines of 100 numbers, separated by commas, with no heading. It is created once and never changed. It doesn't exist yet.

**How the file is created.** Draw the numbers from a standard normal distribution. Then, in each column, subtract the column's average and divide by its standard deviation (dividing by 1,000, not 999). Every column then has an average of 0 and a spread of 1, apart from rounding in the saved file. Save the adjusted numbers. The app and the calculators use them as they are, and never adjust them again.

**From a number to a return**

1. Line *k* is market *k*, from 1 to 1,000. The first number on the line is for the start year, *n* = 0. The next is for *n* = 1, and so on. Numbers after the plan's last year are not used.
2. Work out two values once for the plan, from the average and volatility in CAL-36:
   - *s*² = ln(1 + volatility² ÷ (1 + average)²)
   - *m* = ln(1 + average) − *s*² ÷ 2
3. Take the number *z* for that market and year, exactly as the file has it. Return = e^(*m* + *s* × *z*) − 1.
4. Every account except cash earns that one return that year. Stocks and bonds don't get separate random numbers, because the mix already combines them.
5. Inflation, the cash return, income and spending are the same in every market.

**The same markets every time (CMP-04).** The saved plan, What if?, Dream bigger, the essentials odds and the freedom income search all use the same file. Market 7 always uses line 7. A later retirement year doesn't shift the columns.

*Example, Moderate: m = 0.064034 and s = 0.098946. A random number of 0 gives 6.61%, 1 gives 17.70%, and −2 gives −12.53%.*

*Example: two plans are compared, at 60% and 80% stocks. In a year when the number is −1, they earn −3.43% and −5.61%. The difference comes only from the mix.*

*Luck in the file still matters a little. For a plan whose true rate is 85.0%, 9 in 10 trial files gave a success rate between 83.7% and 86.3%.*

## Results

### CAL-21 Odds and the result (RDY-01)

1. A market works if every year, working years included, has nothing uncovered, and the legacy is met (SET-14).
2. Success rate = markets that work ÷ 1,000.
3. **Ready:** at least `readyOdds`. **Almost ready:** below that, by no more than `closeMargin` points. **Not yet:** anything lower. If the retirement year is before the start year, the words are On track, Almost on track and Off track.
4. **Essentials odds:** run the same markets again with lifestyle spending, lifestyle goals and the legacy all at $0. This never changes the result. Leave it out when all three are already $0.

*Example: 850 markets is Ready, 849 is Almost ready, 750 is Almost ready, and 749 is Not yet.*

### SET-14 Legacy

1. Balance at the end in today's dollars = all accounts at the end of the last year ÷ (1 + *i*)^(*N* + 1). HSAs and cash count.
2. The legacy is met if that balance, plus the home if it counts, is at least `legacyAmount`.
3. The home counts only if the couple turned that on, and only the main home, if it is still owned at the end. It adds `value` × (1 + *i*)^(*N* + 1) − the payments due after the plan's last year, never below $0. That is then turned into today's dollars in the same way. No selling costs are taken off.
4. At $0, there is nothing to meet.

*Example: a $500,000 legacy in a plan from 2027 to 2068 needs $1,730,348 at the end of 2068. If a $300,000 home counts, and has 3 years of $1,500 a month still to pay ($54,000), it adds $284,396 in today's dollars. Savings must leave $215,604.*

### CAL-27 Average, poor and strong markets (ENJ-07)

**Average.** Every year earns the long-term return (CAL-36).

**Poor and strong**

1. Rank the 1,000 futures from worst to best. Those where savings run out come first, earliest year first. Within the same year, and among those that last, a lower balance at the end in today's dollars is worse. If two are still equal, the lower market number comes first.
2. Poor is number (100 − `readyOdds`) × 10 + 1 from the bottom. That is the 151st at 85%. Strong is the same number from the top. Round down to a whole number, and keep it between 1 and 1,000.
3. Find the lowest steady return, in steps of 0.01 points from −90% to 100%, that ranks at least as high as that future. Search by halving the range.
4. If that future fails but the steady return makes the plan work, use the step below. "Works" has the same meaning as in CAL-21.
5. Use that one return for every year of the plan, for every account except cash, to build the yearly table and charts.

The success rate never comes from a steady return. A plan is Ready exactly when its poor market works.

*Example of the ranking, worst first: runs out in 2061; runs out in 2066; lasts and leaves $20,000; lasts and leaves $900,000.*

*Example of a steady return: $500,000 in Moderate, spending $75,000 a year for 6 years. One future has the random numbers −1, −0.5, 0, 0.3, −1, 0, so it earns −3.4%, 1.5%, 6.6%, 9.8%, −3.4%, 6.6%, and leaves $32,939. A steady 1.72% leaves $33,030. One step lower leaves $32,903, which is less than the future, so the answer is 1.72%.*

*Example of the step below: the same plan with a legacy of $32,944. The future misses it by $5. A steady 1.72% leaves $33,030, which would meet it, so the answer is 1.71%, which leaves $32,903.*

### RDY-07 When savings run out

Use the poor market. The app shows the first of these that is true:

1. The plan is Ready: savings last the whole plan.
2. There is a not covered amount: savings run out in the first such year. Show the older spouse's age that year, and their age in the plan's last year. If it is the plan's last year, say so.
3. Everything is paid but the legacy isn't met: say that instead.

*Example: the first shortfall is in 2066, and the older spouse was born in 1970. Savings run out when they are about 96. The plan goes to 98.*

### CAL-23 Freedom income (ENJ-01, ENJ-02, ENJ-11)

1. Solve it only when the plan is Ready. Otherwise there is no extra.
2. Extra in a phase = X × that phase's share, in today's dollars. It is added to the phase's lifestyle every year, and rises with general inflation. It is also part of planned withdrawals in CAL-07.
3. Shares come from the chosen pattern, by the phase's position: first, last or in between. Ignored phases (CAL-03) have no position. A single phase gets 100%.
4. If every phase after the current one has a share of 0%, or there are none, the current phase counts as 100%. Before retirement, the current phase is the first one. Phases that ended before the start year get nothing.
5. X is the largest multiple of $1,000 for which the plan is still Ready. Start with low = $0 and high = $1,024,000. Test the middle: if it is Ready, it becomes the new low, and if not, the new high. Stop when they are $1,000 apart. X is the low. That takes 10 runs, and X can't be more than $1,023,000.
6. The success rate "using all of it" is the one at X.
7. **Room left** in Dream bigger is the same search on the changed plan. An earlier retirement year follows CAL-35 and CAL-03, as if it had been entered (ENJ-11).

| Pattern | 1 phase | 2 phases | 4 phases |
|---|---|---|---|
| Fun and comfort | 100% | 100%, 50% | 100%, 50%, 50%, 50% |
| Fun first | 100% | 100%, 0% | 100%, 50%, 50%, 0% |
| Even | 100% | 100%, 100% | 100%, 100%, 100%, 100% |

*Example: the plan stays Ready up to $53,000. The search tests $512,000 not, $256,000 not, $128,000 not, $64,000 not, $32,000 Ready, $48,000 Ready, $56,000 not, $52,000 Ready, $54,000 not, $53,000 Ready. With Fun and comfort, the first phase gets $53,000 more a year and every other phase $26,500.*

### CAL-38 Every row of the yearly table adds up

1. Start of year + net cash flow + not covered + growth = end of year.
2. Net cash flow = total money in − total money out. Withdrawals are never money in.
3. Withdrawal = the money taken from savings, as a positive number. It is $0, shown as blank, when money in is at least as much as money out.
4. In the first row, the start of year is the starting balances. After that, it is the end of the year before.
5. **Today's dollars:** divide the start of year and everything that moves during the year by (1 + *i*)ⁿ. Divide the end of year by (1 + *i*)ⁿ⁺¹. Growth is then whatever makes the row add up, so it is growth after inflation.
6. If rounded numbers don't add up, growth takes up the difference.

*Example: Alex and Sam in the average market, 6.61% a year:*

| Year | Dollars | Start of year | Money in | Money out | Net cash flow | Not covered | Growth | End of year |
|---|---|---|---|---|---|---|---|---|
| 2027 | That year | $3,000,000 | $0 | $153,807 | −$153,807 | $0 | $188,214 | $3,034,408 |
| 2027 | Today's | $3,000,000 | $0 | $153,807 | −$153,807 | $0 | $99,833 | $2,946,027 |
| 2030 | That year | $3,089,769 | $0 | $222,443 | −$222,443 | $0 | $189,612 | $3,056,938 |
| 2030 | Today's | $2,827,576 | $0 | $203,567 | −$203,567 | $0 | $92,040 | $2,716,050 |

## Simple choices made

The PRD left these open, or only implied them. I took the simplest option. None should change whether a plan is Ready, except for a plan already sitting almost exactly on the limit. Where a choice could move the success rate at all, the table says by how much on a plan near 85%.

| Choice | Rule |
|---|---|
| The success rate is rounded down on screen, so it never disagrees with the result | SEC-07 |
| An unpaid amount under 1 cent counts as $0 | SEC-07 |
| A stock share that ends in exactly a half is rounded up (1 point of stocks moved the rate by about 0.1 points) | CAL-36 |
| With only cash accounts, money added later earns the Moderate return | CAL-36 |
| Bonds are measured at the start of the year, before money moves (less than 0.1 points) | CAL-07 |
| Accounts of one tax type are one pot, and HSAs are one pot for each owner. All earn the same return, so the order within a type changes nothing in slice 1 | CAL-07 |
| An HSA can pay for either partner's care, and income pays for other spending first | CAL-07 |
| HSA money isn't used in working years, because CAL-35 doesn't list it | CAL-35 |
| The pre-tax warning follows the poor market, which is the one the app opens on | CAL-35 |
| An unpaid amount isn't carried forward, and later extra money is still saved | When money runs out |
| Social Security above age 70 uses the age 70 percentage | CAL-04 |
| A sale year before the start year means the home is ignored | CAL-37 |
| The home is valued at the end of the last year, like the balances (about 0.3 points for a $600,000 home, compared with the start of that year). Payments due later are not discounted | SET-14 |
| "Would need to last longer" looks at the year after the chosen last year | CAL-22 |
| "Does as well as that future" means it ranks at least as high, by the year savings run out and then the balance | CAL-27 |
| The steady return is searched between −90% and 100% | CAL-27 |
| The step below is used when a future fails but its steady return works, for poor and strong alike | CAL-27 |
| The largest extra the search can find is $1,023,000 | CAL-23 |
| A phase's position ignores phases that fall outside the plan | CAL-23 |
| The random-number file's name and layout | CAL-20 |
