# Open questions

Questions about unclear or contradictory parts of the PRD (version 1.8). A person answers them. Suggestions are only suggestions until then. Q-01 to Q-45 are closed. Numbers are not reused.

None of these would change a field in the data model.

## For the slice 1 rules

**Q-46. How much of a couple's own health cost can HSA money pay?** CAL-07 excludes premiums before 65 and the supplement premium from 65. A couple who enters their own yearly amount (SET-12) gives one number, with no split. CAL-07 also doesn't say whose age counts when one spouse owns the HSA.
*Suggestion:* before 65, HSA money pays up to the preset out-of-pocket amount. From 65, it pays all but the preset supplement amount. Use each person's age for their own costs, and the owner's age for other spending.

**Q-47. How do the entry checks work?** SET-15 doesn't say what counts as "one year of spending," or how the app knows that the totals "leave no room for home repairs."
*Suggestion:* one year of spending is baseline plus lifestyle. Leave home repairs to the "Did you include?" reminder (SET-05).

**Q-48. Do dates move back?** If the retirement year moves later and then earlier again, SET-19 doesn't say whether raised claiming ages and rent dates return. It also doesn't cover rent that would end before the new retirement year.
*Suggestion:* they don't move back, since the app lists what moved. Rent that would end before retirement is left out, and the app says so.

**Q-49. Which inflation raises saved amounts at an update?** CAL-34 says "by inflation."
*Suggestion:* the same type each amount already uses in CAL-02.

## For the slice 1 screens

**Q-50. Which amounts are listed under the level while the couple still works?** ENJ-01 lists the mortgage, health costs and other items "with this year's amounts," but in working years the plan pays only for large expenses.
*Suggestion:* show the first retirement year's amounts.

**Q-51. What does the monthly view do outside the yearly table?** ENJ-08 applies it to "every number and chart." In the yearly table, balances and large expenses are not divided by 12.
*Suggestion:* do the same everywhere.

## For later slices

**Q-52. Set-aside and survivor details**
- **Emergencies (slice 2):** SET-17 doesn't say when emergency money is used. *Suggestion:* never in the simulation.
- **Survivor (slice 3):** CAL-30 doesn't say whether the 75% applies to the mortgage and large expenses. *Suggestion:* no, only to the yearly baseline and lifestyle.
