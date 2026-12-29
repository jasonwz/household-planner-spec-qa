# Data model

**Status:** Draft, not approved. Based on PRD version 1.4, section 10.

This lists what the app saves for Release 1, and the yearly row it calculates. Backlog features have no fields here.

## How to read the tables

- **Default:** `required` means the couple must enter it. `none` means it can stay empty.
- **Slice:** the first slice that needs the field. Leave a field out until then. `Add-on` is the income floor.
- **Basis:** where the entry comes from. **Proposed** means the PRD doesn't say, and a person must approve it. **Q-01** and similar point to [open-questions.md](../product/open-questions.md); those entries may change.

## Types and units

| Type | Meaning |
|---|---|
| id | Text created by the app. Never shown |
| text | 1 to 60 characters. No Social Security numbers, account numbers or bank names (SEC-02) |
| money | Whole US dollars, 0 or more, in today's dollars unless stated |
| percent | Percentage points: 3.5 means 3.5% |
| year | Four-digit calendar year |
| age | Whole years: calendar year − birth year (Q-05) |
| integer, boolean, date | As usual. Dates are YYYY-MM-DD |
| choice | One of the listed values |
| ref | The id of another record in the same household |
| list, record | Defined in its own table |

Units and field names are Proposed.

## Household

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `id` | id | | created by the app | 1 | Section 10 |
| `version` | integer | 1 or more. Version of the saved format, used for upgrades | 1 | 1 | Section 11 |
| `name` | text | A nickname | required | 1 | SEC-03, SEC-05 |
| `lastUpdated` | date | | set when saved | 1 | Section 9, Q-13 |
| `planStartYear` | year | | year of the last balance update | 1 | Q-01 |
| `state` | choice | Two-letter code, 50 states and DC | none | 1 | Section 10, Q-10 |
| `stateTaxRate` | percent | 0 to 15 | 0 | 2 | CAL-12; range Proposed |
| `investmentMix` | choice | `conservative`, `balanced`, `moderate`, `aggressive` | none | 1 | SET-03, Q-10 |
| `legacyAmount` | money | | 0 | 1 | SET-14; default Q-10 |
| `homeCountsTowardLegacy` | boolean | | false | 1 | SET-14, Q-08 |
| `phases` | list | Exactly 3 Phase records, in order | see Phase | 1 | SET-06, Q-03 |
| `pattern` | choice | `funAndComfort`, `funFirst`, `even`, `custom` | `funAndComfort` | 1 | ENJ-02; `custom` is Q-13 |
| `extraHorizonYears` | integer | 0 to 20 | 0 | 1 | RDY-02; range Proposed |
| `ownHealthCostBefore65` | money | Per person, per year. Empty means use the estimate | none | 1 | SET-12, Q-09 |
| `ownHealthCostFrom65` | money | Per person, per year. Empty means use the estimate | none | 1 | SET-12, Q-09 |
| `incomeTwoYearsBefore` | money | Couple's income in `planStartYear` − 2 | none | 2 | SET-07, CAL-19 |
| `incomeOneYearBefore` | money | Couple's income in `planStartYear` − 1 | none | 2 | SET-07, CAL-19 |
| `people` | list | Exactly 2 Person records | required | 1 | SET-01 |
| `accounts` | list | Account records | empty | 1 | SET-02 |
| `items` | list | Item records | empty | 1 | SET-04 |
| `homes` | list | 0 to 2 Home records, at most one `main` | empty | 1 | SET-11 |
| `longTermCare` | record | One LongTermCare record | see LongTermCare | 1 | SET-13 |
| `incomeFloor` | record | One IncomeFloor record | none | Add-on | FLR-01, Q-14 |
| `rothPlan` | record | One RothPlan record | none | 2 | CAL-15 |
| `estimatedFields` | list | Paths of fields still using a default, such as `people[0].claimingAgeMonths` | set by the app | 1 | SET-18, Q-13 |

## Phase

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `name` | text | | Active years, Slower years, Later years | 1 | Section 1 |
| `endYear` | year | Last year of the phase. Empty for the third phase only | none | 1 | SET-06, Q-03 |
| `lifestylePercent` | percent | 0 to 200. The first phase is always 100 | 100, 80, 70 | 1 | SET-06, section 8; range Proposed |
| `shareOfExtra` | percent | 0 to 100 | 100, 50, 50 | 1 | ENJ-02, section 8 |

A phase starts the year after the previous one ends. The first starts in `planStartYear` (Q-02).

## Person

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `id` | id | | created by the app | 1 | Section 10 |
| `nickname` | text | | required | 1 | SET-01, SEC-05 |
| `birthYear` | year | Age 18 to 110 in `planStartYear` | required | 1 | SET-01; range Proposed |
| `retirementYear` | year | Past years allowed | required | 1 | SET-01 |
| `lifeTable` | choice | `male`, `female`, `average` | `average` | 1 | SET-01; default Q-10, Q-19 |
| `benefitAtFullRetirementAge` | money | Per month. 0 if none | required | 1 | SET-07, Q-07 |
| `claimingAgeMonths` | integer | 744 to 840 (age 62 to 70) | none | 1 | SET-07, Q-05, Q-10 |
| `currentBenefit` | money | Per month. Filled in only if already claiming | none | 1 | SET-07, Q-07 |

Full retirement age comes from the birth year and is not saved.

## Account

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `id` | id | | created by the app | 1 | Section 10 |
| `name` | text | | required | 1 | SEC-02, SEC-05 |
| `owner` | choice | A person's id, or `joint` for cash and taxable | required | 1 | SET-02, Q-11 |
| `taxType` | choice | `cash`, `taxable`, `preTax`, `roth`, `hsa` | required | 1 | SET-02 |
| `planType` | choice | `employerPlan`, `ira`. Pre-tax only | required | 1 | SET-02 |
| `leftEmployerAt55OrLater` | boolean | Employer plan only | true if owner's `retirementYear` ≥ `birthYear` + 55 | 1 | SET-02, CAL-14 |
| `balance` | money | Rounded to the nearest $1,000 when saved | required | 1 | SET-02, SEC-07 |
| `costBasisPercent` | percent | 0 to 100. Taxable only | none | 1 | SET-02, Q-10, Q-28 |
| `includeInPlan` | boolean | | true | 1 | SET-02 |
| `setAsideFor` | choice | `none`, `care`, `legacy`, `emergencies` | `none` | 2 | SET-17 |

## Item

Income, spending and savings share one list.

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `id` | id | | created by the app | 1 | Section 10 |
| `name` | text | | required | 1 | SET-04 |
| `type` | choice | `income`, `spending`, `savings` | required | 1 | Section 10 |
| `category` | choice | Spending: `housing`, `food`, `transport`, `travel`, `health`, `care`, `insurance`, `gifts`, `education`, `other`. Income: `work`, `partTime`, `pension`, `annuity`, `rent`, `oneTime`. Empty for savings | required | 1 | Section 10 |
| `label` | choice | `baseline`, `lifestyle`. Spending only | required | 1 | SET-04 |
| `paidFromFreedomIncome` | boolean | Lifestyle only | false | 1 | ENJ-11, Q-15 |
| `owner` | choice | A person's id, or `joint`. Savings, work, pension and annuity need a person | `joint` | 1 | Section 10; `joint` is Q-11 |
| `amount` | money | For one payment, at the frequency below | required | 1 | SET-04, Q-06 |
| `frequency` | choice | `monthly`, `yearly`, `once`, `everyNYears` | `yearly` | 1 | SET-04; default Proposed |
| `everyNYears` | integer | 2 to 50. Only with `everyNYears` | none | 1 | SET-04; range Proposed |
| `start` | record | TimePoint. Empty means the plan's first year | none | 1 | Section 10 |
| `end` | record | TimePoint. Empty means the plan's last year. Not used with `once` | none | 1 | Section 10, Q-04 |
| `phaseAmounts` | list | 3 money values, one per phase. Lifestyle only. Replaces `amount` and the phase percentages | none | 1 | SET-06 |
| `inflationType` | choice | `general`, `health`, `custom`, `none` | `general` | 1 | CAL-02; default Q-10 |
| `customInflation` | percent | −5 to 15. Only with `custom` | none | 1 | CAL-02; range Proposed |
| `taxTreatment` | choice | `ordinary`, `taxFree`. Income only | `ordinary` | 2 | Section 10, Q-12 |
| `survivorSharePercent` | percent | 0 to 100. Pension and annuity only | none | 3 | SET-08, CAL-30, Q-10 |
| `savingsAccount` | ref | An account. Savings only | required | 1 | SET-10 |
| `on` | boolean | | true | 1 | SET-04, SET-09 |

A pension with no yearly increase uses `inflationType` `none`; one with a fixed increase uses `custom`.

## TimePoint

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `kind` | choice | `year`, `age`, `retirement`, `homeSale`, `death` | required | 1 | Section 10. `death` is used from slice 3 |
| `year` | year | Only with `year` | none | 1 | Section 10 |
| `age` | age | 18 to 120. Only with `age` | none | 1 | Section 10; range Proposed |
| `person` | ref | A person. Needed with `age`, `retirement` and `death` | none | 1 | Proposed |
| `home` | ref | A home. Needed with `homeSale` | none | 1 | Proposed |

## Home

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `id` | id | | created by the app | 1 | Section 10 |
| `name` | text | | required | 1 | Section 10 |
| `kind` | choice | `main`, `second`. A rental is `second` | required | 1 | SET-11, Q-08 |
| `value` | money | | none | 1 | Section 10, Q-08 |
| `mortgagePayment` | money | Per month. Does not rise with inflation | 0 | 1 | SET-11; unit Q-08 |
| `mortgageEndYear` | year | Needed if there is a payment | none | 1 | SET-11, Q-04 |
| `saleYear` | year | Empty means no planned sale | none | 1 | SET-11 |
| `netCashFromSale` | money | After costs, taxes and paying off the mortgage. Needed with `saleYear` | none | 1 | SET-11; dollars Q-08 |

Couples who rent have no Home record. Their rent is a housing item.

## LongTermCare

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `on` | boolean | | true | 1 | SET-13, Q-10 |
| `careType` | choice | `inHome`, `assistedLiving`, `nursingHomeShared`, `nursingHomePrivate` | none | 1 | SET-13, section 8, Q-10 |
| `state` | choice | Two-letter code, 50 states and DC | the household's `state` | 1 | SET-13; default Proposed |
| `person` | ref | A person | none | 1 | SET-13, Q-10 |
| `startAge` | age | Current age to 110 | 85 | 1 | Section 8; range Proposed |
| `years` | integer | 1 to 20 | 3 | 1 | Section 8; range Proposed |
| `ownYearlyCost` | money | Per year. Empty means use the survey figure | none | 1 | Section 10 |

## IncomeFloor

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `on` | boolean | | false | Add-on | Section 4 |
| `age` | age | 70 to 90 | 85 | Add-on | FLR-01, Q-26 |
| `cover` | choice | `baseline`, `baselineAndLifestyle` | none | Add-on | FLR-01, Q-10 |
| `maxPortfolioPercent` | percent | 0 to 100 | 50 | Add-on | FLR-03 |
| `ownPurchaseAmount` | money | Empty means the app works it out | none | Add-on | FLR-03 |

## RothPlan

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `bracketToFill` | choice | `12`, `22`, `24` (percent) | required | 2 | CAL-15 |
| `firstYear` | year | `planStartYear` or later | required | 2 | CAL-15 |
| `lastYear` | year | `firstYear` or later | required | 2 | CAL-15 |

## Assumptions

One record for the whole app, editable only by an admin (ADM-01, ADM-04). Official figures live in `reference-data/`, not here (ADM-02).

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `lastChanged` | date | | set when saved | 1 | Section 10 |
| `generalInflation` | percent | | 3.0 | 1 | Section 8 |
| `healthInflation` | percent | | 5.0 | 1 | Section 8 |
| `cashReturn` | percent | | 3.5 | 1 | Section 8 |
| `mixPresets` | list | 4 MixPreset records | see MixPreset | 1 | Section 8 |
| `readyFullPlanOdds` | percent | | 85 | 1 | RDY-01 |
| `readyBaselineOdds` | percent | | 95 | 1 | RDY-01 |
| `closeMargin` | percent | Points below each limit | 10 | 1 | RDY-01 |
| `horizonChance` | percent | | 10 | 1 | RDY-02 |
| `minimumHorizonYears` | integer | | 5 | 1 | RDY-02 |
| `lifestylePercents` | list | 3 percents, one per phase | 100, 80, 70 | 1 | Section 8 |
| `patterns` | list | 3 percents for each named pattern | `funAndComfort` 100, 50, 50; `funFirst` 100, 50, 0; `even` 100, 100, 100 | 1 | ENJ-02 |
| `careCosts` | list | Yearly money for each care type: national, and by state | national: 80000, 74000, 115000, 130000, in the order of `careType` | 1 | Section 8, Q-24 |
| `careStartAge` | age | | 85 | 1 | Section 8 |
| `careYears` | integer | | 3 | 1 | Section 8 |
| `bufferYears` | integer | | 4 | 1 | CAL-07, ENJ-09 |
| `raiseOdds` | percent | | 95 | 3 | GRD-01 |
| `trimOdds` | percent | | 60 | 3 | GRD-01 |
| `survivorSpending` | percent | | 75 | 3 | RDY-03 |
| `floorAge` | age | 70 to 90 | 85 | Add-on | Section 8 |
| `floorMaxPortfolioPercent` | percent | | 50 | Add-on | Section 8 |
| `annuityPayouts` | list | Yearly rate as a percent, for each age from 70 to 90 | 80: 9.8; 85: 12.2; others not in the PRD | Add-on | Sections 8 and 14 |

## MixPreset

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `key` | choice | `conservative`, `balanced`, `moderate`, `aggressive` | required | 1 | SET-03 |
| `stockPercent` | percent | Bonds are the rest | 30, 50, 60, 80 | 1 | Section 8 |
| `longTermReturn` | percent | | 6.0, 6.4, 6.6, 6.9 | 1 | Section 8, Q-17 |
| `simpleAverageReturn` | percent | Used in the simulation | 6.2, 6.8, 7.1, 7.8 | 1 | Section 8 |
| `volatility` | percent | | 7.1, 9.3, 10.6, 13.5 | 1 | Section 8 |

## YearlyRow

One row per plan year. Calculated each time and not saved (Proposed). Values keep full precision and are in that year's dollars; the screen converts and rounds them (ENJ-08, SEC-07). "By" fields hold one value for each choice.

| Field | Type | Allowed values | Default | Slice | Basis |
|---|---|---|---|---|---|
| `year` | year | | calculated | 1 | Section 9 |
| `ages` | list | One age for each person | calculated | 1 | Section 9 |
| `incomeBySource` | list | By source: Social Security, each income category, net cash from home sales | calculated | 1 | ENJ-04; home sales Proposed |
| `requiredWithdrawals` | money | | calculated | 2 | CAL-13 |
| `rothConversion` | money | | calculated | 2 | CAL-15 |
| `spendingByLabel` | list | By `baseline` and `lifestyle` | calculated | 1 | ENJ-04, Q-16 |
| `healthCost` | money | | calculated | 1 | ENJ-04 |
| `federalTax` | money | | calculated | 2 | CAL-10 |
| `stateTax` | money | | calculated | 2 | CAL-12 |
| `totalWithdrawals` | money | | calculated | 1 | ENJ-04 |
| `moneyAddedBack` | money | | calculated | 1 | CAL-06 |
| `withdrawalRate` | percent | | calculated | 3 | CAL-28, Q-22 |
| `balancesByTaxType` | list | By `taxType`, at the end of the year | calculated | 1 | ENJ-04; year end Proposed |
| `totalBeforeTax` | money | | calculated | 1 | ENJ-04 |
| `totalAfterTax` | money | | calculated | 2 | ENJ-04, Q-22 |
| `shortfall` | money | 0 when everything is paid | calculated | 1 | ENJ-04 |

## Rules across records

- Deleting a household deletes every record in it (SEC-08).
- Every `ref` must point to a record in the same household. A person, account or home that is in use can't be deleted until the items pointing to it change (Proposed).
- `end` can't come before `start` (Proposed).
- Entry warnings never block saving (SET-15). The limits in these tables do (Proposed).
