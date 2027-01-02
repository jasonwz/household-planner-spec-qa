# Household Financial Planner: Product Requirements Document

**Version:** 1.25
**Date:** January 2, 2027
**Status:** Approved for detailed specs
**Scope:** Release 1. This document is complete on its own; no earlier version is needed.
**Companion file:** `household_financial_planner_backlog.md` holds everything planned for later. Agents must not build from it.

---

## 1. The product

> For couples who saved enough: **how much bigger a life can we safely plan for, and is our portfolio still where it should be for the years we have left?**

Most tools help people build a portfolio. This one helps them spend it, safely and on purpose. The answer is meant to be **right in direction, not exact to the dollar.** A portfolio that falls during retirement is expected. The app shows when that is fine and when it is not.

### Who it is for
Couples who have already saved most of what they need, and who:

- are both **50 to 64** when they create a plan
- were born **within 3 years of each other**
- have **both stopped working, or both will within 5 years**
- **haven't started Social Security**

They worry most about the years just before and after they stop: health costs before 65, a market drop, and how long the money will last. The plan still runs through their 70s, 80s and 90s.

### Who it is not for yet
Singles, couples further apart in age, couples who retire in different years, people who start a plan at 65 or older or already receive Social Security, people still building savings, and households with complex assets such as employer stock or a business. These are in the backlog.

### The four questions
Every Release 1 feature must help answer one of these. If it doesn't, it goes to the backlog.

1. **Set up:** What is our situation?
2. **Are we ready?** Can we stop working?
3. **What can we enjoy?** How much bigger a lifestyle can we plan for in each phase?
4. **How do we stay safe?** If markets fall, what would change, and by how much?

### Words used in this document

| Term | Meaning |
|---|---|
| **Baseline** | Must-have spending. Never cut. It includes the mortgage, health costs and long-term care. |
| **Lifestyle** | Known, planned spending above the baseline. It is cut first if markets fall far enough. |
| **Goal** | A single cost of $20,000 or more, once or repeated, such as a car, a wedding or a home bought with cash. Smaller costs belong in the yearly totals. |
| **Start year (Year 0)** | The year the couple enters their balances, which is now, not the retirement year, whatever the month. Each plan year is a full twelve months, which need not run from January to December, and is named for the calendar year it starts in. Investments follow the market from this year on, and it is the first row of the yearly table. |
| **Working years** | The years from today until both have stopped working. Pay covers their spending, and the portfolio moves with markets. |
| **Freedom income** | The extra lifestyle the couple can **plan on every year of a phase**, on top of all planned spending, taxes, health costs and legacy. It raises their standard of living. It is not a yearly bonus. Once the couple uses it, it is simply part of their plan. |
| **Phase** | A period of retirement set by **calendar years**, with its own name, baseline, lifestyle and freedom income. The couple decides how many they want, from 1 to 6. The app suggests three to start: **Active years, Slower years, Later years** (planners say go-go, slow-go and no-go). **Nothing in the app may assume there are three.** |
| **Spending buffer** | Cash and bonds that can pay for several years of withdrawals. When a cut is needed, the buffer lets it be spread over those years instead of arriving all at once. |
| **Horizon** | How many more years the money must last, recalculated from the couple's current ages. |
| **Odds** | The share of simulated markets in which the plan works. On the screen, always "Success rate." |
| **Average, poor and strong market** | Three steady yearly returns used to show the plan year by year (CAL-27). The poor market is tied to the Ready limit, so the two always agree. |
| **Guardrails** | The upper and lower odds that lead to a suggested change in the lifestyle level. |

### Words on the screens
Screens use plain words. "Monte Carlo," "guardrail," "horizon," "percentile" and "go-go" appear only in help text.

| In this document | On the screen |
|---|---|
| Odds of 86% | "Success rate: 86%." Help text: "The share of 1,000 simulated markets in which your savings last the whole plan." With a legacy, add "and leave what you plan to leave behind." The help then gives the limits, read from Assumptions: "Ready is 85% or more. Almost ready is 75% to 84%. Not yet is below 75%." For a couple who have already retired, it uses their three words (RDY-01). No other name is used for this number. A success rate of 100% shows as "over 99%" everywhere |
| The money runs short | "Savings run out." Social Security continues, so never say that the money runs out |
| Freedom income | "Room for more," and "Room left" while the couple is trying changes |
| Odds for baseline alone | "Essentials are fully covered in 98% of simulations." Show "over 99%" instead of 100%, because 100% sounds like a guarantee |
| Trim | "Cut back" |
| Legacy | "What you plan to leave behind" |
| Baseline | Always "Essentials." This document, the specs, the data model and the tests keep "baseline" |
| Not covered | Always "Shortfall." This document, the specs, the data model and the tests keep "not covered" |

### Where each requirement comes from

| Label | Meaning |
|---|---|
| **CFP** | From CFP case-study videos and the professional planning tools they use |
| **IDEA** | The product owner's own idea |
| **RES** | Supported by published research (section 13) |
| **GAP** | Added during review to close a gap |

---

## 2. Set up: what is our situation? (SET)

| ID | Requirement | Example | From | Slice |
|---|---|---|---|---|
| SET-01 | **Couple.** For each person: name or nickname, birth year, and which life table to use (male, female or average). When a household is created, both must be 50 to 64 in the plan's start year, with birth years no more than 3 apart. Otherwise the app explains that it isn't designed for them yet. Until they are within the limits, Quick start goes no further than About us. These limits don't apply when a saved household is updated later. A birth year is 1900 or later. | Alex, born 1970, and Sam, born 1972. | CFP, IDEA | 1 |
| SET-19 | **Retirement year.** One year for both: the first full year without pay from a main job. It can be this year, earlier (1990 or later), or up to 5 years after the plan's start year. **Until then,** pay covers yearly spending, the mortgage and health insurance, so the app never asks for salary or savings. The portfolio rises or falls with markets. Goals are still paid from the portfolio. New savings are not counted. When the retirement year is after the start year, About us, in Our plan and Quick start, says under it: "New savings before then aren't counted. If you save more, you'll be better off than this shows." **The question on the screen:** "What will be the first full year you're BOTH retired?" with a note: "One of you may stop earlier. Until this year, we assume the pay still coming in covers your spending." **When the couple changes this year,** part-time work moves by the same number of years, in either direction. Everything else keeps its dates. Rent and Social Security count from the date the couple entered or the retirement year, whichever is later. What they entered is never changed. | Start year 2027: the note shows for a retirement year of 2030, not 2027. | IDEA | 1 |
| SET-02 | **Accounts** by owner and tax type: cash, taxable (with cost basis %), pre-tax, Roth and HSA. Cash and taxable accounts can be joint. Pre-tax accounts are marked employer plan, government 457(b) or IRA. For an employer plan, ask: "Did you leave, or will you leave, this employer in or after the year you turned 55?" Every account except cash has its own investment mix (SET-03). Balances are rounded to the nearest $1,000. Under the cost basis box: "The share of today's value that you originally paid. It will be used for tax later." Any account can be left out of the plan without deleting it. | Sam's IRA: $500,000, pre-tax, IRA, 50% stocks. | CFP | 1 |
| SET-03 | **Investment mix, entered with each savings item.** Every item except cash has one: pick conservative, balanced, moderate or aggressive, or type a rough stock percentage. The rest is bonds. It starts at Moderate, marked "estimated." There is no separate question for the whole household. In Quick start, each tax type total has its own mix, picked or typed as in Our plan. The app blends them by balance into **one overall mix,** shows it under the savings total, and runs the whole plan on it. With nothing but cash, or nothing saved, no mix line shows. Accounts are not simulated separately. A mix the couple picked or typed keeps its number if an admin later changes a preset. A mix still marked "estimated" follows the current Moderate preset. In What if?, they try one overall mix. If they keep it, every item except cash takes that mix. | "Your overall mix: 60% stocks, 40% bonds." | CFP, simplified | 1 |
| SET-04 | **Spending for each phase:** a baseline amount and a lifestyle amount, typed monthly or yearly, in today's dollars. Both can differ from phase to phase. Shown as one small table: a column for each phase, a row for baseline, a row for lifestyle, and the total. The couple types the first phase, and the others start with the same amounts, marked "estimated." While a later phase is still estimated, it follows the first one. Once they type in it, it keeps its own amounts. If the first phase is removed, estimated phases keep their amounts, then follow the new first phase from its next change. **No percentages, and no automatic drop with age.** No detailed budget. Goals are listed below the table. Each phase shows its years and both ages. The mortgage, health costs, long-term care and tax are entered or estimated separately. Under the table: "Essentials are must-have spending. Lifestyle is everything you'd like on top. The mortgage, health and care costs are added separately." | Baseline $60,000 in every phase. Lifestyle $40,000, then $32,000, then $28,000. | CFP, IDEA | 1 |
| SET-05 | **"Did you include?" reminder** beside the spending table. It lists common costs that people forget: roof and home repairs, property tax and home insurance, cars under $20,000, dental, vision and hearing, travel, gifts, investment adviser fees. It asks for no amounts. | "A $25,000 roof every 20 years is about $1,250 a year." | GAP | 1 |
| SET-20 | **Goals.** Each has a name, amount in today's dollars, label (baseline or lifestyle), first year, how often (once, or every N years) and last year. The minimum is **$20,000 each time** (an app-wide setting). For anything smaller, the app suggests adding it to the yearly totals. Cars are bought with cash. Any item can be left out of the plan without deleting it, and the screen says so. | Car: $45,000, baseline, every 8 years from age 60 to 84. It appears at 60, 68, 76 and 84. | IDEA, CFP | 1 |
| SET-06 | **Phases: names and dates only.** This step asks for no money. The couple can have 1 to 6 phases. They can name, add, remove and re-date them on a timeline that shows both ages and how many years each phase lasts. The first starts in the retirement year, each one starts when the one before it ends, and the last runs to the end of the plan. Unless an admin changes them (ADM-01), the app suggests three: the first ends the year before the older spouse turns 75, and the second the year before they turn 85. An added phase splits the longest one (the earlier, if two are equal), unless the couple chooses which to split, and copies its spending amounts. When a phase is removed, the one before it runs longer. If the first is removed, the next one starts in the retirement year. Every remaining phase keeps its own amounts. A phase that falls completely before the retirement year or after the plan's last year is kept but ignored. | "Big trips" 2028–2031, "Active years" 2032–2040, "Slower years" 2041–2050, "Later years" from 2051. | CFP, IDEA | 1 |
| SET-07 | **Social Security.** Each person's monthly benefit at full retirement age, which is 67 for everyone this release serves, and a claiming age in whole years from 62 to 70 (default 67). If the claiming age comes before the retirement year, the plan uses the age in the retirement year instead, because benefits can be held back while someone is still working. The app applies the reduction or increase and any spousal benefit. The couple is asked for an estimate that assumes work stops at their retirement date. When a household is created, the claiming age can't be earlier than the person's age in the start year, because this release is for couples who haven't started benefits. | $3,000 at 67 becomes $2,100 at 62 or $3,720 at 70. | CFP, GAP | 1 |
| SET-08 | **Pension or annuity:** first year, amount as it will be paid in its first year, whether it has a cost-of-living adjustment (COLA; a checkbox, off by default), and the share that continues to the survivor (default 50%), with "How much your spouse would keep receiving." | $18,000 a year from 65, no COLA, 50% to the survivor. | CFP | 1 |
| SET-09 | **Other income in retirement:** part-time work, rent and one-time amounts, in today's dollars, with a first and last year. Each is marked as taxed as ordinary income or tax-free. Part-time work and rent count only from the retirement year. Rent can be linked to a home ("Which home is it from?", with the household's homes and "None"), so it stops when that home is sold, with no rent in the sale year. Any item can be switched off without deleting it. | Consulting: $30,000 a year for the first 3 years. | CFP | 1 |
| SET-11 | **Homes.** Main home, plus an optional second home or rental. Each has a monthly mortgage payment that is separate from yearly spending, ends in a set year (on the screen, "Year of the last mortgage payment") and does not rise with inflation. If there is a mortgage, the app also asks for the loan balance today. It changes the results only when a sale is planned. When the couple updates their balances, it asks for the loan balance again (from slice 3) and never raises it. **When the couple plans a sale,** the app asks for the sale year and estimates the cash the sale brings and shows the steps (CAL-37). It is a rough, cautious estimate, and the screen says that tax isn't included. The mortgage payment stops in the sale year. If the sale changes their yearly spending, such as new rent, they start a phase in that year and change its baseline (SET-04). A next home bought with cash is a goal. A next home with its own mortgage isn't covered in Release 1. **An unsold home never counts toward readiness.** There is one main home: a second is refused. | A $600,000 home with a $100,000 loan, sold in 10 years: about $658,000, or $490,000 in today's dollars. | CFP, IDEA | 1 |
| SET-12 | **Health costs.** The app estimates them for each person by age, before and after 65, as baseline spending. They start in the retirement year. **The screen shows where the estimate comes from,** because health costs before 65 are what couples ask about most: for each partner, the premium (a national average for their age), out of pocket, the total, and the yearly amount from 65 with Medicare. It says when each partner starts Medicare, that premiums vary by state, and that the amounts are before any subsidy. The couple can use their own yearly amount per person, before 65 and from 65. Beside the box, the screen says that the amount before 65 rises with age and health inflation. | Jordan, 62: premium $19,300 + out of pocket $2,500. Lee, 61: $18,900 + $2,500. About $43,000 in 2028 for both. From 65: about $7,500 each. | CFP, IDEA | 1 |
| SET-13 | **Long-term care,** as baseline spending, **with a separate entry for each partner.** The younger partner's is on by default and the other's is off. Either can be turned on or off. **Care comes in the last years of the plan.** For each partner, choose the type (in-home, assisted living or nursing home), the number of years (1 to 10, default 3) and the state where they expect care. Care uses the national cost until they choose a state for care. Where the survey has no figure for that state and type of care, it uses the national cost and says so beside the cost. There is no starting age. Show the yearly cost beside each type, with its source. The couple can type their own yearly cost instead. When care is on, the screen also shows what the first year of care costs in today's dollars, and says that care costs rise faster than other prices (while health inflation is above general inflation): "In 2066, that's like paying about $173,000 a year today, because care costs rise faster than other prices." If the plan's last year changes, care moves with it. The cost is paid from a set-aside account first (SET-17), then from the rest of the portfolio. | "Assisted living, about $82,000 a year. The last 3 years of the plan, 2066–2068." | CFP, IDEA | 1 |
| SET-14 | **Legacy.** An amount in today's dollars; $0 is allowed. Above $0 it is firm. The main home counts toward it only if the couple turns that on. Its value then rises with general inflation, minus any mortgage payments still to be made. It can't be turned on until the main home has a value. | $500,000, home not counted. | CFP, IDEA | 1 |
| SET-15 | **Entry checks.** Plain questions about likely typing mistakes, such as an extra zero. They never block saving. Ask when one goal, or the yearly baseline plus lifestyle of any phase, is more than 10% of total investments, cash included (an app-wide setting). | "Wedding: $600,000 is 20% of your investments. Is that right?" | GAP | 1 |
| SET-16 | **Sample households** that load in one click, for demos and first-time users. The three households are in section 12. | Alex and Sam, 57 and 55. | GAP | 1 |
| SET-17 | **Set aside an account for a purpose.** Any account can be set aside for care, legacy or emergencies. It keeps growing, but it is left out of the readiness test, freedom income and guardrails until it is used for that purpose. For care, show how many years it would cover. Money set aside for legacy counts toward the legacy. Money set aside for emergencies is never used in the simulation. An HSA for care is suggested when the couple has one. Leftover money goes to the survivor, then to the legacy. | "Your $100,000 HSA could pay for about 2 years of assisted living." | IDEA, CFP | 2 |
| SET-18 | **Quick start.** A few short steps give a first answer in minutes: a name for the household; both birth years; the retirement year; phases (the suggested phases are filled in, ready to change); total savings by tax type, each with its investment mix; baseline and lifestyle for each phase; any goals (optional); the mortgage payment and its last year; both Social Security estimates; and any other income, such as a pension (optional). It uses the same sections as Our plan, in the same order, then opens Overview. In a new household, the birth years, retirement year, savings totals, spending and Social Security estimates start empty. An empty savings total counts as $0, but at least one total is needed. Only Phases and Homes, which require nothing, can be skipped, and Next says what is missing. It says that it is a first pass, and that detail, a second home and a planned sale are added in Our plan. Everything else uses the defaults in section 8, marked "estimated," that the couple can refine later. The screen explains the word: "Estimated means we filled this in for you." The app fills in simple names, such as "Our household," "Partner 1" and "Joint cash," which the couple can change. Names are not marked as estimated. An investment mix is, until the couple picks one or confirms Moderate. | After Quick start: "Doesn't include income tax or health subsidies yet, so the real success rate is likely lower. Add your details to sharpen this." | GAP | 1 |

Two things need no feature of their own. The cost of living abroad for part of the year goes in the yearly totals. An annuity the couple already owns is an income item.

---

## 3. Are we ready? (RDY)

**How the test works.** After Quick start, the app runs a Monte Carlo test: it plays the couple's plan through 1,000 different simulated futures. Each future has its own order of good and bad years, using the average return and ups and downs of their investment mix. The odds are the share of futures in which every planned dollar is paid for the full horizon. 850 out of 1,000 is 85%. The test starts today, not at retirement, so it includes what markets could do during the working years. It runs again whenever an input changes.

The returns behind it are expected future returns, not a replay of history (section 8).

| ID | Requirement | Example | From | Slice |
|---|---|---|---|---|
| RDY-01 | **One test.** Baseline, lifestyle and legacy must hold in **at least 85%** of simulated markets. In plain words: **Ready means your savings last the whole plan, even in a poor market** (CAL-27). The test covers the plan as the couple entered it, including any extra they have since put into it (ENJ-11). Three results: **Ready**, 85% or more. **Almost ready**, within 10 points of the limit. **Not yet**, anything lower. If the couple has already retired, the words are **On track**, **Almost on track** and **Off track**. Limits are app-wide settings. **For information only,** show the odds for baseline alone beside the result on Overview, with all lifestyle spending, lifestyle goals and legacy left out. It never changes the result, and it isn't shown in What if?. Hide it only when lifestyle spending, lifestyle goals and legacy are all $0, because the two numbers are then the same. | 88%: Ready. 78%: Almost ready. 71%: Not yet. "Essentials are fully covered in 98% of simulations." | IDEA, CFP, GAP | 1 |
| RDY-02 | **How long the plan runs.** By default, the money must last until there is less than a 10% chance that either spouse is still alive, using the official life table. Overview shows the plan's last year and both ages in it beside the result. In Our plan, under About us, the couple can choose a different last year, later or earlier, but not less than 5 years ahead. Beside that choice, "Use the app's year" goes back to the app's own. If it is earlier than the default, show the share of couples their age whose money would need to last longer. **The app never shows a life expectancy or suggests when someone will die.** The default is recalculated as they age. A year they chose is kept. See section 7.1. | "We plan to 2068, when you'd be 98 and 96." If they choose 92 and 90: "About 4 in 10 couples your age would need their money to last longer." | IDEA, CFP | 1 |
| RDY-03 | **Survivor check.** Test the plan with each spouse dying first, 10 years from now (an app-wide setting). From the next year: single tax rates, the larger Social Security benefit, the pension's survivor share, and 75% of the yearly baseline and lifestyle. Shown as its own result. | Benefits of $3,000 and $1,800 a month become $3,000. | CFP, GAP | 3 |
| RDY-04 | **Bridge check.** For each year of retirement before the year a person turns 60, confirm there is enough money the couple can reach without a penalty. HSA money is not counted. Count cash, taxable accounts and: an employer plan, if that person left the job in or after the year they turned 55; a government 457(b) plan, once they have left; and Roth contributions, if the couple enters how much they put in. Warn before moving an employer plan to an IRA. | They need $90,000 a year and can reach $150,000. The bridge runs short in year 2, even with $1.8M in IRAs. | CFP, GAP | 2 |
| RDY-05 | **Show facts, not advice.** Overview shows one result box, the same for every household: the success rate with Ready, Almost ready or Not yet, essentials (RDY-01), and the plan's last year (RDY-02). What happens to savings is in the result bar (NAV-04) and the charts. When the plan isn't Ready, the app gives no suggested fix and no guess at the cause, because there can be many. The couple can change anything in Our plan or try it in What if? | "78%, Almost ready. Essentials are fully covered in 98% of simulations. Plan runs to 2068, ages 98 and 96." | IDEA | 1 |
| RDY-06 | **One-click stress tests:** bad market in year 1, lower Social Security, higher inflation, lower returns, higher taxes, and living to 100. | "With a bad first year: 85% becomes 74%." | CFP | 3 |
| RDY-07 | **When savings run out.** **If the plan is Ready,** say once: "Your savings last the whole plan, even in a poor market." **If it isn't,** say what happens in a poor market (CAL-27). Always show the age when savings run out beside the plan's last age, for the older spouse, with "about." If they run out in the plan's last year, say so: "Poor market: savings run out in the plan's last year, when Alex is about 98." If a poor market pays for everything but leaves less than the legacy, say that instead: "Poor market: everything is paid, but less is left than you plan to leave behind." From slice 3, also show the share of lifetime spending covered in poor markets. | "Poor market: savings run out when Alex is about 96. The plan goes to 98." | CFP, IDEA | 1–3 |

The success rate is always shown next to Ready, Almost ready or Not yet.

**What working longer changes.** For couples who have saved enough, timing matters more than new savings. Each extra year leaves fewer years to pay for, fewer years of health costs before 65, and more time for the portfolio to grow. It also means one more year of market risk, which the test includes.

| The sample couple stops working | Odds | Result | Extra each year, active years |
|---|---|---|---|
| Now, at 57 and 55 | 78% | Almost ready | – |
| In 1 year | 84% | Almost ready | – |
| In 2 years | 87% | Ready | $4,000 |
| In 3 years | 91% | Ready | $12,000 |
| In 5 years | 94% | Ready | $29,000 |

*Illustrative, not test targets. Sample couple from section 12: $3.0M, section 8 defaults, no new savings, before tax and before any health subsidy, today's dollars, 1,000 trials.*

---

## 4. What can we enjoy? (ENJ)

**The goal.** The couple brings the lifestyle they have planned. The app solves for the best lifestyle they *could* plan. Knowing they can live on $230,000 a year instead of $180,000 for 12 years changes real decisions. A one-time check does not.

**If the plan isn't Ready,** there is no extra to show. The couple sees the result and its facts (RDY-05).

**What the couple sees**

> **Good news: you have room for more.** Up to $38,000 more a year in your Active years, for planning something BIG.

| Above each bar | Under the bar: the extra, every year | Under the bar: your plan → with the extra |
|---|---|---|
| Active years, 2027–2044, ages 57–74 and 55–72 | +$38,000 | $180,000 → $218,000 |
| Slower years, 2045–2054, ages 75–84 and 73–82 | +$19,000 | $150,000 → $169,000 |
| Later years, 2055–2068, ages 85–98 and 83–96 | +$19,000 | $130,000 → $149,000 |

*Sample layout, not the sample couple's results (ENJ-01). Each row is one bar. This sample has the three suggested phases, but a couple can have 1 to 6. Amounts are baseline plus lifestyle, the amounts the couple entered. One fixed line under the bars says "Health costs, goals and care are already covered in your plan."*

**How the app solves it.** It uses the same simulation as readiness and asks how much bigger the lifestyle can be before the plan stops being Ready. In plain words, **the extra is the most the couple could add and still have their savings last in a poor market.** It spreads the extra across the phases using a pattern:

| Pattern | First phase | Every phase in between | Last phase | For couples who want |
|---|---|---|---|---|
| **Fun and comfort (default)** | 100% | 50% | 50% | Most of the extra while healthy, plus better living and care late in life |
| Fun first | 100% | 50% | 0% | As much as possible early |
| Even | 100% | 100% | 100% | The same extra throughout |

With only one phase, it gets 100%.

**Why fun and comfort is the default.** Research finds that extra spending brings less enjoyment as health declines, which favors the early years. But it can also buy help and comfort when health fails. Comfort late in life costs less today because the money has decades to grow. In the illustration below, giving up about $6,000 a year through 74 pays for about $19,000 more a year from 85.

| $3.0M at 57 | Extra through 74 | Extra 75–84 | Extra from 85 |
|---|---|---|---|
| Fun first | $44,000 | $22,000 | $0 |
| **Fun and comfort** | **$38,000** | **$19,000** | **$19,000** |
| Even | $29,000 | $29,000 | $29,000 |

*An earlier run, with care at 85 instead of at the end of the plan. It shows how the patterns differ, not current amounts. Before tax, today's dollars.*

**What changes the number**

| Input | Effect |
|---|---|
| Portfolio size | More money, more freedom income. It is the largest effect |
| Tax type | $1M in a Roth account buys more than $1M pre-tax, because withdrawals from pre-tax accounts are taxed |
| Access before 59½ | Money that can't be reached without a penalty limits the early years |
| Investment mix | Changes both the average return and the ups and downs. Each account can have its own stock percentage, and the plan runs on the blend |
| Age and horizon | Fewer years to cover, more each year |
| Other income | Social Security, pension and rent reduce what the portfolio must cover |
| State tax | One percentage, set by the couple |

| ID | Requirement | Example | From | Slice |
|---|---|---|---|---|
| ENJ-01 | **Good news first.** "What can we enjoy?" opens when the plan is Ready (NAV-01). It starts with the extra in the first phase and names that phase, adding "years" unless the name already ends with it. Once the first phase has ended, it uses the current phase instead. It then says, as a plain fact and not a warning, what using all of it does to the success rate. Below, for each phase, one bar shows the couple's planned yearly level with the freedom income stacked on top, all on one scale and however many phases there are. Each phase shows its years and both ages. **The level is baseline plus lifestyle,** in today's dollars, and stays the same for the whole phase. It is never a one-time amount or a pot of money. One fixed line, with no list and no amounts, says what is already paid for. **If there is no extra left,** say "Your plan uses all the room you have." The result itself isn't repeated on this screen. | "Good news: you have room for more. Up to $53,000 more a year in your Big trips years, for planning something BIG." "Using all of it takes your success rate from 98% to about 85%." "Health costs, goals and care are already covered in your plan." | IDEA | 1 |
| ENJ-02 | **The app solves it.** One answer appears without extra questions, using the default pattern. The couple can choose another of the three patterns, and the app solves it again, so the plan is always Ready. To move the extra around freely, they use Dream bigger (ENJ-11). | Fun first instead of Fun and comfort | IDEA, RES | 1 |
| ENJ-03 | **"This year" page.** The practical detail behind the plan: total to withdraw, which accounts it comes from, and how much to set aside for federal and state tax. Before retirement, it shows the first retirement year. | "Take $62,000 from taxable and $30,000 from Alex's 401(k). Set aside $7,500 for tax." | GAP | 3 |
| ENJ-04 | **Yearly table,** one row per year, in an order that tells the story: money in, money out, withdrawal, then the ending balance (columns in section 9). **Withdrawals are never shown as money in.** The withdrawal rate (CAL-28) is a plain number, with no help text, color or warning. Spending is the plan as entered. Columns appear when their slice is built. Working years are marked, and show only goals, one-time money, cash from a home sale and savings (CAL-35). The CSV download also has start of year, net cash flow and growth, so every row can be checked (CAL-38). Its column headings use the words on the screen. It holds the market and dollars on screen, and every column needed to check a row, the shortfall among them even when it is $0. Amounts are whole dollars, and every row still adds up. The file name has the household's name and the market. | 2039: money in $58,000, money out $119,000, withdrawal $61,000, 4.1%. | CFP, IDEA | 1 |
| ENJ-05 | **Two charts on Overview,** with the years and both ages along the bottom. **The main chart** has two axes. Right axis, a year: stacked bars for income by source (Social Security, pension or annuity, part-time work, rent, one-time money, home sale cash, and withdrawals from each account type), each in its own color, and a line for total planned spending (including tax from slice 2, so the bars and the line meet). Left axis: savings, as one line, so a dip beside a big spending year is easy to see. **Below it, savings by account type.** Keep both calm: no chart title on the main chart, no axis titles, no goal icons, no label over the bars and no extra. The legend names every item, says which one uses the left axis, and can hide or show each. On a phone it opens from "What the colors mean." Pointing at a year shows its numbers, and names and prices its goals. Mark the phases and the year savings run out, if they do. From that year on, spending they can't cover is hatched. Screen readers get a description. Bars and lines are always yearly. Working years show savings, goals, one-time money and cash from a home sale only. **Major events** are lettered under the main chart and listed below it. **A major event is a date when the couple's regular income, health coverage, home or care changes:** the retirement year, as one event, "Both retired"; Social Security starts; a pension, annuity, rent or part-time work starts or ends; Medicare starts; the last mortgage payment; a home is sold; long-term care starts; required withdrawals start (slice 2). Goals, one-time income, new phases and savings running out are not major events. Events in the same year share a letter. | "D, 2037: Alex starts Social Security, Sam starts Medicare." | CFP, IDEA | 1 |
| ENJ-06 | **Withdrawal rate by age,** with a normal range that **rises with age**, from the rate that gives 95% odds at that age to the rate that gives 60%, and the RMD formula as a comparison line. A fixed 4%–5.5% range is not used, because it makes healthy later-life spending look dangerous. | At 90, about 10% is inside the normal range. | CFP, IDEA | 3 |
| ENJ-07 | **Market switch: Poor, Average, Strong,** in that order. **It opens on Poor,** so the charts and tables match the result. It changes both charts on Overview, the chart in What if? and the yearly table, and keeps its setting from screen to screen (CAL-27). On Overview and Year by year, say the steady return used beside it. What if? has the switch without it. | "For your plan, like earning 4.0% every year, before inflation." Alex and Sam's savings run out in 2066. | CFP, IDEA | 1 |
| ENJ-08 | **Two switches:** monthly or yearly, and today's or future dollars. Overview and Year by year are always yearly, so they have only the second. What if? is always in today's dollars. The monthly view never divides balances or goals by 12. **They change results only.** What the couple types stays in today's dollars, in the unit beside the box, so the switches don't appear on question steps. In future dollars, a phase shows its first year and names it. Amounts are rounded. The extra is rounded once and added to the rounded "Your plan" amount, so the screen always adds up and equal extras look equal. Defaults: yearly and today's dollars, on every screen. Room left (ENJ-11) is the exception to both switches: it stays yearly and in today's dollars. | $218,000 a year = $18,200 a month. "$13,400 a month in 2041, rising with prices each year" | CFP, GAP | 1 |
| ENJ-09 | **Spending buffer.** Show how many years of withdrawals the couple's cash and bonds could pay for, next to the suggested number (default 4). The buffer is part of their investment mix, not extra money to find. Used by the guardrails (GRD-01). | "Your cash and bonds cover about 8 years of withdrawals. Suggested: 4." | CFP, IDEA | 3 |
| ENJ-10 | **One-page summary** to print or save. | | GAP | 3 |
| ENJ-11 | **Dream bigger.** Money is money: the couple can put the extra into anything, including a better baseline or a new goal. The "Dream bigger" button opens the Spending table and the goals on the same screen. **It starts from their current plan, with nothing filled in,** so they play with the numbers themselves. A line above the table shows the result, the success rate and **Room left.** They are worked out again when the couple presses **"Run simulations,"** so several things can be changed together. The button stays in view while they scroll through the inputs, on every screen size. Until then, the last results stay, with a note to press it. Room left is the freedom income solved again with their changes, for the chosen pattern, shown for the same phase as the good news (ENJ-01). If the tried plan isn't Ready, no room left shows. **If they are still working,** one control also lets them retire earlier, down to the plan's start year but never later than their retirement year. The first phase then starts earlier and gets longer, as in SET-19 and SET-06, and the app says, "Please update the Social Security estimates if you stop working in 2027," with the year they chose. If they go past the limit, the result says so plainly, and nothing stops them. They keep the changes, save a copy or discard them (CMP-05). **If they keep an earlier year,** here or in What if?, it becomes their retirement year and the new limit here, and the app asks them to check both Social Security estimates with the same message. It also shows under Income in Our plan until both estimates are saved again. The app keeps asking until then, even if the couple changes the year again. A change made in Our plan doesn't start the request, because the note beside each estimate already explains it. To retire later again, they change the year in Our plan. **Nothing is marked as extra or limited.** | "Retire in 2027 instead of 2028. Ready, success rate 96%. Room left: up to $41,000 more a year in Big trips." | IDEA | 1 |
| ENJ-12 | **One clear message about how dependable it is,** in plain numbers. The detailed percentages are under Details. | "In about 3 of 4 simulated futures, you never cut back before 2045. If you do, it's gradual, starting around $7,000 a year. Your current plan is paid for life in 96% of them." | GAP | 3 |

The app gives the safe amount. How the couple uses it is up to them.

### Guaranteed income floor (FLR)
**An optional checkbox, off by default.** Late in life, the couple turns part of the portfolio into an annuity that pays as long as either of them lives. Together with Social Security and pension, it pays for some or all of their basic spending, whatever markets do and however long they live.

| ID | Requirement | Example | From | Slice |
|---|---|---|---|---|
| FLR-01 | **Turn it on.** Choose the age to buy (70 to 90 for the younger spouse, default 85) and what to cover: baseline, or baseline and lifestyle. | At 85, cover baseline and lifestyle. | IDEA, CFP | Add-on |
| FLR-02 | **The app works out the size.** Annuity income needed = spending to cover − Social Security − pension. Price = that income ÷ the payout rate for the younger spouse's age. If Social Security and pension already cover it, say no annuity is needed. | $91,000 − $45,000 = $46,000 a year, costing about $377,000. | IDEA | Add-on |
| FLR-03 | **Partial floor.** Spend no more than a set share of the portfolio on it (default 50%), so the couple keeps money for surprises. This add-on uses pre-tax accounts only. If that isn't enough for the full floor, buy what fits: baseline first, then lifestyle. The couple can also choose a smaller amount. | $100,000 buys about $12,000 a year. | IDEA | Add-on |
| FLR-04 | **Describe it as coverage, not as pass or fail.** Show how much of baseline and of lifestyle is guaranteed for life, before and after, and what still depends on the portfolio. | See below. | IDEA, GAP | Add-on |
| FLR-05 | **How likely each outcome is:** full floor, baseline fully covered, or part of the baseline. | "Full floor in 88% of markets, essentials fully covered in another 7%, less in the remaining 5%." | GAP | Add-on |
| FLR-06 | **Show the trade-offs:** that money is no longer available for surprises or legacy; a fixed payment buys less each year; future payout rates and age limits are unknown. | "By 95, the payment buys about 26% less." | RES, GAP | Add-on |

**How the app describes a partial floor**

> **At 85, 82% of your essentials are guaranteed for life.**
>
> | Your essentials: $70,000 a year | Amount | Covered |
> |---|---|---|
> | Social Security | $45,000 | 64% |
> | Annuity, bought with $100,000 | $12,000 | 18% |
> | **Guaranteed for life** | **$57,000** | **82%** |
> | Still from your portfolio | $13,000 | 18% |
>
> *Your lifestyle spending also comes from the portfolio. Adding about $105,000 to the annuity would guarantee your full essentials.*

Use the words **Full floor**, **Essentials covered** and **Partly covered**. A partial floor is never shown as a failure: every added dollar lowers what the couple needs from markets.

**What it does and doesn't do.** For the $3.0M couple in section 5, a full floor raises the odds of the money lasting to 105 from 79% to 83%. It adds only about $1,000 a year to freedom income. The app presents it as protection for a very long life, not as a way to spend more early.

### Where the spending strategies are
The app does not ask the couple to pick a strategy from a list. Most common strategies are already built into the plan, and they work together.

| Strategy | Where it is |
|---|---|
| Spend more early, less later | The pattern that spreads freedom income across phases (ENJ-02) |
| Income glide path, or spending "smile" | Baseline and lifestyle by phase (SET-04), with health and care costs kept separate |
| Spending buffer | Cash and bonds that carry the couple through a downturn (ENJ-09, GRD-01) |
| Guardrails | Always on, after the buffer (GRD-01) |
| RMD-style, rising with age | The horizon is recalculated with age (RDY-02); shown as a comparison line (ENJ-06) |
| Long-term care reserve | A set-aside account, such as an HSA (SET-17) |
| Annuity late in life | Guaranteed income floor (FLR-01) |
| Constant 4% rule | Not used; it ignores age and market results |
| **Full 3-bucket and barbell** | **Backlog, first in line.** Release 1 has the spending buffer. Simulating a different mix for each bucket comes later |

---

## 5. How do we stay safe? Guardrails and the healthy path (GRD)

**In Release 1, this is a preview, not an alert.** While planning, the couple can see how their lifestyle would react to a downturn, so they can trust the number before they retire. Alerts about real markets need a yearly check-in, which is in the backlog.

**The guardrail decides if a cut is needed. The buffer spreads it out.** When markets fall far enough, the needed cut is divided evenly over the buffer years (default 4). The buffer pays the difference in the meantime. If markets recover, the remaining steps are cancelled.

**Example:** a $27,000 cut is needed, from $218,000 to $191,000 a year.

| Year | Lifestyle | Cut so far | Paid by the buffer |
|---|---|---|---|
| 1 | $211,000 | $7,000 | $20,000 |
| 2 | $205,000 | $13,000 | $14,000 |
| 3 | $198,000 | $20,000 | $7,000 |
| 4 | $191,000 | $27,000 | $0 |

*Rounded to $1,000. If markets recover after year 2, the lifestyle stays at $205,000 and steps 3 and 4 are cancelled.*

| ID | Requirement | Example | From | Slice |
|---|---|---|---|---|
| GRD-01 | **A steady level, changed only when needed.** From the retirement year, the planned level is held for the whole phase and follows inflation. If the odds fall below **60%**, find the level that brings them back to 85%, and move to it in equal yearly steps over the buffer years (default 4). Check again each year: **if the odds at the current level are back to 85%, cancel the remaining steps.** If the odds rise above **95%**, offer a higher level **for the rest of the phase and the phases after it**, going only as far as the odds stay at 95%. | See the example above. | IDEA, CFP, RES | 3 |
| GRD-02 | **Order of trims.** First any extra the couple hasn't used, then lifestyle. **Baseline is never trimmed.** Goals are not cut automatically; the app lists the lifestyle ones as things to delay. The readiness test never counts on trims: a plan that needs them to pass is not Ready. | Unused extra falls to $0 before lifestyle changes. | IDEA | 3 |
| GRD-03 | **Always look forward.** Each adjustment uses the balance, ages, horizon, income and spending from that point on. **It never uses the starting balance or the starting withdrawal rate.** | At 77 with half the original portfolio, only the $1.0M left and about 21 years ahead matter. | IDEA, RES | 3 |
| GRD-04 | **Show what guardrails do** (under Details): the odds that the couple's current plan is always paid in full, with and without cuts; the odds that baseline is always paid; the chance of a cut; and the typical size of the first step. | "The typical first step is about $7,000 a year, and about half of cuts are cancelled before they finish." | IDEA, GAP | 3 |
| GRD-05 | **Guardrails in dollars.** Show the portfolio values that would trigger a cut or a raise, for next year and at later ages. This tells the couple when to come back, without a check-in feature. | "If your investments fall below about $2.34M next year, come back and update your plan." | CFP, GAP | 3 |
| GRD-06 | **Healthy path chart (main screen).** The expected portfolio by age, usually heading down, with the healthy range from GRD-05 around it and "You are here." The retirement year is marked. A short message explains the shape: "Your portfolio is expected to fall by half by 77. **That's OK.** It still supports your plan." | The line falls and the couple's dot sits inside the range. | IDEA | 3 |
| GRD-07 | **"What if markets fall?" preview.** A button beside the lifestyle number, on "What can we enjoy?" It plays a drop in the first year, or in the first retirement year if they are still working, then shows the lifestyle year by year in two cases: markets recover, or stay average. The couple can change the size of the drop. It uses the same calculation as the simulation. | See the preview below. | IDEA, GAP | 3 |
| GRD-08 | **Works any time later.** As the couple gets older, new balances and the current year give a fresh answer at any age. It does not remember earlier results or a cut in progress. | A couple who planned at 60 updates their balances at 68 and sees where they stand. | IDEA | 3 |

**The preview, as the couple sees it**

> **What if markets fall 20% in your first year?**
>
> | Year | If markets recover | If markets stay average |
> |---|---|---|
> | 2027 | $218,000 | $218,000 |
> | 2028 | $212,000 | $212,000 |
> | 2029 | $205,000 | $205,000 |
> | 2030 | $205,000: no more cuts | $198,000 |
> | 2031 and later | $205,000 | $192,000 |
>
> *Either way, you live better than your current $180,000 plan. Your cash and bonds make the change gradual.*

*The $3.0M couple in the next table. The drop is 20% after inflation. "Recover" means 12% and 10% growth in the next two years, then average.*

### What this looks like
Illustrative results, not test targets, using the default pattern. "Current plan" is what the couple entered, before using any extra.

| Portfolio at 57 | Ready? | Extra each year: active / slower / later | Current plan always paid: without → with cuts | Chance of a cut before 75 |
|---|---|---|---|---|
| $2.0M | Almost ready, 83% | $0 | – | – |
| $2.5M | Yes, 96% | $17,000 / $8,000 / $8,000 | 86% → 93% | 26% |
| $3.0M | Yes, 99% | $38,000 / $19,000 / $19,000 | 86% → 96% | 26% |

**What spreading the cut does,** for the $3.0M couple:

| | Cut all at once | Spread over 4 years |
|---|---|---|
| Typical first-year cut | $27,000 | **$7,000** |
| Chance of losing more than half the extra before 75 | 26% | **18%** |
| Cuts cancelled because the plan recovered | – | **About half** |
| Current plan always paid | 97% | 96% |

The chance that *some* cut starts is the same, 26%. The buffer makes cuts smaller, slower and often temporary.

**Why the buffer stays inside the couple's chosen mix.** A separate 4-year buffer with everything else in stocks was also tested. Holding it separately did not reduce cuts.

*How it was made: both aged 57 and retiring now; baseline $70,000 including health costs; lifestyle $30,000, then $24,000 from 75 and $21,000 from 85; $45,000 Social Security from 67; Moderate preset and 3.0% inflation from section 8; today's dollars, before tax; 10,000 trials; cuts applied, raises not applied; mix rebalanced every year.*

---

## 6. What if? Original vs. adjusted (CMP)

This compares **inputs**, not spending strategies.

| ID | Requirement | Example | From | Slice |
|---|---|---|---|---|
| CMP-01 | **Side by side.** The original plan stays fixed on one side. The couple changes inputs on the other, then presses **"Run simulations"** to see the effect. The button and the comparison stay in view while they scroll through the inputs, on every screen size. Until then, the last results stay, with a note to press it. | Original: retire in 2027. Adjusted: retire in 2030. | CFP, IDEA | 1 |
| CMP-02 | **What can be adjusted,** kept to real choices: retirement year; baseline and lifestyle for each phase; goals (cost and how often, or cost and year for a one-time goal); the age each person claims Social Security; overall investment mix, as any stock percentage from 0 to 100; and legacy, only if it is above $0. A legacy amount that isn't a whole number of dollars is refused. Spending and goals look the same as in Dream bigger. Slice 2 adds set-aside accounts and Roth conversions. The income floor joins once it is built. **Not here:** the plan's last year and long-term care, because shortening the plan or cutting care improves the result without making the couple safer; a home sale, which needs more detail; and phases, pensions, part-time work and rent, which are facts to correct in Our plan. A changed value is highlighted, with the original in small text below it. | "Lifestyle, Active years: $34,000. Original $40,000" | CFP, IDEA | 1–3 |
| CMP-03 | **What is compared.** Slice 1: the result, the success rate, what happens to savings in a poor market, and a chart of savings over time for both plans, with the market switch (ENJ-07). Slice 2 adds lifetime taxes, health costs and the bridge. Slice 3 adds survivor result, healthy path and the highest withdrawal rate before Social Security. | Success rate: 78% → 91% | CFP | 1–3 |
| CMP-04 | **Both sides use the same simulated markets,** so any difference comes from the inputs, not luck. | | GAP | 1 |
| CMP-05 | **When done:** replace the original, save as a separate copy, or discard. Nothing is saved until the couple chooses. Leaving the screen with changes not yet kept asks first. After saving a copy, the changes are cleared from this plan. A copy with an earlier retirement year asks for new Social Security estimates (ENJ-11). | | CFP | 1 |

---

## 7. Calculation rules (CAL)

### 7.1 Why risk is re-measured as the couple ages
The same withdrawal rate means different things at different ages. A plan with a fixed end age of 95 gets this wrong twice. It ignores the chance of living longer, and at 94 it would treat all the money as spendable that year.

For each age, this table shows the rate that lasted the full horizon in 85% of simulated markets. It is **illustrative, not a test target**.

| Both spouses aged | Plan to about | Years | Safe rate this year | RMD formula |
|---|---|---|---|---|
| 57 | 97 | 40 | 4.0% | not applicable |
| 65 | 97 | 32 | 4.4% | not applicable |
| 77 | 98 | 21 | 5.7% | 4.4% |
| 85 | 99 | 14 | 7.7% | 6.3% |
| 90 | 100 | 10 | 10.2% | 8.2% |
| 95 | 102 | 7 | 14.0% | 11.2% |

*How it was made: one man and one woman of the same age, 2023 Social Security period life table, 10% chance either is alive; 60% stocks and 40% bonds; US returns from 1928 to 2025 resampled in 5-year blocks, 10,000 trials; steady spending after inflation; before tax; no other income.*

These rates use past US returns. The app's default assumptions are lower, so its safe rates will be somewhat lower too.

At 95, a 20% rate outlasted the couple in about two of three trials. It would be reckless at 57 and is far less so at 95, especially with Social Security still paying, but it does not reach 85%.

### 7.2 Timeline, income and spending

| ID | Rule | From | Slice |
|---|---|---|---|
| CAL-34 | **Timeline.** The plan works in whole years. Year 0 is the plan's start year, which is saved. It defaults to the current year, whatever the month. It moves forward only when the couple updates their balances. The app then offers to raise saved dollar amounts for the years that passed, using the same inflation each one uses in CAL-02, and the couple confirms or edits them. Mortgage payments, and pensions, which are entered as first paid, are not raised. Moving the start year forward when a couple comes back in a later year, and offering to raise saved amounts, arrive in slice 3 with GRD-08. Until then, changing a balance doesn't move the start year. Age = year − birth year. A first or last year is always included, with three exceptions: pay stops in the retirement year, and a home's mortgage and the rent linked to it stop in its sale year. | GAP | 1 |
| CAL-35 | **Working years** run from the start year to the year before retirement. (1) Add any one-time income and cash from a home sale (CAL-37). (2) Pay for goals, first from that money, then cash, taxable, Roth and pre-tax. (3) Put anything left from step 1 in the taxable account. (4) Grow what is left. Yearly spending, the mortgage, health and care costs, Social Security and pensions are left out, because pay is assumed to cover the difference. No tax is calculated, because the app doesn't know their pay. If a goal needs pre-tax money, show a warning on the goal's line in Spending, not on Overview: "Paying for this while you're still working would take pre-tax money. Tax isn't included." | IDEA | 1 |
| CAL-01 | **Order for each retirement year:** (1) set ages, income and spending, with cash from a home sale and one-time income arriving before anything is paid; (2) required withdrawals; (3) Roth conversion, if chosen; (4) remaining withdrawals, solved together with tax and health cost; (5) growth on what is left. Withdrawals happen at the start of the year. | CFP | 1 |
| CAL-02 | **Inflation.** Amount in year *n* = today's amount × (1 + inflation)ⁿ. Yearly spending, goals, other income, Social Security and home values use general inflation. Health and long-term care costs use health inflation. Mortgage payments use none. A pension or annuity with a cost-of-living adjustment (COLA) uses general inflation, counted from its first year; without one it stays the same. | CFP | 1 |
| CAL-03 | **Spending by phase.** Baseline and lifestyle in year *n* = the amounts entered for the phase that year falls in × (1 + inflation)ⁿ. It works the same for any number of phases. | CFP, IDEA | 1 |
| CAL-04 | **Social Security claiming age.** Full retirement age is 67, and claiming ages are whole years, so a year is 12 months. *Early:* minus 5/9 of 1% for each of the first 36 months before 67, then 5/12 of 1% for each month beyond that. *Late:* plus 2/3 of 1% for each month after it, up to age 70. Benefits then rise with inflation. | CFP | 1 |
| CAL-05 | **Spousal benefit** is a top-up added to the person's own benefit. Top-up before any reduction = 50% of the other spouse's benefit at 67 − the person's own benefit at 67, or their own benefit with any late increase if that is higher. It is never below $0. It starts once both have claimed. *Early,* based on the person's age when it starts: minus 25/36 of 1% for each of the first 36 months before 67, then 5/12 of 1%. There is no increase for waiting past 67. | CFP | 1 |
| CAL-06 | **Extra money.** Any income left after spending and tax, including required withdrawals not needed and cash from a home sale, goes into the taxable account. | CFP | 1 |

### 7.3 Withdrawals and tax

| ID | Rule | From | Slice |
|---|---|---|---|
| CAL-07 | **Withdrawal order:** spare cash → taxable → pre-tax → Roth → remaining cash. Spare cash is what isn't needed for the 4-year spending buffer: cash needed = 4 × this year's planned withdrawals − the bond share of the investments, never below $0. **Planned withdrawals** here means spending, mortgage, health and care costs minus other income, never below $0. Goals, one-time income, cash from a home sale, tax and the health subsidy are left out, so one-time money isn't counted four times. Bonds in an HSA count like any others. When bonds already cover the buffer, all cash is spare. **HSA money is kept for later.** It is not used before its owner turns 65, even if other money runs out. From then on it pays long-term care first, and anything else only after every other account is empty. | CFP, GAP | 1 |
| CAL-08 | **Withdrawals cover their own tax.** Use the **smallest** total withdrawal that pays for spending, tax and health cost after other income. Any money left over goes to the taxable account. Simply repeating the calculation until it settles is not enough: near the subsidy limits it can settle on a much larger withdrawal than needed, or never settle. Check the income ranges below, between and above the limits, cap the number of tries, and show an error if no answer is found. | CFP, GAP | 2 |
| CAL-09 | **Taxable account gains.** Taxable gain = amount sold × (1 − cost basis %). Growth lowers the basis percentage over time; new money adds to basis. A cost basis above 100% is treated as 100%. | CFP | 2 |
| CAL-10 | **Federal tax.** Ordinary taxable income = ordinary income − standard deduction (including the age-65 amount), taxed by bracket. Long-term gains sit on top and are taxed at 0%, 15% or 20%. Brackets rise with inflation. | CFP | 2 |
| CAL-11 | **Taxable Social Security,** married. Combined income = other income + half of benefits. Up to $32,000: none is taxable. From $32,000 to $44,000: the smaller of 50% of benefits and 50% of the amount over $32,000. Above $44,000: the smaller of 85% of benefits, and 85% of the amount over $44,000 plus the smaller of $6,000 and 50% of benefits. For a survivor, use $25,000, $34,000 and $4,500. These limits **do not** rise with inflation. | CFP | 2 |
| CAL-12 | **State tax:** one flat percentage of federal taxable income, default 0%. | CFP | 2 |
| CAL-13 | **Required minimum distributions** = last December 31 pre-tax balance ÷ the Uniform Lifetime Table number, for each owner. They start at 75 for everyone this release serves, because all were born in 1960 or later. | CFP, GAP | 2 |
| CAL-14 | **Early withdrawal penalty:** 10% of pre-tax withdrawals before the year a person turns 60, which is the cautious reading of 59½ in whole years. Two exceptions, once they have left the job: an employer plan marked as left in or after the year they turned 55, and a government 457(b) plan. The age-55 mark defaults to yes when the retirement year is at least the birth year plus 55. Plans from earlier employers usually don't qualify. Roth contributions come out first, free of tax and penalty. Roth growth and converted money are not counted as reachable before 60. | CFP | 2 |
| CAL-15 | **Roth conversion.** Amount = top of the chosen bracket (12%, 22% or 24%) − ordinary taxable income, up to the pre-tax balance, for the years the couple chose, counted only from the retirement year. Required withdrawals come first and cannot be converted. Show tax now, tax later, subsidy lost and Medicare surcharges. Warn when a limit is crossed. **The app shows the trade-off and does not recommend a choice.** | CFP, RES | 2 |

### 7.4 Health costs

| ID | Rule | From | Slice |
|---|---|---|---|
| CAL-16 | **Before 65,** for each person, from the retirement year: national benchmark premium for their age that year, using the official age table, plus an out-of-pocket amount (section 8). If the couple typed their own yearly amount, it replaces both. It rises with age on the same official age table, counted from the first year it is used, and with health inflation. | CFP, IDEA | 1 |
| CAL-17 | **Health subsidy** = benchmark premium − (income × the official percentage for that income). It is $0 below 100% or above 400% of the poverty level, and never negative. **Income here** = adjusted gross income + tax-exempt interest + **all** Social Security benefits, including the part that isn't taxed. | CFP, GAP | 2 |
| CAL-18 | **From 65,** for each person, from the retirement year: Medicare Part B, plus an amount for a supplement, drug coverage and out-of-pocket costs (section 8). Dental, vision and hearing are not included; they belong in the yearly totals. | CFP | 1 |
| CAL-19 | **Medicare surcharge,** for each person on Medicare, looked up from the couple's income two years earlier. One dollar over a limit triggers the full step. **Income here** = adjusted gross income + tax-exempt interest, without the untaxed part of Social Security. In the first two retirement years, that income would come from working years the app doesn't model. Use the first retirement year's income, mark the result as estimated, and say that the real surcharge may be higher but can be appealed after stopping work. | CFP, GAP | 2 |

### 7.5 Safety and freedom income

| ID | Rule | From | Slice |
|---|---|---|---|
| CAL-20 | **Simulation:** 1,000 random markets using the average return and volatility of the couple's overall mix (CAL-36). One shared file holds 1,000 rows of 100 random numbers from a standard normal distribution, created once. Before it is saved, each column is adjusted so that its average is 0 and its spread (standard deviation) is 1, which leaves less to luck. The app and every test calculator use that file, so the same inputs always give the same answer. Row = market. Column = plan year, starting with year 0. **Return in a year** = e^(m + s × the random number) − 1, where s² = ln(1 + volatility² ÷ (1 + average)²), m = ln(1 + average) − s² ÷ 2, and "average" is the simple average. A loss can never exceed 100%. | CFP, GAP | 1 |
| CAL-36 | **Overall mix.** Stock share *w* = the sum of (balance × stock percentage) ÷ the sum of balances, for every account in the plan except cash, rounded to a whole percent. It is worked out from the starting balances and stays the same for the whole plan, as if rebalanced every year. Simple average = w × stock average + (1 − w) × bond average. Volatility² = (w × stock volatility)² + ((1 − w) × bond volatility)² + 2 × w × (1 − w) × correlation × stock volatility × bond volatility. Long-term return = (1 + average) ÷ √(1 + volatility² ÷ (1 + average)²) − 1. Presets use the same formulas. A preset picked for an account counts as its stock percentage. | CFP, GAP | 1 |
| CAL-21 | **Odds** = markets in which every year, including the working years, is fully paid for and the legacy is met ÷ 1,000. For "essentials" (RDY-01), leave out lifestyle spending, lifestyle goals and the legacy. **Ready** = odds at or above the limit. | CFP, GAP | 1 |
| CAL-22 | **Horizon.** Chance either is alive after *n* years = 1 − (1 − chance A is alive) × (1 − chance B is alive). The default horizon is the last year this is 10% or more, with a minimum of 5. If the couple chose a last year (RDY-02), use it instead, with the same minimum. For the "average" life table, average the male and female chances of being alive at each age. | IDEA, CFP | 1 |
| CAL-23 | **Freedom income.** Extra in each phase = one amount × that phase's share, starting in the retirement year. A named pattern sets the share of the first phase, the last phase and every phase in between (section 4). If every phase still ahead has a share of 0%, the current phase counts as 100%. Find the largest amount, to the nearest $1,000, for which the plan is still Ready with the extra included. **Search by halving the range,** in $1,000 steps, never by stepping up $1,000 at a time. A range of $0 to about $1 million takes 10 runs of the simulation. The search does **not** count on trims, so guardrails add protection on top. | IDEA | 1 |
| CAL-24 | **Guardrails in dollars.** Raise or lower all balances by the same percentage until the odds reach 95% or 60%. Show the portfolio totals to the nearest $10,000. | CFP | 3 |
| CAL-25 | **Guardrails in each simulated year.** Look up the 60%, 85% and 95% balances for that age and level from a table calculated before the simulation, instead of running a new simulation inside each one. The table assumes each age's split between pre-tax, taxable, Roth and cash is the same as in the average market. This is a deliberate shortcut: don't build a table for every possible split. Compare it with the full calculation for the test households and report the difference. When the odds fall below 60%, step = (current level − the 85% level) ÷ buffer years. Lower the level by one step a year, never below baseline. Stop early when the odds at the current level are back to 85%. A new cut can start only after the last one ends. Checks start in the retirement year. The mix is rebalanced every year, which sells bonds after stocks fall and has the same effect as spending from the buffer. Raises are offered when the couple updates the plan, and are not assumed in the simulation. | GAP | 3 |
| CAL-26 | **Healthy path.** The line is the middle simulated balance at each age. The range is CAL-24 recalculated every five years and joined between them. | IDEA | 3 |
| CAL-27 | **Which market the yearly table shows.** **Average:** every year earns the long-term return of the couple's overall mix (CAL-36). **Poor and strong:** rank the 1,000 simulated futures from worst to best: those that run out come first, earliest year first; then by the balance at the end, in today's dollars. Poor is number (1 − the Ready limit) × 1,000 + 1 from the bottom, which is the 151st at 85%. A plan is therefore Ready exactly when its poor market pays for everything and meets the legacy. About 1 in 7 futures is as bad or worse. Strong is the same number from the top. **Show each as one steady return:** the lowest yearly return, in steps of 0.01 points, that does as well as that future: savings last at least as long and leave at least as much. If that step would disagree with the result, use the step below. It applies to every account except cash. The odds always come from the 1,000 futures, never from a steady return. From slice 3, the share of spending covered is measured across the futures below the poor market. | CFP, IDEA, GAP | 1–3 |
| CAL-28 | **Withdrawal rate** = the year's portfolio withdrawals ÷ the balance at the start of the year, and blank in a working year. **RMD comparison** = last year-end's total portfolio ÷ the Uniform Lifetime Table number, shown from 72 (slice 3). | CFP, IDEA | 1–3 |
| CAL-29 | **Spending buffer in years** = (cash accounts + bond share of the investments, as in CAL-07) ÷ this year's planned withdrawals, as defined in CAL-07. If it is below the suggested number, spread cuts over only that many full years, with a minimum of one. | CFP, IDEA | 3 |
| CAL-30 | **Survivor.** From the year after the first death: single tax rates and deduction, the larger of the two Social Security benefits, the pension's survivor share, and 75% of the yearly baseline and lifestyle. Health costs are for one person. The mortgage and goals don't change. Accounts pass to the survivor. Part-time work by the person who died stops. | CFP | 3 |
| CAL-31 | **Set-aside account.** It grows with the overall mix and is not used in the withdrawal order. Years of care covered = its value when care starts ÷ that year's care cost, with care rising at health inflation. An HSA that isn't set aside follows CAL-07. HSA withdrawals are tax-free only for costs that qualify. After 65, other withdrawals are taxed as ordinary income. A spouse inherits an HSA as their own; for anyone else its value is taxable in the year of death. | IDEA, CFP | 2 |
| CAL-32 | **Income floor.** Purchase in each simulated future = the smaller of the full price and the allowed share of that future's portfolio at that age. Income = purchase × the payout rate for the younger spouse's age. It is a fixed amount that does not rise with inflation and continues in full to the survivor. It is bought only with pre-tax money. The purchase itself is not taxed, and the money used leaves the balance for required withdrawals. Each payment is taxed as ordinary income. If pre-tax money isn't enough, the couple gets a partial floor. The readiness test, freedom income and survivor check all include it when it is on. | IDEA, GAP | Add-on |
| CAL-33 | **Cash accounts** earn the cash return, with no ups and downs. All other accounts earn the overall mix (CAL-36). | GAP | 1 |
| CAL-37 | **Cash from a home sale** = value today × (1 + general inflation)ⁿ × (1 − selling costs) − the loan balance today, never below $0, where *n* is the number of years from the plan's start year to the sale year. Selling costs are 6% of the price (an app-wide setting). The loan stays at today's balance, which is cautious, because it falls as payments are made. It is $0 if there is no mortgage, or if the sale year is after the year of the last mortgage payment. In today's dollars, divide by (1 + general inflation)ⁿ. Tax on the gain is left out of slice 1. | IDEA, CFP | 1 |
| CAL-38 | **Every row of the yearly table adds up,** in the CSV download: start of year + net cash flow + not covered + growth = end of year. Net cash flow = total money in − total money out. On the screen, **withdrawal** = the money taken from savings that year, as a positive number. In a year when money in is higher than money out, it is blank and the difference is added to savings. Start of year is the end of the year before. In today's dollars, balances at the end of year *n* are divided by (1 + general inflation)ⁿ⁺¹, so growth is after inflation. Growth takes up any rounding difference. | GAP | 1 |
| CAL-39 | **Long-term care** for each partner whose care is on: the yearly cost for the type and state chosen, or their own amount, raised by health inflation, in each of the last *y* years of the plan, where *y* is the number of years chosen. Years before the retirement year are not counted. If both partners have care, the costs overlap and add up. | CFP, IDEA | 1 |

**Simplifications in Release 1:** everything happens in whole years, so a first or last year can be off by several months. New savings and tax during the working years are not counted. Tax-exempt interest is treated as zero. All accounts except cash earn the same blended return, whatever their own stock percentage. In a test with half the money at 80% stocks and half at 40%, this changed the odds by about 1 point; the main plan assumes both spouses live to the horizon, and the survivor check covers the other case. Yearly dividends and interest are not taxed separately, so tax on large taxable accounts will be slightly low. The temporary extra deduction for people 65 and older ($6,000 each, 2025–2028) is left out, so tax in 2027 and 2028 may be slightly high for them. The 100% poverty-level floor for the health subsidy is used nationwide; in states that expanded Medicaid, the subsidy starts at 138%.

### 7.6 Worked examples (2027 figures)

| Case | Input | Expected |
|---|---|---|
| Claiming age | $3,000 a month at 67 | $2,100 at 62; $3,720 at 70 |
| Spousal benefit at 62, no benefit of their own | Other spouse's benefit at 67 is $3,000 | $1,500 − 35% = $975 |
| Spousal top-up at 62 | Own benefit at 67 is $1,000; the other spouse's is $3,000 and already claimed | $700 + ($500 − 35%) = $1,025 |
| Health cost before 65 | Two people, 57 and 55, retiring in 2027 | Premiums of $16,086 and $14,720, plus $5,000 out of pocket = $35,806 |
| Health cost from 65 | One person in 2027 | $2,513 + $5,000 = $7,513 |
| Overall mix | $300,000 at 80% stocks and $700,000 at 50%; $100,000 in cash is left out | 59% stocks |
| Yearly return | Moderate; random number 0, then −2 | 6.6%, then −12.5% |
| Home sale | $600,000 home, $100,000 loan, sold in 10 years, mortgage still running | $806,350 × 94% − $100,000 = $657,969, or $489,591 in today's dollars |
| Poor market | 1,000 futures, Ready limit 85% | The 151st from the bottom. With 150 failures the plan is Ready and the poor market lasts; with 151 it is Almost ready and savings run out |
| Working years | $3,000,000 in Moderate at the long-term return, retiring in 3 years, one $60,000 wedding in year 0 | $3,563,000 at the start of the retirement year |
| Ordinary tax | Married, both under 65, $120,000 ordinary income | $9,904 |
| Gains at 0% | $60,000 ordinary income plus $50,000 long-term gains | $2,704, all of it on ordinary income |
| Gain on a sale | $50,000 sold, 60% cost basis | $20,000 gain |
| Taxable Social Security | Married, $50,000 benefits, $60,000 other income | $40,850 |
| Required withdrawal | Age 75, $500,000 on December 31 | $500,000 ÷ 24.6 = $20,325 |
| Roth fill to 12% | Married, both under 65, $60,000 ordinary income | Convert $77,250. Income becomes $137,250, so any subsidy is lost |
| Subsidy limit, two people | Income of $86,560, then $86,561 | Still eligible, then no subsidy |
| Income for the subsidy | Two people under 65, $60,000 other income, $30,000 Social Security | $90,000, so no subsidy. Counting only the taxable part gives $85,500, which is wrong |
| Smallest withdrawal near the upper limit* | $70,000 to pay before tax and health cost, all from pre-tax accounts | About $83,800, which keeps the subsidy. Simple repetition settles near $108,500 |
| Smallest withdrawal near the lower limit* | $12,000 to pay, all from pre-tax accounts | $21,640, with the extra money saved. Simple repetition never settles |

*\*Illustration with a made-up $30,000 benchmark premium and percentages rising evenly from 2.15% to 10.22%. Replace with official figures in the slice 2 tests.*

---

## 8. Settings, access and data (ADM, SEC)

| ID | Requirement | From | Slice |
|---|---|---|---|
| ADM-01 | **App-wide assumptions,** changed in one place for every household: general and health inflation, return, volatility and correlation for stocks and bonds, the stock share of each preset, readiness and guardrail limits, horizon chance, the suggested phases (names and ages; an admin can add and remove them, 1 to 6, and their ages must be in order), freedom income patterns, income floor defaults, annuity payouts, out-of-pocket health costs before 65 ($2,500), the amount from 65 for a supplement, drug coverage and out of pocket ($5,000), the default years of care, survivor spending, buffer years, the $20,000 minimum for goals, home selling costs, the 10% entry check, the 5-year limit on working years, and cash return. Kept in a separate settings area, not the main menu. | IDEA, CFP | 1 |
| ADM-02 | **Official figures and survey tables** (premiums and their age scale, Medicare, life table, long-term care costs by state, and from later slices tax brackets, subsidy and RMD) are kept as data, separate from the code, in the spec repo's `reference-data/`, by year and with their source. The app loads each year's set when it is released. They are updated once a year by a reviewed change. The app never looks them up live. Each plan uses the set for its start year. Older sets are kept, so a saved plan's answer doesn't change when a new set is added. If there is no set for that year yet, use the latest one, with costs raised by health inflation. In the app they are view-only, even for an admin, and show their year and source. Assumptions shows the latest set, with national care costs only. | IDEA | 1 |
| ADM-03 | Overview ends with one line: the year of the set of figures the plan uses (ADM-02), and a link to every assumption. | CFP | 1 |
| ADM-04 | **Changing assumptions needs a separate admin passcode.** An admin can also restore the sample households with one click. | IDEA, GAP | 1 |
| SEC-01 | **Sign-in required** for every page, using a shared secret kept outside the code. | IDEA | 1 |
| SEC-02 | **Never ask for** Social Security numbers, account numbers or bank names. A name that looks like a Social Security or account number is refused. | IDEA | 1 |
| SEC-03 | **Multiple households:** save, rename, duplicate and delete. | IDEA, CFP | 1 |
| SEC-04 | Show a short notice that the app is educational and not financial advice. | CFP | 1 |
| SEC-05 | **Fictional households only.** Every page says so, at its foot. People and accounts use nicknames. | IDEA | 1 |
| SEC-06 | **Passcodes** are kept only in the hosting and GitHub secret settings, never in a repo. Repeated wrong tries are slowed or blocked, and sign-ins expire, which returns the couple to Sign-in. | GAP | 1 |
| SEC-07 | **Precision.** Balances are saved to the nearest $1,000. Calculations keep full precision, and results on screen are rounded and labeled as estimates: the footer on every page says so. Yearly amounts are rounded to the nearest $1,000, monthly amounts and each partner's health costs to the nearest $100, and the steps of a home sale to the dollar. | IDEA, GAP | 1 |
| SEC-08 | **Deleting a household** removes all of its data. | IDEA | 1 |

### Default assumptions

| Setting | Default | Basis |
|---|---|---|
| General inflation | 3.0% | CFP case studies |
| Health inflation | 5.0% | CFP case studies |
| Suggested phases | Active years, to age 74. Slower years, 75 to 84. Later years, from 85. Ages are the older spouse's | CFP practice. Spending starts the same in each, which is the cautious choice |
| Pattern for freedom income | Fun and comfort: first phase 100%, every other phase 50% | Starting value |
| Ready | 85%. Almost ready is within 10 points | Product decision. The poor market follows this limit (CAL-27) |
| Guardrails: raise / trim | 95% / 60% | Product decision, tested in section 5 |
| Horizon | Under 10% chance either spouse is alive. On the screen: "Share of couples whose money would need to last longer than the plan: 10%" | Starting value |
| Survivor spending | 75% | CFP case studies |
| Income floor: age / most of the portfolio to use | 85 / 50% | Starting values |
| Spending buffer | 4 years | CFP case studies (4–5 years), tested in section 5 |
| Cash return | 3.5% | Same survey as the investment mixes |
| Goal minimum | $20,000 | Product decision. At the 4.0% rate in section 7.1, a one-time $20,000 lowers safe spending by about $800 a year |
| Home selling costs | 6% of the price | Starting value |
| Longest time until retirement | 5 years | Product decision |

**Used when the couple skips a question,** and marked "estimated":

| Input | Default |
|---|---|
| Investment mix | Moderate, for every savings item except cash |
| Life table | Average |
| Social Security claiming age | 67 |
| Pension or annuity share to a survivor | 50% |
| State | None: 0% state tax. The household's state is only for state tax, and is asked from slice 2 |
| Legacy | $0 |
| Cost basis of taxable accounts | 50% |
| Long-term care | On for the younger spouse: assisted living, the last 3 years of the plan, national cost. Off for the other |
| Owner of savings in quick start | Cash and taxable are joint. Pre-tax, Roth and HSA are split evenly, one line for each person. If a total doesn't split evenly to $1,000, the first person gets the extra $1,000 |
| Pre-tax accounts in quick start | IRA, the cautious choice for the bridge check |

### Health cost presets
Per person, per year, in 2027 dollars. They rise with health inflation. **Every preset cost in the app is saved with its price year,** and is raised by health inflation from that year to the plan's start year.

| Part | Amount | Basis |
|---|---|---|
| Before 65: premium | $703 a month at age 40, adjusted for age. Yearly: $14,720 at 55, $16,086 at 57, $17,915 at 60, $19,803 at 64 | [KFF](https://www.kff.org/affordable-care-act/state-indicator/marketplace-average-benchmark-premiums/) national average benchmark for 2027 and the [CMS age table](https://www.cms.gov/files/document/statespecagecrv042517pdf) |
| Before 65: out of pocket | $2,500 | Starting value. No current official average for this age group was found |
| From 65: Medicare Part B | $2,513 ($209.40 a month) | [CMS fact sheet](https://www.cms.gov/newsroom/fact-sheets/2027-medicare-parts-b-premiums-deductibles), November 17, 2026 |
| From 65: supplement, drug plan and out of pocket | $5,000 | [Milliman, 2026](https://media.milliman.com/v1/media/edge/images/millimaninc5660-milliman6442-prod27d5-0001/media/Milliman/PDFs/2026-Articles/11-9-26_Comparison-annual-beneficiary-health-care-spending-Medicare-coverage-2026.pdf), rounded: supplement $3,740, drug plan $538, medical $269, drugs $426 |

*Premiums are before any health subsidy, which arrives in slice 2.*

### Annuity payout presets
For a couple of the same age, paying as long as either is alive, per $100,000.

| Age at purchase | Monthly payment | Yearly rate |
|---|---|---|
| 80 | $814 | 9.8% |
| 85 | $1,016 | 12.2% |

*Basis: November 2026 figures from [ReadyAimRetire](https://www.readyaimretire.com/tools/annuity-calculator). Other ages must be added from a published table. Many insurers stop selling these annuities between 85 and 95.*

### Investment mix presets
These five numbers are saved and can be changed in Assumptions. Everything else is worked out from them (CAL-36).

| | Simple average return | Volatility |
|---|---|---|
| Stocks | 8.38% | 16.5% |
| Bonds | 5.27% | 5.9% |
| Correlation between them | 0.2 | |

What the presets work out to:

| Preset | Stocks / bonds | Long-term yearly return | Simple average, used in the simulation | Volatility |
|---|---|---|---|---|
| Conservative | 30 / 70 | 6.0% | 6.2% | 7.1% |
| Balanced | 50 / 50 | 6.4% | 6.8% | 9.3% |
| Moderate | 60 / 40 | 6.6% | 7.1% | 10.6% |
| Aggressive | 80 / 20 | 6.9% | 7.8% | 13.5% |

*Basis: 20-year averages from the Horizon Actuarial 2026 survey of 43 investment advisors, as reported by [PortfolioLab](https://www.portfoliolab.app/capital-market-assumptions/horizon-actuarial): US large-cap stocks 7.02% and core bonds 5.10% as long-term returns, converted to simple averages by adding half of volatility squared. Volatility from an [earlier edition](https://www.associated-admin.com/zsvgml26/L338/338%20Pension/02.06.25/338P%20Horizon%20Report.pdf): 16.5% and 5.9%. Stock and bond mixes and the 0.2 correlation are starting values. Before fund fees. The survey expects about 2.4% inflation; the 3.0% default above is more cautious.*

### Long-term care presets
| Type | Yearly cost, 2025 dollars |
|---|---|
| In-home care, 44 hours a week | $80,000 |
| Assisted living | $74,000 |
| Nursing home, shared room | $115,000 |
| Nursing home, private room | $130,000 |

*Price year 2025. Basis: national medians, [CareScout Cost of Care Survey](https://www.carescout.com/cost-of-care), rounded to $1,000. The app uses the survey's figure for the state the couple chooses, also rounded to $1,000, or the national figure where the survey has none (SET-13). For example, assisted living is about $68,000 in Texas and $84,000 in California, and a private nursing home room is about $91,000 and $182,000. Default: the last 3 years of the plan, on for the younger spouse only. The length is a starting value.*

---

## 9. Screens

These describe what each screen must show and do. Mockups settle the layout.

### Getting around

| ID | Requirement | From | Slice |
|---|---|---|---|
| NAV-01 | **One main menu on every screen except Sign-in, Households, Quick start and Assumptions,** in this order: **Overview, Our plan, What can we enjoy?, What if?, Year by year.** Show the household's name, with a way to switch households, and a settings icon for Assumptions. The current item is highlighted. **What can we enjoy? is gray until the plan is Ready,** with "Opens when your plan is Ready." If a change made on that screen takes the plan below Ready, the screen stays open. On a phone, the menu stays within one tap. Quick start shows its steps instead. The app's name, **Household Financial Planner,** is in the same place on every screen. | IDEA, GAP | 1 |
| NAV-02 | **Our plan has a section menu,** in this order: **About us, Phases, Savings, Spending, Homes, Income, Health and care, Legacy.** Each shows its total or a short summary, and the word "estimated" if anything in it still is. Something that is $0 or off is not marked. Any section is one click away, in any order. | IDEA, CFP | 1 |
| NAV-03 | **Lists first.** A section opens as a short list of what the couple has entered, with an "Add" button where they can add more. They click a line to edit it. A screen never opens as a wall of boxes. Phases and Spending are the exceptions: a timeline (SET-06) and one small table (SET-04). | CFP, GAP | 1 |
| NAV-04 | **The result stays in view,** except on a very short screen, such as a phone held sideways, where the header and this bar scroll away. A slim bar shows Ready, Almost ready or Not yet, the success rate, and the sentence from RDY-07. It is on every screen with the main menu. **It shows the saved plan.** It updates when a saved input changes, and says so while it is working. Here and wherever else results are worked out, the last results stay, "Working…" shows where they will change, and "Run simulations" is off until it is done. If a calculation, save or export fails, the screen says it didn't work and offers to try again. Changes tried in Dream bigger or What if? don't reach it until the couple keeps them. While there are unkept changes, it starts with "Saved plan." No screen repeats that sentence. | IDEA | 1 |

### Screens

| Screen | Shows | Controls |
|---|---|---|
| **Households** | Saved households, each with its name, retirement year, date its balances were updated ("Balances updated") and current result. Samples are marked | Open, new, rename, duplicate, delete, load the sample |
| **Quick start** | The first-time path through About us, Phases, Savings, Spending, the mortgage, Social Security and other income. Progress is worked out from what is filled in: a step is marked done only when it is filled in | Next, back, skip (Phases and Homes only) |
| **Our plan** | The sections in NAV-02. About us includes the plan's last year. Health and care shows where the estimate comes from (SET-12) and the cost of each type of care (SET-13). Estimated values are marked | Add, edit, remove, "Did you include?" list |
| **Overview** | **One focus.** The result box (RDY-05). One small line until slice 2: "Doesn't include income tax or health subsidies yet, so the real success rate is likely lower." The main chart, then savings by account type (ENJ-05), with one market switch and one today's or future dollars switch for both. Last, the figures' year with a link to all assumptions (ADM-03). From slice 3, it can also show the healthy path, and needs a place for the survivor check | Market switch, today's or future dollars, legend, link to Assumptions |
| **What can we enjoy?** | The good news. One small line until slice 2: "Doesn't include income tax or health subsidies yet, so the real success rate is likely lower." The three patterns, one bar for each phase (ENJ-01), then Dream bigger (ENJ-11). From slice 3, how dependable each level is and the dollar values that trigger a trim or raise | Monthly or yearly, today's or future dollars, pattern, "Dream bigger," "Run simulations," keep, save a copy or discard, "What if markets fall?" button (3), income floor checkbox and its settings (add-on) |
| **This year** | Total to withdraw, monthly amount, withdrawals by account, tax to set aside, spending buffer | Print the one-page summary |
| **What if?** | At the top, a chart of both plans and the comparison in CMP-03. The comparison stays in view while the couple changes inputs, and so does the chart, except on a phone, where it may scroll away. One small line until slice 2, as on Overview. Below, the choices in CMP-02, retirement year first. Always in today's dollars. Mainly for couples who aren't Ready yet, but open to everyone | Market switch, buttons and boxes for each choice, "Run simulations," stress test switches (3), then keep, save a copy or discard |
| **Year by year** | One small line until slice 2, as on Overview. One row per year, as listed below. Each group of columns has its own light color. Account types use the same order and colors as the charts. The year and ages stay in place when scrolling sideways. A $0 cell is blank | Market switch, today's or future dollars, export to CSV |
| **Assumptions** | App-wide settings in groups, each with its value, its basis (a source or a short, plain reason; "Our own choice." when there is no other) and whether it was changed from the default; then the latest set of official figures, with year and source, and care costs for the nation only. Says that a change affects every household. It belongs to no household, so it has no result bar, main menu or household switcher | "Back," to the screen they came from. Anyone signed in can view. Edit and restore the samples need the admin passcode. Official figures are view-only |

**Key numbers,** added to the screens above as their slice is built:
- Ready, Almost ready or Not yet, with the success rate
- Planned and possible yearly level for each phase
- Whether savings last in a poor market
- The plan's last year
- Survivor result
- Share of lifetime spending covered in poor markets
- Highest withdrawal rate before Social Security
- Spending buffer in years
- Lifetime taxes

**Chart details**
- **Withdrawal rate chart (3), which needs a place now that Year by year is only a table:** show the age-based normal range. Mark the higher years before Social Security, the jump when required withdrawals begin, and years far below the range as "room to spend more."
- **Phase names on charts:** where a name doesn't fit, the chart shows the phase's number, and the numbers and names are listed below it.

**Yearly table columns, in this order:**

| Group | Columns |
|---|---|
| | Year; both ages; working or retired |
| **Money in** | Social Security; pension or annuity; part-time work; rent; one-time money; home sale. Leave out any the plan never has. A total only if there is more than one |
| **Money out** | Essentials (baseline), marked * with a note under the table, "Essentials include mortgage and care"; lifestyle; health; goals; federal and state tax (2); total |
| **Withdrawal** | Total; rate. Shortfall (not covered), only when savings have run out |
| **Ending balance** | Total; estimated after-tax total (2) |
| **Withdrawal by account type** | Cash; taxable; pre-tax; Roth; HSA. Required withdrawals (2); Roth conversion (2). Leave out types the couple doesn't have |
| **Ending balance by account type** | The same types, in the same order |

**Switches for amounts** follow ENJ-08. Each updates every number on the screen at once, except Room left.

---

## 10. Data

Money fields are yearly unless noted. Fields and columns marked (2) or (3) are added in that slice, not before. Fields marked (add-on) come with the income floor.

| Record | Fields |
|---|---|
| **Household** | id, name, start year, retirement year, state (2), state tax rate (2), legacy amount, home counts toward legacy (yes/no), phases (1 to 6: name, last year, yearly baseline, yearly lifestyle), pattern (one of three), chosen last year of the plan (optional), date balances were last updated, version number |
| **People** (list of two) | id, nickname, birth year, life table, monthly Social Security benefit at 67, claiming age in whole years, own health cost before 65 and from 65 (optional) |
| **Accounts** (list) | id, name, owner (either person, or joint for cash and taxable), tax type (cash, taxable, pre-tax, Roth, HSA), plan type for pre-tax and Roth (employer plan, government 457(b) or IRA), left that employer in or after the year they turned 55 (yes/no), balance, stock percentage (not for cash), cost basis %, Roth contributions so far (optional) (2), include in plan (yes/no), set aside for (none, care, legacy, emergencies) (2) |
| **Goals** (list) | id, name, amount, label (baseline or lifestyle), first year, how often (once, or every N years), last year, on/off |
| **Income** (list) | id, name, category (part-time, pension, annuity, rent, one-time), owner (either person or joint), amount, first year, last year, cost-of-living adjustment, yes/no (pension and annuity), taxed as ordinary income or tax-free, survivor share, linked home (optional), on/off |
| **Homes** (list, up to two owned at a time) | id, name, main or second home, value, monthly mortgage payment, last mortgage year, sale year, loan balance today (if there is a mortgage) |
| **Long-term care** (one for each person) | person, on/off, type, state where care is expected (optional), number of years, own yearly cost (optional) |
| **Roth plan** (2) | bracket to fill, first year, last year |
| **Income floor** (add-on) | on/off, age, what to cover, largest share of the portfolio, own purchase amount (optional) |
| **Assumptions** (one for the whole app) | Every setting in section 8, date last changed |
| **Yearly result row** | The yearly table columns in section 9 |

Every field that uses a default is marked **estimated** until the couple confirms it. Saving the panel it is in confirms it. Names the app fills in (SET-18) and the suggested phases are the exceptions.

**First and last years** are entered as years. Under each box, the screen shows both ages in that year. Rent linked to a home ends when it is sold. Death matters only in the survivor check, which uses each item's owner and survivor share.

---

## 11. Technical baseline

- **Stack:** Next.js, TypeScript, Tailwind CSS, Recharts, Zod and PostgreSQL.
- **The calculation engine is separate** from screens and database, so it can be tested alone.
- **Build only what Release 1 uses.** Fields for later features are added when those features are built. Saved plans carry a version number, so they can be upgraded.
- **Screens work on a phone, tablet and computer.**
- **Speed targets:** yearly table under 50 ms; one simulation run under 500 ms. Freedom income and guardrail dollar values need many runs, so they may take several seconds and must show progress.

---

## 12. Release plan and acceptance

### Slices
Each slice goes through the full flow: spec, tests, build, approval, release.

| Slice | What works at the end | Demo |
|---|---|---|
| **1. First answer** | Quick start and full setup, saved households, working years, yearly table and charts, estimated health costs, **readiness, whether savings last, "What can we enjoy?" with Dream bigger**, What if?. Before tax | "What would working three more years really buy us?" and "How much bigger could our life be?" |
| **2. Real-life costs** | Tax, required withdrawals, health subsidy, Medicare surcharge, Roth conversions, bridge, set-aside accounts | "What does a Roth conversion really cost before 65?" |
| **3. Safe for life** | Spending buffer, guardrails, healthy path, "This year," survivor, stress tests | "Our portfolio is down by half. Are we OK?" |
| **Add-on: income floor** (optional) | The guaranteed income floor (FLR-01 to FLR-06) | "How much of our basic spending is guaranteed for life?" |

Slice 1 results are labeled **"Doesn't include income tax or health subsidies yet, so the real success rate is likely lower."** It shows on Overview, What can we enjoy?, What if? and Year by year. The label goes away after slice 2. Release 1 is done after slice 3. The income floor is an add-on after Release 1, so it can't delay the core safety features.

**After slice 2, have two or three real couples try the app,** with both spouses present and made-up numbers. Watch where they stop, and ask the quieter spouse to explain the answer afterward.

**If Release 1 needs to shrink,** cut in this order: income floor add-on, second home, one-page summary. Do not cut the readiness test, freedom income, spending buffer, guardrails, healthy path or stress tests.

### Sample households
Three fictional couples load with one click. **Alex and Sam are the main couple** for demos, mockups and the first tests.

| | Alex and Sam |
|---|---|
| Born | 1970 and 1972; average life table |
| Plan starts, and both stop working | 2027 |
| Phases | The three suggested |
| Spending | Baseline $60,000 a year in every phase. Lifestyle $40,000, then $32,000, then $28,000 |
| Mortgage | $1,500 a month, last year 2031; home worth $600,000 |
| Goal | Car, $45,000, baseline, every 8 years from Alex's age 60 to 84 |
| Quick test here, before tax | Success rate 78%; essentials alone 98%. Poor market: about 4.0% a year, and savings run out in 2066, when Alex is 96 |
| Social Security at 67 | $3,000 and $1,800 a month, both claimed at 67 |
| Investments, $3,000,000 | Alex's employer plan $1,100,000 (70% stocks); Sam's IRA $500,000 (50%); joint taxable $850,000 (45%, with a 60% cost basis); Roth $150,000 each (80%); Alex's HSA $100,000 (60%); joint cash $150,000. **Overall mix: 60% stocks** |
| Everything else | Defaults in section 8 |

| | Jordan and Lee | Morgan and Casey |
|---|---|---|
| Shows | **Ready,** still working, with room to enjoy more | **Not yet,** still working |
| Born | 1966 and 1967 | 1971 and 1972 |
| Stop working | 2028 | 2030 |
| Phases | Four: Big trips 2028–2031; Active years 2032–2040; Slower years 2041–2050; Later years from 2051 | The three suggested |
| Spending | Baseline $66,000, $66,000, $62,000 and $60,000. Lifestyle $50,000, $45,000, $40,000 and $35,000 | Baseline $60,000 in every phase. Lifestyle $30,000, then $24,000, then $21,000 |
| Mortgage | None; home worth $700,000 | $1,800 a month, last year 2034; home worth $450,000 |
| Goal | Car, $45,000, baseline, every 8 years from Jordan's age 66 to 82 | Car, $45,000, baseline, every 8 years from Morgan's age 62 to 78 |
| Social Security at 67 | $3,200 and $2,500 a month | $2,800 and $2,200 a month |
| Investments | $3,400,000: Jordan's IRA $1,500,000; Lee's employer plan $700,000; joint taxable $900,000 (50% cost basis); Roth $100,000 each; joint cash $100,000 | $2,200,000: employer plans $900,000 and $700,000; joint taxable $300,000 (70% cost basis); Roth $100,000 each; joint cash $100,000 |
| Quick test here, before tax | Success rate 98%, and about $53,000 a year extra in the first phase; using all of it, about 85%. Poor market: about 4.7% a year, and savings last. If they stop in 2027: 96%, and $41,000 | 71%; 83% if they stop in 2032 instead (an earlier run, with care at 85) |
| Everything else | Defaults in section 8 | Defaults in section 8 |

*The quick test results are illustrative, not test targets.*

### Test households
All are fictional. Households 5, 6 and 7 test the calculation at ages this release doesn't accept in Quick start, so their inputs go straight to the calculation. Exact expected numbers come from the generated test scenarios, checked by independent calculators.

| # | Household | Must show |
|---|---|---|
| 1 | Sample couple, and versions with $1.5M to $4.0M | Withdrawals step down as the mortgage and pre-65 health costs end and Social Security begins |
| 2 | Pre-tax-heavy couple, ages between 58 and 64, $3M–$5M | Large required withdrawals later; the Roth trade-off, including subsidy loss |
| 3 | Couple who retire in 3 years, with a crash in year 1. **Waits for slice 3,** with the stress tests (RDY-06) | The portfolio falls while they still work; no negative balances; the crash lowers the odds |
| 4 | One couple who are Almost ready and one who are Not yet | The result, the success rate, the age when savings run out in a poor market and the plan's last year; no suggested fix or cause |
| 5 | **Couple aged 77 with half their portfolio left,** spending within the safe rate | "That's OK." The same result whatever the starting balance was |
| 6 | Same couple at 77, spending well above the safe rate | Off track, outside the healthy range |
| 7 | **Couple aged 95** | The horizon still extends beyond 95; a normal rate far higher than at 57 |
| 8 | Couple relying on one large pension | Passes as a couple, warns on the survivor check |
| 9 | Couple with an income floor who can afford only part of it | Coverage shown as a percentage, baseline covered first, nothing labeled as failed |
| 10 | Couple with an HSA set aside for care | Not counted in readiness or freedom income; pays care first; years covered shown |
| 11 | Preview: one bad year, then a recovery | Two small steps, then no more cuts |
| 12 | Preview: one bad year, then average markets | Four equal steps, taken from unused extra first, then lifestyle; baseline is untouched |
| 13 | Quick start with only its own inputs | A first answer, with every default marked as estimated |
| 14 | Already retired at 57, with one employer plan left at 56 and one left at 48 | Only the first is free of the early withdrawal penalty |
| 15 | Couple who start Social Security at 62 while on a health subsidy | All of their benefits count as income for the subsidy |
| 16 | Sample couple, retiring now, then in 1, 2, 3 and 5 years | The odds never fall as they wait; no savings are added |
| 17 | Couple still working, with a $60,000 wedding next year | The wedding comes from the portfolio; no other spending does |
| 18 | Couples just inside and outside the limits: ages 49, 50, 64 and 65; birth years 3 and 4 apart; retirement 5 and 6 years away; goals of $19,000 and $20,000 | Accepted or politely turned away, as the limits say |
| 19 | Sample couple, with a $600,000 wedding typed instead of $60,000 | The entry check asks about it |
| 20 | Sample couple, with a different stock percentage in each account, then 60% in all of them | The same overall mix and the same results |
| 21 | Couple with an HSA and high spending before 65 | The HSA is untouched before 65, pays care first, and is otherwise used last |
| 22 | Sample couple with 1, 2, 4 and 6 phases, and with one phase split in two with the same amounts | Every screen shows every phase, including one the couple added, and every rule works with any number. Splitting a phase doesn't change the odds |
| 23 | Jordan and Lee raise baseline in every phase by $20,000 a year, then by $40,000 | The first is still Ready. The second is not, and nothing stops them from entering it |
| 24 | Sample couple who choose a last year earlier, then later, than the default | The odds rise, then fall. The earlier choice shows the share of couples who would need the money longer. Life expectancy appears nowhere |
| 25 | Sample couple with a higher baseline in only one phase, then the same extra as lifestyle in that phase | The same success rate and result. Essentials alone is lower in the first case |
| 26 | Two couples with the same savings and total spending, one with no lifestyle spending | The same result. For the second, essentials alone is hidden |
| 27 | Care for both partners, for 3 years each; then a different last year for the plan | Both are paid in the last 3 years, and the costs overlap. Care moves with the last year |
| 28 | Homes sold before and after the last mortgage payment, and one with a loan larger than the sale brings | The loan is subtracted, then not. The cash is never below $0 |
| 29 | Plans just above and just below 85% | Ready, and savings last in a poor market. Almost ready, and savings run out in a poor market |
| 30 | Ready couple still working, who retire a year earlier in Dream bigger, then use all the room | The first phase gets longer, and the success rate and room left fall. Then "Your plan uses all the room you have" |

### Rules that must always hold
- A plan is Ready exactly when its poor market pays for everything and meets the legacy (CAL-27).
- Moving an amount from lifestyle to baseline never changes the success rate or the result.
- Every row of the yearly table adds up (CAL-38).
- Guardrail adjustments depend only on that year's balance and what is ahead, never on the starting balance (GRD-03).
- Working one more year never lowers the odds before tax, with everything else the same, for couples whose other income doesn't exceed their spending in that year.
- With the same balance and spending, being older never lowers the odds, unless income or costs change.
- More savings never lowers freedom income, except where a tax or subsidy limit explains it.
- The same inputs always give the same answer.
- No balance goes below zero.

---

## 13. Research behind the decisions

| Decision | What the research says | Source |
|---|---|---|
| Risk-based guardrails | Adjusting to the plan's odds gave the highest lifetime withdrawals of the methods Morningstar tested | [Morningstar](https://www.morningstar.com/retirement/how-find-your-perfect-withdrawal-rate-strategy) |
| Not anchored to the starting withdrawal rate | Classic guardrails can call for deeper cuts than risk-based ones | [Kitces](https://www.kitces.com/blog/guyton-klinger-guardrails-retirement-income-rules-risk-based/) |
| One test at 85% | Many advisors use one target near 90%, and suggest adjusting it to how flexible the couple is. The 85% figure is a product choice. A second test for baseline alone was removed: it made the result depend on what the couple called baseline | [Kitces](https://www.kitces.com/?p=52042) |
| One steady return for a poor market | Cautious planners sometimes use a return from the low end of the range as a single planning number. Ours is matched to the simulation, so it can't disagree with the result | [Journal of Financial Planning, 2016](https://financialplanningassociation.org/article/journal/JUL16-capital-market-expectations-and-monte-carlo-simulations) |
| Care for each partner, at the end of the plan | A professional tool enters care for each client, by default in the last two years of their plan. We use three, which is cautious: about 1 in 4 older adults receive more than two years of paid care ([HHS](https://www.aspe.hhs.gov/reports/what-lifetime-risk-needing-receiving-long-term-services-supports)) | [RightCapital](https://help.rightcapital.com/data-entry/blueprint/goals-blueprint) |
| Lifestyle declines with age | Average spending falls about 1% a year after inflation. This is an average, not a rule, so the app never lowers spending by itself | [Blanchett, 2014](https://www.financialplanningassociation.org/sites/default/files/2020-09/MAY14%20JFP%20Blanchett_0.pdf) |
| Horizon from life tables | Official death probabilities by age: the 2023 period table, from the 2026 Trustees Report. The table covers the general population; wealthier people tend to live longer, so couples can choose a later last year | [Social Security Administration](https://www.ssa.gov/oact/STATS/table4c6.html) |
| More extra early, some for comfort late | Enjoyment from extra spending falls as health declines. The authors note that spending on help and care can work the other way | [Finkelstein, Luttmer and Notowidigdo, 2013](https://www.nber.org/papers/w14089) |
| Roth trade-off, no recommendation | Advisors disagree on converting before 65, when health subsidies are at stake | [Kiplinger](https://www.kiplinger.com/taxes/tax-planning/retiring-early-aca-subsidy-could-be-a-tax-headache), [Mercer Advisors](https://www.merceradvisors.com/?p=62487) |
| Spending buffer inside the chosen mix | Studies found large separate cash reserves can lower long-term results, and that yearly rebalancing already sells what held up best. Our own test agrees (section 5) | [Kitces](https://www.kitces.com/blog/are-cash-reserve-retirement-strategies-really-necessary/) |
| Annuity late in life, and only part of the money | Couples generally do best waiting until 74 to 89, and converting only part of their savings | [Center for Retirement Research](https://crr.bc.edu/annuitization-keeping-your-options-open/) |
| HSA kept for later | Planners often suggest letting an HSA grow and paying health costs from other money first. Care costs can qualify, and a spouse inherits it as their own; for anyone else it becomes taxable, so it shouldn't be left unused by choice | [Mercer Advisors](https://www.merceradvisors.com/insights/retirement/to-max-retirement-savings-think-hsa/) |
| HSA rules | Which costs qualify, premiums and what happens at death | [IRS Publication 969](https://www.irs.gov/publications/p969) |
| Social Security estimate must assume work stops | The official statement assumes earnings continue until claiming | [Social Security Administration](https://www.ssa.gov/policy/docs/briefing-papers/bp2020-01.html) |
| Yearly totals instead of a detailed budget | Professional tools offer one monthly total as the simple option, with large goals entered separately | [RightCapital](https://help.rightcapital.com/data-entry/goals/retirement-living-expense-goal) |
| No Social Security while still working | Benefits claimed before full retirement age are held back above an earnings limit, $25,560 in 2027 | [Income Lab](https://incomelaboratory.com/social-security-earnings-limit/) |
| Spousal benefit as a top-up | A spouse with their own benefit gets the difference, with its own early reduction | [Social Security Administration](https://www.ssa.gov/policy/docs/rsnotes/rsn2017-01.html) |
| No penalty on government 457(b) plans | They are exempt from the 10% tax, except for money rolled in from other plans | [IRS](https://www.irs.gov/pub/irs-pdf/p5036.pdf) |

---

## 14. Before each slice

No product decisions are open for slice 1. **Before slice 2,** settle how set-aside accounts affect the overall mix, the spending buffer and cash growth (SET-17, CAL-07, CAL-31, CAL-33, CAL-36), and whether to tax the gain on a home sale, above all for a second home (CAL-37). **Before slice 3,** settle how to explain a plan that is Ready at 99% while the current plan is "always paid" in 86% without cuts (section 5), and where the survivor check and the withdrawal rate chart go. The facts below must be confirmed at official sources before the tests that use them.

| Needed for | Confirm |
|---|---|
| Slice 1 | 2027 benchmark premium at KFF, age table and Medicare Part B at CMS; a better source for out-of-pocket costs before 65; care costs by state, from the state tables linked on the CareScout page; latest survey volatility for the investment presets; life table |
| Slice 2 | Income definitions for the health subsidy and Medicare surcharge; which care costs qualify for tax-free HSA withdrawals; 2027 tax brackets and deductions, health subsidy, Medicare surcharge and RMD tables |
| Slice 3 | Annuity payouts for every age from 70 to 90. Review the guardrail limits, the freedom income pattern and the 10% horizon chance with the test households. All are editable in Assumptions |

---

## 15. Change log

| Version | Change |
|---|---|
| 1.25 | Q-104: “Fictional households only” is at the foot of every page (SEC-05).<br>Q-105: while working, the last results stay with “Working…” and “Run simulations” is off; a failure says so and offers to try again (NAV-04).<br>Q-106: words for a poor market that misses only the legacy, and for savings that run out in the last year, with the age (RDY-07).<br>Q-107: every success rate of 100% shows as “over 99%” (section 1).<br>Q-108: What if? and Year by year carry the “before tax” line, and the footer on every page says results are estimates (SEC-07, sections 9 and 12).<br>Q-109: how amounts are rounded on screen (SEC-07).<br>Q-110: birth years are 1900 or later and retirement years 1990 or later (SET-01, SET-19).<br>Q-111: a refused entry says why under the box, and an expired sign-in returns to Sign-in (SET-11, SET-14, SEC-02, SEC-06, ADM-01, CMP-02).<br>Q-112: saving a panel confirms its defaults, and suggested phases are not marked as estimated (section 10).<br>Q-113: in Quick start, required boxes start empty, only steps with nothing required can be skipped, and at least one savings total is needed (SET-18, section 9).<br>Q-114: Quick start stops at About us for a couple outside the age limits (SET-01).<br>Q-115: a Quick start step is marked done only when it is filled in (section 9).<br>Q-116: a stock percentage can be typed in Quick start (SET-03).<br>Q-117: Quick start saves one line for each person for pre-tax, Roth and HSA savings (section 8).<br>Q-118: first and last years are typed as years, with both ages shown (SET-08, section 10).<br>Q-119: “Use the app’s year” goes back to the app’s own last year (RDY-02).<br>Q-120: total investments in the entry check include cash (SET-15).<br>Q-121: no overall mix line with nothing but cash or nothing saved (SET-03).<br>Q-122: Overview names the year of the set of figures used (ADM-03).<br>Q-123: every income source has its own color, and home sale cash is in the main chart (ENJ-05).<br>Q-124: the year savings run out is hatched too (ENJ-05).<br>Q-125: Room left stays yearly and in today’s dollars (ENJ-08, section 9).<br>Q-126: no room left shows when the tried plan isn’t Ready (ENJ-11).<br>Q-127: once the first phase has ended, the good news and Room left name the current phase (ENJ-01, ENJ-11).<br>Q-128: leaving with unkept changes asks first, and saving a copy clears them (CMP-05).<br>Q-129: What if? takes any stock percentage from 0 to 100 (CMP-02).<br>Q-130: the steady return is worded for the couple, and is not shown on What if? (ENJ-07).<br>Q-131: “Run simulations” and the comparison always stay in view; the chart may scroll away on a phone (CMP-01, ENJ-11, section 9).<br>Q-132: what the CSV download holds and how it is named (ENJ-04).<br>Q-133: the pre-tax warning shows on the goal’s line in Spending only (CAL-35).<br>Q-134: an admin can add and remove suggested phases (SET-06, SET-18, ADM-01).<br>Q-135: Assumptions shows the latest set of figures, with national care costs only (ADM-02, section 9).<br>On a very short screen, the header and result bar scroll away (NAV-04). |
| 1.24 | Q-100: a couple's own health cost before 65 rises with age and health inflation, and the screen says so (SET-12, CAL-16).<br>Q-101: rent linked to a home stops in its sale year, a third exception (SET-09, CAL-34).<br>Q-102: the "average" life table averages the male and female chances of being alive, counted from the person's age now (CAL-22).<br>Q-103: each column of the shared random-number file is adjusted once, before it is saved, to an average of 0 and a spread of 1 (CAL-20).<br>Test household 3 waits for slice 3 (section 12). |
| 1.23 | The start year, Year 0, is defined (section 1). It is the current year whatever the month, so a plan made in October or later no longer starts the next year (CAL-34). State care costs are rounded to $1,000, and where the survey has no figure the app uses the national one and says so (SET-13, section 8). Questions Q-96 to Q-99 are answered. Moving the start year forward, offering to raise saved amounts and asking for the loan balance again wait for slice 3 (CAL-34, SET-11). Official figures are kept as data, one set for each year, and each plan uses the set for its start year (ADM-02). Real couples try the app after slice 2, in place of seeing the mockups before slice 1 (section 12) |
| 1.22 | Tweaks to the 1.21 mockups, and four decisions. Screens say "Essentials" for baseline and "Shortfall" for not covered (section 1). New "First look" wording (section 9). The success rate help gives the limits. What the first year of care costs in today's dollars (SET-13). A pension or annuity has a cost-of-living adjustment in place of a yearly increase (SET-08, CAL-02). Rent names its home (SET-09). Notes on cost basis, essentials and new savings (SET-02, SET-04, SET-19). "Run simulations" stays in view (CMP-01, ENJ-11). The household's state moves to slice 2 (section 10). The middle result is "Almost ready," or "Almost on track" for a couple who have retired, instead of "Close" (RDY-01). Questions Q-93 to Q-95 are answered |
| 1.21 | Tweaks to the 1.20 mockups, and answers to Q-85 to Q-92. **Dream bigger** and **What if?** work out results when the couple presses "Run simulations" (ENJ-11, CMP-01). The result bar shows the saved plan until changes are kept (NAV-04). A kept earlier year becomes the retirement year, and the app asks for updated Social Security estimates (ENJ-11). Overview has the today's or future dollars switch, and What if? is in today's dollars (ENJ-08). "What can we enjoy?" shows the "First look" line and each phase's years and ages, and offers the extra in the first phase, by name, "for planning something BIG" (ENJ-01). The chart event is "Both retired" (ENJ-05). New yearly table headings (section 9). The admin settings for health and care are named (ADM-01). Care is national until a care state is chosen (SET-13). A home's first mortgage year is removed (section 10) |
| 1.20 | Page-by-page review of the 1.19 mockups, to make every screen calmer. **Overview:** one result box, the market switch opens on Poor, major events are defined, and savings by account type moves here (RDY-05, ENJ-05, ENJ-07, ADM-03). **What can we enjoy?** opens only when the plan is Ready, and **Dream bigger** replaces "Use the extra," on the same screen, with "Room left" and retiring earlier (NAV-01, ENJ-01, ENJ-11). **What if?** keeps only real choices (CMP-02, CMP-03). **Year by year** is one table, with withdrawal, rate and account types (ENJ-04, CAL-28, CAL-38). **Long-term care is in the last years of the plan** (SET-13, CAL-39). Health costs show where they come from (SET-12). Loan balance is asked for any mortgage, and buying a next home with a mortgage is out (SET-11). Official figures stay in the spec repo and are never looked up live (ADM-02). Assumptions has no household header (NAV-01, NAV-04). Yearly amounts by default (ENJ-08). Jordan and Lee now retire in 2028. Questions Q-77 to Q-84 are answered |
| 1.19 | The product owner's review of the mockups. **Ready is now one test, at 85%;** the 95% baseline test is shown for information only (RDY-01). **The poor market is tied to that limit,** so "Ready" means savings last even in a poor market, and poor and strong are shown as one steady return (CAL-27). "Success rate" replaces "works in 77 of 100," and "savings run out" replaces "money runs short" (RDY-05, RDY-07). Large expenses are renamed **goals,** with a $20,000 minimum (SET-20). Long-term care for each partner (SET-13). The app estimates the cash from a home sale (SET-11, CAL-37). New order for the yearly table, and every row adds up (ENJ-04, CAL-38). "Use the extra" opens What if? (ENJ-11). The custom pattern moves to the backlog (ENJ-02). A faster search for freedom income (CAL-23). Quick start asks for a household name and other income (SET-18). The menu and result bar don't show on Households (NAV-01, NAV-04) |
| 1.18 | The main chart names long-term care and large expenses, and includes tax in planned spending from slice 2 (ENJ-05). Households and Assumptions screens described in more detail |
| 1.17 | Fourth round of mockup feedback. **One main chart** shows income by source, planned spending, what the couple could spend, and savings (ENJ-05). **Life expectancy is removed from every screen** (RDY-02). Small rules settled for phases, estimated amounts, the result on Overview and the sentence about other costs (SET-04, SET-06, NAV-04, ENJ-01) |
| 1.16 | Third round of mockup feedback. What if? has three groups: timing, spending, and savings and income. Phase dates, pensions, part-time work and rent are changed only in Our plan (CMP-02). "What can we enjoy?" opens with the key facts, and the list of other costs becomes one sentence (ENJ-01). An added phase splits the longest one (SET-06). Estimated amounts and mixes follow their source until the couple changes them (SET-03, SET-04) |
| 1.15 | Second round of mockup feedback. **Main menu, section menu and a result bar on every screen** (NAV-01 to NAV-04). **Phases are names and dates only** (SET-06). **Baseline and lifestyle are dollar amounts for each phase** (SET-04, CAL-03); percentages and the automatic drop with age are removed. **Investment mix is entered with each savings item** (SET-03). A spending change after a home sale is now a new phase (SET-11). Extra is rounded once (ENJ-08). Home is renamed Overview |
| 1.14 | First mockup feedback. **Any number of phases from 1 to 6,** never assumed to be three (SET-06). **Extra is no longer marked or limited** once the couple uses it, and can go into baseline (ENJ-11, RDY-01). In a downturn, unused extra is trimmed first, then lifestyle, never baseline (GRD-02). Every result shows when the money runs short and life expectancy, and the couple can choose the plan's last year (RDY-02, RDY-05, RDY-07). The market switch moves to slice 1 (ENJ-07, CAL-27). Phases and large expenses are part of Quick start. One-time money left out of the spending buffer (CAL-07). Rounding and future dollars made precise (ENJ-08) |
| 1.13 | Four small clarifications. Care costs count only from the retirement year. Quick start fills in the household's name, and marks the investment mix as estimated until it is confirmed. CAL-32 is part of the income floor add-on |
| 1.12 | Answers after an independent review of the data model. Quick start asks for the investment mix. Added plans that no longer fit are listed, and the app doesn't pick one (ENJ-11). The yearly table and charts include added plans (ENJ-04). Large expenses, tax and the health subsidy are left out of the spending buffer calculation (CAL-07) |
| 1.11 | Release 1 is for couples who haven't started Social Security, so the current benefit field is removed. Roth conversion years are kept as entered and count only from the retirement year |
| 1.10 | Optional stock percentage for each account, blended into one overall mix (SET-03, CAL-36). HSA money is kept for later instead of paying health costs first (CAL-07) |
| 1.9 | Answers to the third round of questions. A change of retirement year no longer rewrites the dates the couple entered. Survivor spending, emergency money and the monthly view made precise |
| 1.8 | A plan that isn't Ready shows only the result and the odds. The list of inputs and the plain-language reasons are removed |
| 1.7 | **No suggested fixes.** When a plan isn't Ready, the couple decides what to change (RDY-05). Entry check for amounts that look too large (SET-15) |
| 1.6 | Answers to the second round of data model questions. The yearly level shown for each phase is baseline plus lifestyle. HSA use before 65 corrected. Two more sample households |
| 1.5 | **Release 1 narrowed** to couples aged 50 to 64, close in age, who stop working in the same year, now or within 5 years. Working years added without salary or savings (SET-19, CAL-35). Detailed budget replaced by two yearly totals and large expenses of $40,000 or more (SET-04, SET-20). Entering future savings removed. Spousal benefit corrected. Answers added to the questions raised while drafting the data model |
| 1.4 | Clarified before detailed specs: withdrawal calculation near subsidy limits, income definitions for health costs, missing data fields, cash order, annuity tax. Income floor is now an optional add-on after slice 3 |
| 1.3 | Approved. Access and data rules moved here from the project plan; shared random-number file for testing. No new features |
| 1.2 | Downturn message replaced by a "What if markets fall?" preview; alerts about real markets moved to the backlog |
| 1.1 | A needed cut is spread evenly over the buffer years and stops if markets recover |
| 1.0 | User review applied: quick start, simpler Home, plain words, monthly view, phases by year, Ready / Close / Not yet. Spending buffer now comes before guardrails. First answer moved into slice 1. One withdrawal order |
| 0.10 | Set-aside accounts and the optional guaranteed income floor added; guardrail trim limit changed to 60% |
| 0.9 | Freedom income is now a planned lifestyle level for each phase, solved by the app; phase minimums removed; guardrails protect that level; care costs by state |
| 0.8 | Lifestyle by phase; guardrails built into freedom income; yearly check-in moved to the backlog; readiness test explained; strategy map, return and care-cost presets added |
| 0.7 | One complete document: Release 1 formulas, screens and data fields added |
| 0.6 | Focus on spending down safely; organized around four questions; later features moved to the backlog |
