# Data model

**Status:** Approved. Based on PRD version 1.25, section 10. Propose changes in `specs/changes/`.

This lists what the app saves for Release 1, and the yearly row it calculates.

## How to read the tables

- **Default:** `required` means the couple must enter it. `none` means it can stay empty.
- **Slice:** the first slice that needs the field. Leave a field out until then. `Add-on` is the income floor, built after Release 1.
- **Basis:** where the entry comes from. **Added** means the PRD doesn't say, and it was approved with this model.

## Types and units

| Type | Meaning |
|---|---|
| id | Text created by the app. Never shown |
| text | 1 to 60 characters. No Social Security numbers, account numbers or bank names. One that looks like a Social Security or account number is refused (SEC-02) |
| money | Whole US dollars, 0 or more. Yearly and in today's dollars unless stated |
| percent | Percentage points: 3.5 means 3.5% |
| year | Four-digit calendar year. A first or last year is included (CAL-34) |
| age | Whole years: calendar year − birth year (CAL-34) |
| integer, number, boolean, date | As usual. A number can have decimals. Dates are YYYY-MM-DD |
| choice | One of the listed values |
| ref | The id of another record in the same household |
| list, record | Defined in its own table |

"Today's dollars" means dollars of the start year. Field names and these formats are Added.

First and last years are typed as years, and the screen shows both ages in that year under the box (section 10).

## Household

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `id` | id | | created by the app | 1 | Section 10 |
| `version` | integer | 1 or more. Version of the saved format, used for upgrades | 1 | 1 | Section 11 |
| `name` | text | A nickname | asked by quick start, which fills in “Our household”; otherwise required | 1 | SET-18, SEC-03, SEC-05 |
| `sample` | choice | `alexAndSam`, `jordanAndLee`, `morganAndCasey`. Empty for the couple’s own households. Kept when renamed, empty on a duplicate | empty | 1 | Section 9 (samples are marked), SET-16, ADM-04; the field is Added |
| `startYear` | year | Year 0 of the plan: the year the couple enters their balances, whatever the month. Changing a balance doesn't move it until slice 3 | the current year | 1 | Section 1, CAL-34 |
| `balancesUpdated` | date | | set when balances are saved | 1 | Section 10 |
| `retirementYear` | year | 1990 or later, and at most `maxWorkingYears` (Assumptions) after `startYear`, on create and update | required | 1 | SET-19 |
| `state` | choice | Two-letter code, 50 states and DC. Used only for state tax. Care has its own state (SET-13) | none | 2 | Section 10; list Added |
| `stateTaxRate` | percent | 0 to 15 | 0 | 2 | CAL-12; range Added |
| `legacyAmount` | money | One total, not yearly | 0 | 1 | SET-14, section 8 |
| `homeCountsTowardLegacy` | boolean | Main home only: the one still owned at the end of the plan. Needs that home's `value` | false | 1 | SET-14; the end rule is Added |
| `phases` | list | 1 to 6 Phase records, in date order | the suggested phases in Assumptions | 1 | SET-06 |
| `pattern` | choice | `funAndComfort`, `funFirst`, `even` | `funAndComfort` | 1 | ENJ-02, section 10 |
| `chosenLastYear` | year | The last year of the plan, if the couple chose one. When chosen, at least `minimumHorizonYears` after `startYear`, and at most 99 after it. A typed year is kept as chosen. “Use the app’s year” empties it | none. Empty means the app works it out | 1 | RDY-02, CAL-22; upper limit Added, from CAL-20 |
| `people` | list | Exactly 2 Person records | required | 1 | SET-01 |
| `accounts` | list | Account records | empty | 1 | SET-02 |
| `goals` | list | Goal records | empty | 1 | SET-20 |
| `income` | list | Income records | empty | 1 | SET-08, SET-09 |
| `homes` | list | Home records: a main home, and optionally a second home or rental. At most 2, and only one is `main` | empty | 1 | SET-11, section 10 |
| `longTermCare` | list | Exactly 2 LongTermCare records, one for each person | see LongTermCare | 1 | SET-13, section 10 |
| `rothPlan` | record | One RothPlan record | none | 2 | CAL-15 |
| `incomeFloor` | record | One IncomeFloor record | none | Add-on | FLR-01 |
| `estimatedFields` | list | Paths of fields still using a default or a copied amount that the couple hasn't confirmed. Saving the panel a field is in removes it. Names, and the suggested phases’ names and years, are never listed. List records are identified by their `id`, such as `people[p1].claimingAge` for the person whose id is `p1`, or `phases[f2].yearlyLifestyle` for the phase whose id is `f2` | set by the app | 1 | SET-04, SET-18, section 10; format Added |

Yearly amounts typed as monthly are multiplied by 12 before saving (Added).

## Phase

A household has 1 to 6 phases. Nothing may assume there are three (SET-06). The first starts in `retirementYear`, each later one starts the year after the one before it ends, and the last runs to the end of the plan. First years aren't saved. Each phase has its own baseline and lifestyle amounts (SET-04).

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `id` | id | | created by the app | 1 | Added |
| `name` | text | | the suggested name, otherwise required | 1 | SET-06 |
| `lastYear` | year | Later than the phase before. Empty for the last phase only | suggested phases: the older person's `birthYear` + `lastAge` | 1 | SET-06 |
| `yearlyBaseline` | money | Without mortgage, health, care or goals | first phase: required. See the rules below for the others | 1 | SET-04 |
| `yearlyLifestyle` | money | | first phase: required. See the rules below for the others | 1 | SET-04 |

- The couple types the first phase. The others start with the same two amounts, marked estimated. While a later phase is still estimated, it follows the first one: a change to the first phase’s amounts changes its amounts too. Once the couple types in it, it keeps its own amounts. If the first phase is removed, estimated phases keep their amounts, then follow the new first phase from its next change (SET-04).
- A later phase is still estimated while both its amounts are marked estimated in `estimatedFields`. Typing either amount stops it following, and the amount not typed stays marked estimated (how the marks show this is Added).
- A new phase is made by splitting one: the longest (the earlier, if two are equal), unless the couple chooses which. It copies that phase’s two amounts (SET-06), with their estimated marks (marks Added).
- When a phase is removed, the one before it runs longer. If the first is removed, the next one starts in `retirementYear`. Every remaining phase keeps its own amounts (SET-06).
- A phase’s share of the extra isn’t saved. It follows the phase’s position under the household’s `pattern`: first, in between or last. A single phase gets 100 (ENJ-02, CAL-23).
- A phase that falls completely before `retirementYear` or after the plan's last year is ignored. It stays saved (SET-06).

## Person

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `id` | id | | created by the app | 1 | Section 10 |
| `nickname` | text | | filled in by quick start, otherwise required | 1 | SET-01, SET-18, SEC-05 |
| `birthYear` | year | 1900 or later. Only when the household is created: age 50 to 64 in `startYear`, and at most 3 years from the other person | required | 1 | SET-01 |
| `lifeTable` | choice | `male`, `female`, `average` | `average` | 1 | SET-01, section 8 |
| `benefitAt67` | money | Per month. 0 if none | required | 1 | SET-07 |
| `claimingAge` | age | 62 to 70, as entered. Only when the household is created, not earlier than the person's age in `startYear` | 67 | 1 | SET-07, section 8 |
| `ownHealthCostBefore65` | money | Empty means use the estimate | none | 1 | SET-12 |
| `ownHealthCostFrom65` | money | Empty means use the estimate | none | 1 | SET-12 |
| `benefitNeedsCheck` | boolean | Set for both people when an earlier retirement year is kept from Dream bigger or What if?, and on the copy when one is saved as a copy. Cleared when that person’s Social Security estimate is saved. While true, the app asks for an updated estimate, even if the retirement year changes again. A change made in Our plan doesn’t set it | false | 1 | ENJ-11; the field is Added |

## Account

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `id` | id | | created by the app | 1 | Section 10 |
| `name` | text | | filled in by quick start, otherwise required | 1 | SET-18, SEC-02, SEC-05 |
| `owner` | choice | A person's id, or `joint` for cash and taxable only | required | 1 | SET-02 |
| `taxType` | choice | `cash`, `taxable`, `preTax`, `roth`, `hsa` | required | 1 | SET-02 |
| `planType` | choice | `employerPlan`, `government457b`, `ira`. Pre-tax and Roth only | `ira` for Roth accounts and in quick start, otherwise required | 1 | SET-02, section 10, section 8; Roth default Added |
| `leftEmployerAt55OrLater` | boolean | Pre-tax employer plan only | true if `retirementYear` ≥ the owner's `birthYear` + 55 | 1 | SET-02, CAL-14 |
| `balance` | money | A total. Rounded to the nearest $1,000 when saved | required | 1 | SET-02, SEC-07 |
| `stockPercent` | percent | 0 to 100. The rest is bonds. Every account except cash has one; empty for cash. A picked or typed mix is saved as its percentage, so it keeps its number if an admin later changes a preset. A mix still marked estimated follows the current `moderate` preset (SET-03) | the `moderate` preset's `stockPercent` (60), marked estimated until the couple saves its panel, or in quick start picks a preset, types a number or confirms Moderate | 1 | SET-03, SET-18, CAL-36, section 8 |
| `costBasisPercent` | percent | 0 or more. Taxable only. Above 100 is treated as 100 | 50 | 1 | SET-02, CAL-09, section 8 |
| `rothContributions` | money | A total. Roth only | none | 2 | RDY-04 |
| `includeInPlan` | boolean | | true | 1 | SET-02 |
| `setAsideFor` | choice | `none`, `care`, `legacy`, `emergencies` | `none` | 2 | SET-17 |

In quick start, cash and taxable savings are joint. Pre-tax, Roth and HSA savings are split evenly between the two people, one account each. If a total doesn’t split evenly to $1,000, the first person gets the extra $1,000 (section 8). An empty total counts as $0 and makes no account, and at least one total is needed (SET-18). Quick start asks for one mix for each tax type total, picked or typed, and every account made from that total gets it (SET-03).

What if? tries one overall mix. If the couple keeps it, every account except cash is saved with that percentage (SET-03), no longer marked estimated (the mark is Added).

## Goal

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `id` | id | | created by the app | 1 | Section 10 |
| `name` | text | | required | 1 | SET-20 |
| `amount` | money | Each time. At least `goalMinimum` (Assumptions) | required | 1 | SET-20 |
| `label` | choice | `baseline`, `lifestyle` | required | 1 | SET-20 |
| `firstYear` | year | | required | 1 | SET-20 |
| `everyNYears` | integer | 1 to 50. Empty means once | none | 1 | SET-20; range Added |
| `lastYear` | year | Only when repeating. Empty means the plan's last year | none | 1 | SET-20; empty is Added |
| `on` | boolean | False leaves it out of the plan without deleting it | true | 1 | SET-20 |

## Income

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `id` | id | | created by the app | 1 | Section 10 |
| `name` | text | | required | 1 | Section 10 |
| `category` | choice | `partTime`, `pension`, `annuity`, `rent`, `oneTime` | required | 1 | Section 10 |
| `owner` | choice | A person's id, or `joint`. Part-time work, pension and annuity need a person | required | 1 | Section 10, CAL-30; the person rule is Added |
| `amount` | money | Pension and annuity: dollars of its first year. Others: today's dollars | required | 1 | SET-08, SET-09 |
| `firstYear` | year | As entered. Part-time work, rent, pensions and annuities count only from `retirementYear` | required | 1 | SET-08, SET-09, CAL-35; annuities Added |
| `lastYear` | year | Empty means the plan's last year. One-time: same as `firstYear` | none | 1 | SET-09; empty is Added |
| `linkedHome` | ref | A home. Rent only. The rent stops when that home is sold, or in `lastYear` if that is earlier | none | 1 | SET-09, section 10 |
| `cola` | boolean | Pension and annuity only. A cost-of-living adjustment: if true, the amount rises with general inflation, counted from `firstYear`, even if that is before `retirementYear`. If false, it stays the same | false | 1 | SET-08, CAL-02 |
| `taxTreatment` | choice | `ordinary`, `taxFree` | `ordinary` | 1 | SET-09; default Added |
| `survivorSharePercent` | percent | 0 to 100. Pension and annuity only | 50 | 1 | SET-08 |
| `on` | boolean | | true | 1 | SET-09 |

## Home

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `id` | id | | created by the app | 1 | Section 10 |
| `name` | text | | filled in by quick start, otherwise required | 1 | SET-18, section 10 |
| `kind` | choice | `main`, `second`. A rental is `second` | `main` in quick start, otherwise required | 1 | SET-11, section 10; quick start default Added |
| `value` | money | A total, in today’s dollars. Needed if the home counts toward legacy, or with `saleYear` | none | 1 | SET-14, CAL-37; needed with a sale is Added |
| `mortgagePayment` | money | Per month. Does not rise with inflation | 0 | 1 | SET-11 |
| `mortgageLastYear` | year | Needed if there is a payment. Payments stop earlier if the home is sold | none | 1 | SET-11, CAL-34 |
| `saleYear` | year | Empty means no planned sale | none | 1 | SET-11 |
| `loanBalanceToday` | money | One total. Asked whenever there is a mortgage, and needed when a sale is planned and the mortgage is still running. It changes results only for a planned sale | none | 1 | SET-11, CAL-37, section 10; when it is needed is Added |

A couple who rents has no Home record. A change in spending after a sale, such as new rent, is a new phase with its own baseline (SET-11).

The cash a sale brings is calculated, not saved (CAL-37). It uses `value`, `saleYear`, `loanBalanceToday`, the mortgage’s last year, general inflation and `homeSellingCostPercent`. No tax on the gain is taken off in slice 1.

Every Home record is a home the couple owns today. A next home bought with cash is a Goal, and a next home with its own mortgage isn't covered in Release 1 (SET-11). The main home counts toward the legacy only if it is still owned at the end of the plan (SET-14; the end rule is Added).

## LongTermCare

A household has two records, one for each person (SET-13). Care comes in the last `years` years of the plan, so there is no starting age, and it moves when the plan's last year changes (SET-13, CAL-39).

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `person` | ref | A person. No two records name the same one | created with the person | 1 | SET-13, section 10 |
| `on` | boolean | | true for the younger spouse, false for the other. If born the same year, the second person listed counts as younger | 1 | SET-13, section 8; tie Added |
| `careType` | choice | `inHome`, `assistedLiving`, `nursingHomeShared`, `nursingHomePrivate` | `assistedLiving` | 1 | SET-13, section 8 |
| `state` | choice | Two-letter code, 50 states and DC, where they expect care. Empty means the national cost, which is also used where the survey has no figure for the state and type of care | none (national) | 1 | SET-13, section 10 |
| `years` | integer | 1 to 10 | `careYears` in Assumptions (3) | 1 | SET-13, section 8 |
| `ownYearlyCost` | money | Dollars of the start year. Empty means use the survey cost for the type and state, rounded to $1,000 (section 8) | none | 1 | SET-13, section 10 |

The yearly cost is raised by health inflation. Years before `retirementYear` are not counted. If both partners have care, the costs overlap and add up (CAL-39).

## RothPlan

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `bracketToFill` | choice | `12`, `22`, `24` (percent) | required | 2 | CAL-15 |
| `firstYear` | year | As entered. Conversions count only from `retirementYear` | required | 2 | CAL-15 |
| `lastYear` | year | `firstYear` or later | required | 2 | CAL-15 |

## IncomeFloor

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `on` | boolean | | false | Add-on | Section 4 |
| `age` | age | 70 to 90, for the younger spouse | 85 | Add-on | FLR-01 |
| `cover` | choice | `baseline`, `baselineAndLifestyle` | required when on | Add-on | FLR-01 |
| `maxPortfolioPercent` | percent | 0 to 100 | 50 | Add-on | FLR-03 |
| `ownPurchaseAmount` | money | One total. Empty means the app works it out | none | Add-on | FLR-03 |

## Assumptions

One record for the whole app, editable only by an admin (ADM-01, ADM-04). Official figures and survey tables live in `reference-data/`, not here, and are view-only in the app (ADM-02). They are kept as data, separate from the code, one set for each year. A household uses the set for its `startYear`, so older sets are kept. If there is no set for that year yet, the latest one is used, with costs raised by health inflation. They include the health premium and its age scale, Medicare Part B, the life table, long-term care costs by state, and from later slices the tax, subsidy and required withdrawal tables. The app never looks them up live.

The limits in this table are Added, except for `floorAge` (FLR-01). The Assumptions screen marks a value as changed when it differs from the Default column (section 9; comparing with the default is Added).

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `lastChanged` | date | | set when saved | 1 | Section 10 |
| `generalInflation` | percent | 0 to 20 | 3.0 | 1 | Section 8 |
| `healthInflation` | percent | 0 to 20 | 5.0 | 1 | Section 8 |
| `cashReturn` | percent | 0 to 20 | 3.5 | 1 | Section 8 |
| `stockAverageReturn` | percent | −20 to 30. Simple average | 8.38 | 1 | Section 8, CAL-36 |
| `stockVolatility` | percent | 0 or more | 16.5 | 1 | Section 8, CAL-36 |
| `bondAverageReturn` | percent | −20 to 30. Simple average | 5.27 | 1 | Section 8, CAL-36 |
| `bondVolatility` | percent | 0 or more | 5.9 | 1 | Section 8, CAL-36 |
| `stockBondCorrelation` | number | −1 to 1 | 0.2 | 1 | Section 8, CAL-36 |
| `mixPresets` | list | 4 MixPreset records | see MixPreset | 1 | Section 8 |
| `readyOdds` | percent | 0 to 100. It also sets which future is the poor market | 85 | 1 | RDY-01, CAL-27 |
| `closeMargin` | percent | 0 to 100. Points below the limit | 10 | 1 | RDY-01 |
| `horizonChance` | percent | More than 0, up to 100 | 10 | 1 | RDY-02 |
| `minimumHorizonYears` | integer | 1 to 30 | 5 | 1 | RDY-02 |
| `suggestedPhases` | list | 1 to 6 SuggestedPhase records, in date order. An admin can add and remove them | see SuggestedPhase | 1 | Section 8, ADM-01 |
| `patterns` | list | 3 Pattern records, one for each named pattern | see Pattern | 1 | ENJ-02, ADM-01 |
| `goalMinimum` | money | Each time | 20000 | 1 | SET-20, section 8 |
| `homeSellingCostPercent` | percent | 0 to 100. Share of the sale price | 6 | 1 | CAL-37, section 8 |
| `maxWorkingYears` | integer | 0 to 20 | 5 | 1 | SET-19 |
| `entryCheckPercent` | percent | 0 to 100. Share of total investments, cash included, that prompts a question | 10 | 1 | SET-15 |
| `healthCostPriceYear` | year | Price year of the two health presets below | 2027 | 1 | Section 8 |
| `outOfPocketBefore65` | money | Per person | 2500 | 1 | Section 8, ADM-01 |
| `otherHealthFrom65` | money | Per person: supplement, drug plan and out of pocket | 5000 | 1 | Section 8, ADM-01 |
| `careYears` | integer | 1 to 10 | 3 | 1 | SET-13, section 8, ADM-01 |
| `bufferYears` | integer | 1 or more | 4 | 1 | CAL-07, ENJ-09 |
| `raiseOdds` | percent | 0 to 100 | 95 | 3 | GRD-01 |
| `trimOdds` | percent | 0 to 100, and lower than `raiseOdds` | 60 | 3 | GRD-01 |
| `survivorSpending` | percent | 0 to 100 | 75 | 3 | RDY-03, CAL-30 |
| `survivorCheckYears` | integer | 1 to 50. Years from now until the first death | 10 | 3 | RDY-03 |
| `floorAge` | age | 70 to 90 | 85 | Add-on | Section 8 |
| `floorMaxPortfolioPercent` | percent | 0 to 100 | 50 | Add-on | Section 8 |
| `annuityPayouts` | list | Yearly rate as a percent, more than 0, for each age from 70 to 90 | 80: 9.8; 85: 12.2; others come from section 14 | Add-on | Section 8 |

The entry limits for ages (50 to 64) and the age gap (3 years) are fixed rules, because ADM-01 doesn't list them as settings.

Preset and survey costs are raised by health inflation from their price year to the start year (section 8).

## MixPreset

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `key` | choice | `conservative`, `balanced`, `moderate`, `aggressive` | required | 1 | SET-03 |
| `stockPercent` | percent | 0 to 100. Bonds are the rest | 30, 50, 60, 80 | 1 | Section 8; range Added |

The household's overall mix, its average return, volatility and long-term return are calculated, not saved (CAL-36).

## SuggestedPhase

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `name` | text | | Active years, Slower years, Later years | 1 | Section 8 |
| `lastAge` | age | The older person's age in the phase's last year. Higher than the phase before. Empty for the last phase only | 74, 84, none | 1 | SET-06, section 8 |

## Pattern

| Field | Type | Allowed values | Default for `funAndComfort`, `funFirst`, `even` | Slice | Basis |
|---|---|---|---|---|---|
| `key` | choice | `funAndComfort`, `funFirst`, `even` | required | 1 | ENJ-02 |
| `firstShare` | percent | 0 to 100. The first phase | 100, 100, 100 | 1 | Section 4, CAL-23 |
| `middleShare` | percent | 0 to 100. Every phase in between | 50, 50, 100 | 1 | Section 4, CAL-23 |
| `lastShare` | percent | 0 to 100. The last phase | 50, 0, 100 | 1 | Section 4, CAL-23 |

## YearlyRow

One row per plan year, for one market at a time: average, poor or strong (ENJ-07, CAL-27). Calculated each time and not saved (Added). Amounts are US dollars in that year's dollars, 0 or more unless the table says they can be below 0. They are full-precision numbers, not the whole-dollar `money` type; the screen converts and rounds them (ENJ-08, SEC-07). "By" fields hold one number for each choice.

Spending is the plan as the couple entered it (ENJ-04). The screen shows the columns of section 9. The CSV download also has `startBalance`, `netCashFlow` and `growth`, so every row can be checked (ENJ-04, CAL-38). The CSV download is in whole dollars, and every row still adds up.

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `year` | year | | calculated | 1 | Section 9 |
| `ages` | list | One age for each person | calculated | 1 | Section 9 |
| `status` | choice | `working`, `retired` | calculated | 1 | Section 9, CAL-35 |
| `incomeBySource` | list | Money in, by source: Social Security, pension or annuity, part-time work, rent, one-time money, home sale. Withdrawals are never money in | calculated | 1 | ENJ-04, ENJ-05, section 9 |
| `totalMoneyIn` | number | The sum of `incomeBySource` | calculated | 1 | Section 9 |
| `spendingByLabel` | list | By `baseline` and `lifestyle`. Baseline includes the mortgage and care. Goals and health costs are left out, because they have their own fields | calculated | 1 | ENJ-04, section 9 |
| `healthCost` | number | | calculated | 1 | ENJ-04 |
| `goals` | number | Baseline and lifestyle goals together | calculated | 1 | ENJ-04, section 9 |
| `totalMoneyOut` | number | `spendingByLabel`, `healthCost` and `goals` together, plus `federalTax` and `stateTax` from slice 2. Also the planned spending line on the main chart | calculated | 1 | Section 9, ENJ-05 |
| `netCashFlow` | number | `totalMoneyIn` − `totalMoneyOut`. Can be below 0. In the CSV download only | calculated | 1 | ENJ-04, CAL-38 |
| `withdrawal` | number | Money taken from savings in the year, as a positive number. 0, shown as blank, when money in is higher than money out; the difference is added to savings | calculated | 1 | CAL-38, section 9 |
| `withdrawalRate` | percent | `withdrawal` ÷ `startBalance`. Empty in a working year | calculated | 1 | CAL-28, section 9 |
| `notCovered` | number | Spending that savings couldn't pay. 0 until they have run out | calculated | 1 | Section 9, CAL-38 |
| `startBalance` | number | The `endBalance` of the year before; in the first year, the starting balances | calculated | 1 | CAL-38 |
| `growth` | number | Can be below 0. Takes up any rounding difference, so that start + net cash flow + not covered + growth = end. In today's dollars it is growth after inflation | calculated | 1 | CAL-38 |
| `endBalance` | number | At the end of the year, before tax | calculated | 1 | ENJ-04, CAL-38 |
| `balancesByTaxType` | list | By `taxType`, at the end of the year. They add up to `endBalance` | calculated | 1 | Section 9 |
| `withdrawalsBySource` | list | By `taxType`. They add up to `withdrawal` | calculated | 1 | Section 9, ENJ-05 |
| `federalTax` | number | | calculated | 2 | CAL-10 |
| `stateTax` | number | | calculated | 2 | CAL-12 |
| `requiredWithdrawals` | number | | calculated | 2 | CAL-13 |
| `rothConversion` | number | | calculated | 2 | CAL-15 |
| `totalAfterTax` | number | An estimate | calculated | 2 | ENJ-04 |

The main chart’s spending line is `totalMoneyOut`, its savings line is `endBalance`, and its hatched part is `notCovered`. Its phases and major events come from the household, not the row (ENJ-05).

These are also calculated and not saved: the result, the success rate, the odds for baseline alone (“essentials”), room left, each market’s steady return, and the year savings run out (RDY-01, ENJ-11, RDY-07, CAL-21, CAL-27). Changes tried in Dream bigger or What if? are not saved until the couple keeps them or saves a copy (CMP-05). Their results are worked out when the couple presses “Run simulations” (ENJ-11, CMP-01), and the result bar keeps showing the saved plan (NAV-04).

## Rules across records

- A household has 1 to 6 phases, and only the last has no `lastYear` (SET-06).
- A household has exactly two LongTermCare records, one for each person (SET-13).
- A chosen last year is kept when the couple updates their balances. If it is then less than `minimumHorizonYears` ahead, the calculation uses the minimum (RDY-02, CAL-22).
- The age, age-gap and earliest claiming age limits are checked only when a household is created, not when it is updated later (SET-01, SET-07). The retirement year limit always applies, on create and update (SET-19).
- Care years before `retirementYear` are not counted (CAL-39).
- From slice 3 (GRD-08), when the couple comes back in a later year and updates their balances, `startYear` moves forward and the app offers to raise saved amounts, each by its own inflation type in CAL-02. Mortgage payments, pensions and annuities are not raised (CAL-34). Until then, changing a balance doesn't move `startYear`.
- A loan balance is never raised. From slice 3, the app asks for it again when the couple updates their balances (SET-11).
- Changing `retirementYear` moves the first and last years of part-time work by the same number of years, in either direction. No other date changes. The calculation starts rent, Social Security, pensions, annuities and Roth conversions on the date entered or in `retirementYear`, whichever is later (SET-19, SET-07, CAL-35, CAL-15; annuities Added). An earlier year chosen in Dream bigger follows the same rules. Keeping it saves it as `retirementYear`, which is then the latest year Dream bigger offers, and sets `benefitNeedsCheck` for both people (ENJ-11).
- Test households 5, 6 and 7 in PRD section 12 skip the entry limits and go straight to the calculation.
- Deleting a household deletes every record in it (SEC-08).
- Every `ref` must point to a record in the same household. A record in use can't be deleted until the records pointing to it change (Added).
- A last year can't come before its first year (Added).
- Entry warnings never block saving (SET-15). The limits in these tables do (Added).
