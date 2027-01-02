# Open questions

Questions about unclear or contradictory parts of the PRD (version 1.24). A person answers them. Q-01 to Q-103 are closed. Numbers are not reused.

## For slice 1

Suggestions are only suggestions until a person answers.

### Every screen

**Q-104. What says “Fictional households only” on every page?** SEC-05 says every page says so. The mockup says it only on Sign-in. Elsewhere there is only the mockup’s own sample banner, and a footer about education and advice.
*Suggestion:* add it beside the notice at the foot of every page.

**Q-105. What do screens show while the app is calculating, or when it fails?** NAV-04 says the result bar says so while it is working, and section 11 says long runs show progress (ENJ-02, CMP-01). The mockup has no such state, words or test ids, and no message for a failed calculation, save or export.
*Suggestion:* keep the last results, say “Working…” where they will change, turn “Run simulations” off until done, and on failure say that it didn’t work and offer to try again.

**Q-106. What do screens say when a poor market pays for everything but leaves less than the legacy?** RDY-07 and the rules say to say that instead, but give no words. The mockup says “savings last the whole plan.” Also, the rules show the ages when savings run out in the plan’s last year, and the mockup leaves them out.
*Suggestion:* “Poor market: everything is paid, but less is left than you plan to leave behind.” For the last year, keep the mockup’s shorter sentence.

**Q-107. Does a success rate of 100% show as “over 99%” everywhere?** Section 1 says so for the essentials odds. The rules only say to round down (SEC-07), which leaves 100%. The mockup shows “over 99%” for every success rate (RDY-05).
*Suggestion:* yes, everywhere.

**Q-108. Which screens carry the “before tax” line, and how are results labeled as estimates?** Section 12 says slice 1 results are labeled “Doesn’t include income tax or health subsidies yet…”. The mockup shows it only on Overview and “What can we enjoy?”, not on What if?, Year by year or the result bar. SEC-07 says results are labeled as estimates, and no results screen in the mockup says so.
*Suggestion:* show the line on What if? and Year by year too, and count it as the estimate label.

**Q-109. How are amounts rounded on screen?** ENJ-08 and SEC-07 say amounts are rounded but not to what. The sample figures use the nearest $1,000 for yearly amounts and $100 for monthly amounts and each partner’s health costs, while the home sale steps show whole dollars.
*Suggestion:* follow the sample figures.

**Q-110. Do the limits the mockup adds apply?** Neither the PRD nor the data model has them: birth year 1900 to 2010; retirement year 1990 or later; suggested phase ages 50 to 110; spending buffer at most 50 years. The mockup also requires a horizon chance of at least 1%, and the data model only more than 0.
*Suggestion:* add birth year 1900 or later and retirement year 1990 or later to the data model, and drop the rest.

**Q-111. What are the messages for entries the mockup lets through?** Two main homes (SET-11); counting a home toward the legacy when it has no value (SET-14); a name that looks like an account or Social Security number (SEC-02); a wrong admin passcode and an expired sign-in (SEC-06, ADM-04); suggested phase ages out of order (ADM-01); a bad legacy amount in What if?, which the mockup drops silently (CMP-02).
*Suggestion:* one plain sentence under the box for each, and for an expired sign-in, return to Sign-in.

### Our plan and Quick start

**Q-112. What is marked “estimated”, and how is the mark cleared?** Section 10 says a default stays marked until the couple confirms it (NAV-02, SET-18). The mockup marks the life table whenever it is Average and a claiming age whenever it is 67, even if chosen. It never marks suggested phases, plan type or cost basis, and in Our plan it has no way to confirm Moderate without changing it.
*Suggestion:* mark every default, and clear the marks in a panel when the couple saves it.

**Q-113. In Quick start, which boxes start empty, and what can be skipped?** The mockup fills a new household with sample amounts and offers Skip on every step but the last. The data model requires birth years, retirement year, balances, the first phase’s spending and the Social Security estimates (SET-18).
*Suggestion:* start those empty, offer Skip only on steps with nothing required, and have Next say what is missing.

**Q-114. Does Quick start stop a couple outside the limits?** The mockup warns and lets them go on. SET-01 says the app explains it isn’t designed for them, and test household 18 says they are turned away.
*Suggestion:* Next stays on About us until they are within the limits.

**Q-115. How is Quick start progress shown?** Section 9 says it is worked out from what is filled in (SET-18). The mockup marks every earlier step done, even a skipped one.
*Suggestion:* mark a step done only when it is filled in.

**Q-116. Can the couple type a stock percentage in Quick start?** SET-03 lets them pick a preset or type a percentage, and SET-18 gives each tax type total its own mix. The mockup’s Quick start offers only the four presets.
*Suggestion:* offer “Type a percentage” as Our plan does.

**Q-117. How are pre-tax, Roth and HSA savings listed after Quick start?** Section 8 and the data model split each evenly between the two people. The mockup keeps one line, “Split between you”, and the data model has no such owner (SET-02).
*Suggestion:* one line for each person.

**Q-118. Can a start or end year be typed as an age?** SET-08 has a start age, and section 10 says first and last years can be a year or an age. The mockup only takes years (SET-09, SET-20).
*Suggestion:* add a year or age choice beside those boxes.

**Q-119. How does a couple go back to the app’s own last year?** The data model says an empty chosen year means the app works it out (RDY-02). The mockup has no way to empty it, and doesn’t say whether typing the app’s year keeps it as chosen.
*Suggestion:* add “Use the app’s year” to the panel.

**Q-120. Do “total investments” in the entry check include cash?** SET-15 asks above 10% of total investments. The mockup includes cash. The calculation rules treat investments as everything except cash (CAL-07).
*Suggestion:* include cash, since it is part of what they have saved.

**Q-121. What does Savings show for the overall mix with nothing but cash, or nothing at all?** SET-03 shows one mix. CAL-36 covers only how money added later earns. The mockup keeps the sample’s mix.
*Suggestion:* show no mix line.

### Overview and charts

**Q-122. Which year does “Uses {year} figures” show?** ADM-03 says the year of the figures used. The mockup shows the plan’s start year, which differs when there is no set for that year and the latest is used (ADM-02). Care prices and the life table also have their own, earlier years.
*Suggestion:* show the year of the set used.

**Q-123. What do the other income sources look like, and what are their keys?** ENJ-05 and ENJ-04 list pension or annuity, part-time work, rent, one-time money and home sale cash. No sample household has them, so the mockup has no colors, legend names, column headings or test ids for them.
*Suggestion:* use the data model’s category names as keys, and choose colors not already used.

**Q-124. Is the year savings run out hatched?** ENJ-05 says spending they can’t cover is hatched “after that year”. The rules give that first year a shortfall too (RDY-07), and the mockup hatches it.
*Suggestion:* hatch it too.

### What can we enjoy? and What if?

**Q-125. Does “Room left” follow the monthly and future-dollar switches?** ENJ-08 and section 9 say a switch updates every number. The mockup keeps Room left yearly in today’s dollars and says so.
*Suggestion:* make it follow the switches.

**Q-126. What does Dream bigger say about room left when the tried plan isn’t Ready?** ENJ-11 says the result says so plainly. The rules give no extra then (CAL-23). The mockup would say “Your plan uses all the room you have.”
*Suggestion:* show no room left line.

**Q-127. Whose extra is the good news when the first phase has already ended?** ENJ-01 names the first phase. CAL-23 gives nothing to phases that ended before the start year, which can happen with a past retirement year.
*Suggestion:* name the current phase.

**Q-128. What happens to changes that aren’t kept?** CMP-05 saves nothing until the couple chooses. The mockup drops them without a word when they leave the screen. It also doesn’t show whether they stay on screen after “Save a copy”, or whether a copy with an earlier retirement year asks for new Social Security estimates (ENJ-11).
*Suggestion:* ask before leaving. After a copy, clear the changes, and let the copy ask for new estimates.

**Q-129. Which overall mixes can What if? try?** SET-03 allows any stock percentage. The mockup offers 30% to 80% in steps of 10 (CMP-02).
*Suggestion:* let them type any percentage from 0 to 100.

**Q-130. Which steady return shows for the adjusted plan?** ENJ-07 says to show the return used, and each plan has its own (CAL-27). The mockup shows only the original’s.
*Suggestion:* show both, marked Original and Adjusted.

**Q-131. What stays in view on a small screen?** CMP-01 and ENJ-11 say “Run simulations” stays in view, and section 9 says the What if? chart and comparison do. The mockup lets both scroll away on a screen less than about 36rem tall, and lets the chart scroll away on a narrow one.
*Suggestion:* the button and comparison always stay, and the chart may scroll away on a phone.

### Year by year

**Q-132. What is in the CSV export?** The mockup doesn’t build it. The PRD doesn’t say which market and dollars it uses, whether it has the shortfall column when savings never run out, or its file name (ENJ-04, CAL-38).
*Suggestion:* the market and dollars on screen, every column needed to check a row, and the household’s name and market in the file name.

### Working years

**Q-133. Where does the pre-tax warning for a working-year goal show, and what does it say?** CAL-35 says to show a warning if a goal needs pre-tax money while they still work. The mockup has none.
*Suggestion:* on the goal’s line in Spending and on Overview: “Paying for this while you’re still working would take pre-tax money. Tax isn’t included.”

### Assumptions

**Q-134. Which phase and pattern settings are there?** The mockup adds “Pattern used unless a couple picks another”, which is in neither ADM-01 nor the data model. It has exactly three suggested phases, and the data model allows 1 to 6 (SET-06).
*Suggestion:* drop the extra setting, and let an admin add and remove suggested phases.

**Q-135. Which official figures does Assumptions show?** ADM-02 keeps care costs by state and a set for every year. The mockup shows national care costs and one set.
*Suggestion:* the latest set, with national care costs and a way to see each state’s.
