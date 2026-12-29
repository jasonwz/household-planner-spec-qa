# Open questions

Questions about unclear or contradictory parts of the PRD (version 1.10). A person answers them. Suggestions are only suggestions until then. Q-01 to Q-52 are closed. Numbers are not reused.

Neither question would change a field in the data model.

## For the slice 1 rules

**Q-53. What if someone started Social Security before the retirement year?** SET-07 replaces a claiming age before retirement with the age in the retirement year. For someone already receiving a reduced benefit, that would wrongly raise it.
*Suggestion:* keep the reduction for the age they started, and count the benefit only from the retirement year.

## For the slice 2 rules

**Q-54. What happens to Roth conversion years before retirement?** CAL-15 allows conversions only in retirement years. SET-19 keeps every date except part-time work when the retirement year moves, so a saved conversion could then fall too early.
*Suggestion:* treat it like rent. Keep what the couple entered, and convert only from the retirement year.
