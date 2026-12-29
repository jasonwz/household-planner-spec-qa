# Open questions

Questions about unclear or wrong parts of the PRD (version 1.4). A person answers them. Suggestions are only suggestions until then.

## A. Needed to finish the data model

**Q-01. When does a plan start?** CAL-02 counts years from "today," but the PRD never defines year 0, and section 10 has no field for it. A plan saved in one year and opened in the next would shift.
*Suggestion:* save a start year. It moves forward only when the couple updates their balances.

**Q-02. What happens before both people retire?** SET-01 allows different or future retirement dates. The budget describes retirement, "pre-retirement budget" is in the backlog, and quick start (SET-18) never asks for a salary. While someone still works, does the portfolio pay the full budget, or do wages cover it? CAL-16 also charges a health premium to someone still covered at work. And does the first phase start now or at the first retirement?
*Suggestion:* until both retire, wages cover spending and only savings (SET-10) change the portfolio, unless the couple enters work income. Each person's health cost starts when they retire. The first phase starts at the first retirement.

**Q-03. How do phases work for older couples?** SET-06 says dates are suggested but gives no rule. The examples suggest 75 and 85, without saying whose age. Lifestyle is a percentage of the first phase, but a couple aged 95 is already in the third, so an entry of today's spending would be cut to 70%. With "Fun first," their share of the extra is 0%, so CAL-23 has no answer.
*Suggestion:* use the older spouse's age, skip phases already over, and treat the current phase as 100% for both lifestyle and extra.

**Q-04. Is the end year included?** The car in SET-04 is still bought at its end age, 84. But SET-11 stops items from the sale year on, CAL-02 stops the mortgage "at" its end year, and "Golf ends in 2045" (SET-06) falls in the first year of the next phase.
*Suggestion:* include the end year everywhere, except that a home sale or retirement stops things from that year on.

**Q-05. How are part-years handled?** Only birth years are saved, yet claiming age is in months, and 59½ and Medicare at 65 depend on a birth month.
*Suggestion:* use whole years, with age = year − birth year, and limit claiming ages to whole years. The alternative is to ask for a birth month.

**Q-06. Which amount is entered for lifestyle that starts later?** Under CAL-03, a $50,000 trip planned in the second phase would become $40,000.
*Suggestion:* phase percentages apply only to repeating items that start in the first phase.

**Q-07. What is asked of someone already claiming Social Security?** SET-07 asks only for the current amount. CAL-05 also needs their full-retirement-age benefit to work out the other spouse's benefit.
*Suggestion:* also ask for the claiming age and work back to the full benefit, and ask whether the current amount includes a spousal benefit.

**Q-08. Homes.** The PRD doesn't say:
- whether the mortgage payment is monthly or yearly
- whether net cash from a sale is in today's or sale-year dollars
- how the home's value grows, whether an unpaid mortgage is subtracted, or whether a second home counts, when homes count toward legacy
- whether a rental is its own type; SET-11 names it, but section 10 lists only main and second

*Suggestion:* monthly; today's dollars; value grows with general inflation, minus any mortgage left, main home only; a rental is a second home with a rent item.

**Q-09. What does "own health cost" cover?** Section 10 has one amount before 65 and one from 65. It doesn't say per person or per couple, or monthly or yearly.
*Suggestion:* per person, per year.

**Q-10. Which defaults apply?** SET-18 fills the rest with defaults, but these have none in the PRD: investment mix, life table, claiming age, state, legacy, cost basis, item inflation, survivor share, care type, which spouse needs care, and what an income floor covers. SET-13 implies care is on by default but doesn't say so. Also, "10 inputs" becomes 13 if savings are split into all five tax types.
*Suggestion:* Moderate; average; full retirement age; no state (national figures); $0; no default cost basis, so quick start asks for it; general inflation; 50%; care on, assisted living, for the younger spouse; baseline.

**Q-11. Can accounts and items be joint?** SET-02 lists accounts "by owner," and section 10 has no joint option. Quick start doesn't ask who owns the savings, but required withdrawals and early access depend on it.
*Suggestion:* allow joint for cash, taxable and shared items. In quick start, split pre-tax savings evenly and mark them estimated.

**Q-12. What are the tax treatments?** Section 10 has the field but no values. CAL-17 and CAL-19 also count tax-exempt interest, which nothing records.
*Suggestion:* ordinary or tax-free, with tax-exempt interest counted as zero in Release 1.

**Q-13. Are these missing from section 10?** Other sections need them:
- last updated date (section 9) and marks for estimated fields (SET-18): added to the draft
- a "custom" pattern once the slider moves (ENJ-02): added to the draft
- Setup progress ("progress is saved," section 9): not added
- the adjusted version in What if? (CMP-01), if it must survive closing the page: not added

*Suggestion:* keep the first three. Work out progress from the fields filled in, and don't save the adjusted version until the couple chooses to.

**Q-14. Is the income floor part of Release 1?** Section 10 and FLR-03 say it is. Section 12 says Release 1 is done after slice 3 and the floor comes later.
*Suggestion:* keep its fields in the draft, marked "Add-on," and don't build them before slice 3 is done.

**Q-15. Are added plans subtracted twice?** ENJ-11 says added items become part of the plan, and room left = freedom income − items added. If they also raise "your plan," freedom income (ENJ-01) already falls by that amount.
*Suggestion:* work out freedom income without items marked as paid from it.

**Q-16. Are the mortgage and long-term care baseline?** SET-12 says so for health costs only. It decides whether the 95% test (RDY-01) includes them, and where the yearly table shows them. SET-13 also doesn't cover care that has already started, such as for a spouse aged 95.
*Suggestion:* both are baseline. If care has already started, enter the current age and the years left.

## B. Needed before the slice 1 rules

**Q-17. Which return does the yearly table use?** Section 8 gives a long-term return and a simple average, "used in the simulation." CAL-27 defines an average market as the 50th percentile outcome, but not until slice 3.
*Suggestion:* the long-term return in slices 1 and 2.

**Q-18. How are random returns made?** CAL-20 gives an average and volatility, but not the distribution (normal or lognormal) or how many years the shared file covers. Independent calculators can't match without both.
*Suggestion:* lognormal, so a loss can't exceed 100%, and 1,000 markets of 100 years.

**Q-19. What is the "average" life table?** The official table has only male and female.
*Suggestion:* average the two chances of being alive at each age.

**Q-20. How does a spousal benefit combine with a person's own?** CAL-05 reads as one or the other. Social Security pays the person's own benefit plus a top-up, each reduced separately.
*Suggestion:* follow Social Security's method.

**Q-21. Where do the other health costs come from?** CAL-16 and CAL-18 need amounts for out-of-pocket costs, supplements and drugs. Section 14 doesn't list them. Dental is also on the "Did you forget?" list (SET-05), so it could be counted twice.

**Q-22. What does the yearly table show before tax exists?** ENJ-04 is slice 1, but it includes taxes, Roth conversions and after-tax value (slice 2). Section 9 adds the withdrawal rate (slice 3).
*Suggestion:* hide each column until its slice.

**Q-23. What do Home and What if? show in slice 1?**
- Home needs the healthy path and survivor card, both slice 3.
- CMP-02 is slice 1 but lists set-aside accounts, Roth conversions and the income floor.
- CMP-04, same markets on both sides, is slice 3, but CMP-03 already compares readiness in slice 1.

*Suggestion:* Home shows the answer and two cards, each input appears with its slice, and CMP-04 moves to slice 1.

**Q-24. Slice 1 content with no source yet:**
- the items and amounts in the starter budget (SET-05)
- the sample couple's details; SET-16 says one household, ADM-04 says several
- care costs by state (SET-13), missing from the section 14 list

## C. Needed before later slices

**Q-25. What can be reached before 59½? (slice 2)** RDY-04 and CAL-14 don't cover Roth accounts, or government 457(b) plans, which usually have no early withdrawal penalty.

**Q-26. Whose age sets the income floor? (add-on)** FLR-01 uses one age, and the payout table assumes both spouses are the same age.

**Q-27. What is the normal withdrawal range? (slice 3)** ENJ-06 needs one that rises with age, but no figures or formula are given.

**Q-28. Can cost basis be above 100%? (slice 2)** An account worth less than was paid for it has a loss. CAL-09 would give a negative gain.
*Suggestion:* cap it at 100%, since loss harvesting is in the backlog.
