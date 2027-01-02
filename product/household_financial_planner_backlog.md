# Household Financial Planner: Backlog

**Date:** December 31, 2026
**Companion to:** `household_financial_planner_prd.md`

> **For agents: do not build anything in this file.** An item is in scope only after it moves into the PRD.

Part A was considered for Release 1 and moved later, with the reason. Part B comes next. Part C is further out.

---

## Part A. Moved out of Release 1

| Item | Why | Bring back when |
|---|---|---|
| Full 3-bucket and barbell: a different investment mix for each bucket, with refill rules | Release 1 has a spending buffer inside one mix, which gives the smoothing. Each account's stock percentage is already saved, but simulating each bucket separately needs separate random numbers for stocks and bonds, refill rules and more testing | First in line after Release 1 |
| Other withdrawal orders: pre-tax first, or proportional | The default order and Roth conversions cover most of the need | Users ask to compare orders |
| Yearly check-in: saved history, "what changed since last time," alerts such as "plan on $7,000 less this year," tracking a cut in progress, and when to spend from cash and bonds first | Nobody needs it until a year after first use. Updating balances already gives a fresh answer | Before the first anniversary of a real user |
| Couples who retire in different years, with one still working | Needs the working spouse's pay, tax and health cover. Release 1 uses one retirement year for both | First candidate after Release 1, with singles |
| Starting a plan at 65 or older, or at any age when already receiving Social Security or required withdrawals | The hardest decisions come in the years around retirement. A saved plan can still be updated at any age | Older couples ask to use it |
| Couples more than 3 years apart in age | Medicare, Social Security and phases then start in different years, and required withdrawals may need a different table | Couples with a larger gap ask to use it |
| Working years longer than 5, with salary, savings, employee contributions and employer match | Release 1 is for spending down. For couples who have saved enough, timing matters more than a few years of savings | The product serves people still saving |
| Detailed budget by category, with starter amounts and an end date for each item | The answer is meant to be right in direction. Two yearly totals and goals are enough | Users can't estimate their totals |
| Goals under $20,000 as separate items | They barely move the answer. They belong in the yearly totals | An admin can already lower the minimum in Assumptions |
| Suggested fixes, such as "work 2 more years" or "trim lifestyle by $10,000," and the odds if the couple only trims in poor markets | Leading. The couple decides what to change | Users ask the app to suggest options |
| Plain-language reasons for a result, or a list of the inputs behind it | A plan can miss for many reasons, so naming one is a guess | Users ask why |
| Birth months and part-years | Whole years are accurate enough for the direction of the answer | Exact dates change a decision |
| Income from the two years before retirement, for the Medicare surcharge | Only affects up to two years, and the surcharge can be appealed after stopping work | Users retiring at 63 or later ask for it |
| Singles, with single tax rates throughout and higher care assumptions | Release 1 serves couples. The survivor check already builds the single tax rules | First candidate after Release 1 |
| Education goals and 529 accounts | Less common for couples near retirement. A tuition cost can be a goal | Users ask to track the account itself |
| Non-mortgage debt tracking | A loan payment can go in the yearly totals | Payoff comparison is added |
| 72(t) early withdrawals | Payments are locked in for years, so mistakes are costly | The bridge check often fails for real users |
| Heir's tax rate input | Only affects the legacy comparison, not safe spending | The heirs' view is built |
| Withdrawal Efficiency Rate | Freedom income and the healthy path already show underspending | Advisors ask for the measure |
| Custom pattern: moving extra between phases on "What can we enjoy?" | Dream bigger already lets the couple put the extra anywhere | Users want the app to solve their own pattern |
| Net worth statement | The plan uses the mortgage payment and its last year. The loan balance is asked for, but changes results only when a home is sold | Users ask for a net worth statement |
| Health premiums by state | The national average is enough for the direction, and couples can type their own amount | Couples say the estimate is far from their real premium |
| A future home with its own mortgage | A cash purchase can be a goal. A new mortgage in retirement is less common | Couples plan to buy with a loan |
| A starting age for long-term care | Care comes at the end of the plan, as professional tools do by default | Couples want to test care earlier in life |
| Several named scenarios | One adjusted version, plus saved copies, covers the need | Users keep many copies |
| Plan import and export as a file | Saved households and duplicates cover the need | Moving plans between systems |
| An admin screen to upload a new year's official figures, with checks and an approval | Figures change once a year, and a reviewed change covers that (ADM-02) | Someone who doesn't work in the repo needs to add a year's figures |
| Unused fields for later features (lots, yields, buckets, Roth tranches, ladders, dated state tax) | Easier to add with the feature than to maintain unused | Each feature is built |

---

## Part B. Next: precision

**Spending and budget**
- Pre-retirement budget
- 12-month actual vs. planned spending review
- Unexpected cost tester
- Written household policies: family gift limit, speculative investment limit, down-market trim list
- Debt payoff comparison
- Surplus gifting "what if"

**Portfolio**
- 4-part paycheck system and 20% drift rebalancing, including optional trend-following
- Experience and long-term care sub-buckets
- Bond, TIPS and STRIPS ladder builder, including phantom income
- Rising stock share over retirement
- Two-period return assumptions and advisory fee drag
- Level or rising future tax rates
- Portfolio risk score, risk-reward band, weighted fund cost, and 2008 and 2022 losses
- Asset location review
- Concentrated stock: under 10% target, 50% loss test, Section 351 note

**Income**
- Traditional vs. Roth 401(k) split, catch-up contributions, ages 60–63 super catch-up and mandatory Roth catch-up
- HSA contributions after retirement
- "Stop saving" and "redirect to brokerage" switches
- Pension lump sum vs. monthly comparison and pension delay break-even
- Social Security optimizer: near-best range, different lifespans, divorced and widowed rules, 2025 Fairness Act note
- Buying the income floor with taxable or Roth money, where part or all of each payment is tax-free
- Buying an annuity years before it pays (DIA and QLAC), compared with buying late. Release 1 only covers buying one that pays right away

**Homes**
- More exact proceeds from downsizing: a loan balance that falls over time, moving, new HOA, Section 121 exclusion and income effects
- Home sale as a long-term care backstop
- More than two properties, and rental losses
- Rental keep or sell, with depreciation recapture

**Health and long-term care**
- Self-insure vs. policy comparison
- Coordinated plan: subsidy years first, then Roth conversions from 65
- Advanced Medicare surcharge rules: municipal bond income and the SSA-44 appeal

**Tax**
- Comparison of several withdrawal and conversion strategies, with break-even ages and over-conversion checks
- Enhanced senior deduction, 2025–2028
- Income stacking chart and $0-tax ceiling
- Sample Form 1040 summary
- Specific-lot cost basis and Roth 5-year clocks
- 3.8% net investment income tax
- Gain harvesting and loss harvesting
- Securities-backed credit line bridge
- Charitable distributions, donor-advised funds and 2026 giving rules
- Net unrealized appreciation, with rollover warning
- Estimated tax, safe harbor and withholding planner
- Tax timeline, ages 50 to 75+

**Risk**
- Uneven guardrail rules: slower raises and smaller trims
- Replays of 2008, 2000–2001 and 1966
- Full joint survival curves

**Estate**
- What heirs receive after tax, including the 10-year inherited IRA rule and leaving IRAs to charity
- In-kind stock gifts
- Estate document checklist and estate tax flag

---

## Part C. Later: live tools and full suite

- Linked bank and brokerage accounts, with automatic transaction categories
- Holdings by ticker, with sector and style review
- Stock options, RSUs and employee stock plans
- Full Social Security earnings-record calculator
- Annuity fee and surrender charge review
- 1031 exchanges, installment sales and Section 1202 stock
- University tuition database
- State-specific health exchange estimates and itemized medical deductions
- Tax rules for all 50 states; international tax and health profiles; tax return scanning; AMT
- Monthly or quarterly monitoring, cumulative inflation triggers, and trade or withdrawal checklists
- Rolling historical backtests from 1926 and regime-switching return models
- Estate flowcharts, trust modeling, document vault, and life and disability insurance gaps
