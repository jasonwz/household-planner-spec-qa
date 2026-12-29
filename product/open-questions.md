# Open questions

Questions about unclear or contradictory parts of the PRD (version 1.5). A person answers them. Suggestions are only suggestions until then. Q-01 to Q-28 were about version 1.4 and are closed. Numbers are not reused.

## A. Needed before the slice 1 specs, most important first

**Q-29. What single yearly amount describes a phase?** ENJ-01 shows one level for the whole phase, including all spending except tax. But the mortgage ends, health costs drop at 65, care starts at 85 and large expenses come and go, so spending differs every year. This sets the main number on Home.
*Suggestion:* the average over the phase's years, in today's dollars, with large expenses listed beside it.

**Q-30. What do we show a couple who isn't Ready?** Freedom income is then $0 (ENJ-01), so "You could plan for" would repeat a plan that just failed the test. The sample couple is one of these: section 3 shows them as Close, 78%, if they stop now. RDY-05, the smallest fix, only arrives in slice 3. Sections 4 and 5 also call the couple with $38,000 of extra the "sample couple," but they are a different couple.
*Suggestion:* replace the amount with the odds and "See what waiting would change," linked to What if?

**Q-31. What moves when the retirement year moves?** This is the slice 1 demo. The PRD saves income years as calendar years, so "the first 3 years" of consulting would start before the new retirement year, which SET-09 doesn't allow. A claiming age can also fall before it (SET-07).
*Suggestion:* part-time work moves with retirement and keeps its length. Rent that would start too early starts at retirement. A claiming age that is too early rises to the retirement year. Show each change to the couple.

**Q-32. What happens to dollar amounts when the start year moves?** CAL-34 moves it when balances are updated. Amounts saved in the old year's dollars would then be read as the new year's dollars, and slowly lose value.
*Suggestion:* raise them by the assumed inflation, mark them "estimated," and ask the couple to confirm.

**Q-33. Which year do the entry limits use?** SET-01 checks ages in the year the household is created. From October, the plan starts the next year (CAL-34), so someone aged 64 at creation can be 65 in the plan's first year. "Up to 5 years ahead" has the same problem.
*Suggestion:* use the plan's start year for all limits.

**Q-34. Does home sale money arrive in time to buy the next home?** In working years, CAL-35 pays large expenses before adding sale money. A couple who sells and makes a down payment in the same year would drain other accounts first, perhaps even pre-tax money.
*Suggestion:* add income and sale money first.

**Q-35. When does a home start and stop affecting the plan?**
- "Up to two owned at a time" (section 10) can't be checked, because no field says when a later home is bought.
- SET-11 doesn't say if the baseline change starts in the sale year or the year after.

*Suggestion:* add an optional "first year owned," and start the change in the sale year, when the mortgage stops.

**Q-36. How is income linked to a home sale or a death?** Section 10 says income can end with either, but lists no field for it, and says the app saves the year. If the sale year later changes, a saved year would be wrong. A pension already has a survivor share.
*Suggestion:* save a link to the home (in the draft). Treat the owner's death as the end of part-time work, only in the survivor check.

**Q-37. How are plans added from freedom income tested?**
- Does the Ready result cover the original plan, or the plan with the additions (ENJ-11)?
- Can the couple add more than the room left?
- Can an added large expense be labeled baseline? It would then never be cut, but section 5 treats it as extra.

*Suggestion:* Ready covers the original plan, additions can't go past the room left, and they are always lifestyle.

**Q-38. Can working longer lower the odds?** Section 12 says never. But CAL-35 leaves out pensions and Social Security in working years. A couple whose pension is larger than their spending loses that surplus for each extra year.
*Suggestion:* apply the rule only when income doesn't exceed spending in the years being compared.

**Q-39. What happens to HSA money that health costs don't use?** CAL-07 uses it for health costs only. If every other account is empty, is the plan short while the HSA still has money?
*Suggestion:* from 65, use it last for any spending.

**Q-40. Which year are the preset costs from?** Health costs are in 2027 dollars. Care costs are 2025 figures but labeled "today's dollars." Neither says how it reaches a later start year.
*Suggestion:* save a price year with each preset, and raise it to the start year by health inflation.

**Q-41. What does someone already receiving Social Security enter?** SET-07 asks for the age they started, but still needs the benefit at 67. They are more likely to know what they receive now.
*Suggestion:* let them enter the current amount, and work back to the benefit at 67.

**Q-42. What if only the last phase is left?** A saved plan can be updated at any age (GRD-08). With "Fun first," the last phase gets 0% of the extra, so CAL-23 has no answer.
*Suggestion:* when only the last phase is left, give it 100%.

**Q-43. Smaller points:**
- **Yearly table:** health costs and large expenses have their own columns but are also baseline or lifestyle. Mortgage and care have none. *Suggestion:* put mortgage and care under baseline, and count nothing twice.
- **Working years in the table:** ENJ-04 shows only growth and large expenses, but CAL-35 also adds one-time income and home sales. *Suggestion:* show those too.
- **"On track" wording (RDY-01):** has a couple whose retirement year is the start year "already retired"? *Suggestion:* no, only if it is earlier.
- **Monthly view (ENJ-08):** does it divide balances and large expenses by 12? *Suggestion:* no.
- **Account plan type:** SET-02 marks pre-tax accounts as employer plan or IRA. Section 10 adds 457(b) plans and Roth accounts. The draft follows section 10.
- **Sample households (SET-16):** which ones besides Alex and Sam?

## B. Needed before later slices

**Q-44. Does money set aside for legacy meet the legacy goal? (slice 2)** SET-17 leaves it out of the readiness tests, but test (a) includes the legacy. Nothing says when emergency money is used, either.
*Suggestion:* it counts toward the legacy amount only. Emergency money is never used in the simulation.

**Q-45. What can change in the survivor check? (slice 3)** RDY-03 uses 10 years "by default," but neither section 10 nor ADM-01 has a field for it. It also doesn't say whether the 75% applies to the mortgage and large expenses.
*Suggestion:* make it an app-wide setting. Apply the 75% only to the yearly baseline and lifestyle.
