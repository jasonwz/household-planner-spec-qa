# Every screen, and Sign-in

Based on PRD version 1.25. `{ }` in a test id is a placeholder.

## Match

- NAV-01: the mockup's header, footer, side panel and messages (`wireframes/app/shell.js`).
- SEC-01: the Sign-in screen, `#sign-in` (`wireframes/app/access.js`).
- NAV-01: don't build the mockup's own notes: the sample banner, “This mockup doesn’t recalculate” texts and “Mockup:” links.

## Sign-in

- SEC-01: any page asked for while signed out shows Sign-in. Signing in opens Households. `sign-in-panel`, `sign-in-form`, `passcode`, `sign-in`, `sign-in-purpose`
- SEC-01: empty passcode: “Type the passcode.” `sign-in-error`
- SEC-06: wrong passcode: “That passcode isn’t right. Try again.” `sign-in-error`
- SEC-06: too many tries: “Too many tries. Wait a few minutes, then try again.” The box and button are off. `sign-in-error`
- SEC-06: an expired sign-in returns to Sign-in.
- SEC-05: “Fictional households only” (`fictional-notice`).
- SEC-04: notice `advice-notice` on Sign-in.

## Footer

- SEC-05: every page says “Fictional households only” at its foot (`fictional-notice`), beside the notice. On Sign-in, the line in its panel is enough. (The mockup has it only there.)
- SEC-04: the educational notice (`educational-notice`).
- SEC-07: “Results are estimates.” (`estimate-notice`). (Not in the mockup.)

## Header and menu

- NAV-01: the app’s name, `app-name`.
- NAV-01: `menu-overview`, `menu-plan`, `menu-enjoy`, `menu-whatif`, `menu-years`, inside `main-menu`.
- NAV-01: until the plan is Ready, `menu-enjoy` is gray and opens nothing. Hover, focus or tap shows “Opens when your plan is Ready.” (“On track.” for a retired couple). `menu-enjoy-hint`
- NAV-01: asking for its address then opens Overview.
- NAV-01: `household-switcher` changes household on the same screen. Its last choice, “All households”, opens Households.
- NAV-01: `settings-button` opens Assumptions, also from Households.
- NAV-01: with no household open, screens that need one show Households. `to-households`

## Result bar

- NAV-04: `result-bar` shows `result-status`, `result-works` and `result-poor`, for the saved plan.
- NAV-04: “Saved plan ·” (`result-saved`) shows only while Dream bigger or What if? holds changes that aren’t kept.
- NAV-04: it updates when a saved input changes.
- RDY-07: if Ready, `result-poor` says “Your savings last the whole plan, even in a poor market.”
- RDY-07: if not: “Poor market: savings run out when {older spouse} is about {age}. The plan goes to {age}.”
- RDY-07: if that is the plan’s last year: “Poor market: savings run out in the plan’s last year, when {older spouse} is about {age}.” (The mockup leaves out the age.)
- RDY-07: if everything is paid but the legacy isn’t met: “Poor market: everything is paid, but less is left than you plan to leave behind.”
- RDY-05: `success-help-button` (?) shows and hides `success-help`: “The share of 1,000 simulated markets in which your savings last the whole plan. Ready is 85% or more. Almost ready is 75% to 84%. Not yet is below 75%.”
- RDY-05: with a legacy, the first sentence ends “and leave what you plan to leave behind.” Limits come from Assumptions.
- RDY-01: a couple whose retirement year is before the start year see On track, Almost on track and Off track, in the help too.
- SEC-07: the success rate is rounded down to a whole percent. A 100% shows as “over 99%”, here and everywhere else.

## Calculating and failures

- NAV-04: while results are worked out, the last ones stay and “Working…” (`working`) shows where they will change. With none yet, it shows where they will be. (Not in the mockup.)
- CMP-01: `run-simulations` and `dream-run-simulations` are off until the work is done.
- NAV-04: if a calculation, save or export fails: “That didn’t work.” (`failed`) with “Try again” (`try-again`). (Not in the mockup.)

## Switches and amounts

- ENJ-07: `market-poor`, `market-average`, `market-strong`. Opens on Poor and stays as set from screen to screen.
- ENJ-07: on Overview and Year by year, beside the switch: “For your plan, like earning 4.0% every year, before inflation.” (`steady-return`), with the chosen market’s return. Not on What if?. (The mockup’s words differ.)
- ENJ-08: `dollars-today`, `dollars-future`. Opens on today’s dollars and stays as set. Not on What if?, which is always today’s.
- ENJ-08: `period-monthly`, `period-yearly`. Opens on yearly. Only on What can we enjoy?.
- ENJ-08: switches change results only, every number at once, except [Room left](what-can-we-enjoy.md). Balances and goals are never divided by 12.
- SEC-07: on results, yearly amounts are to the nearest $1,000, monthly amounts and each partner’s health costs to the nearest $100, and home sale steps to the dollar.

## Side panel and messages

- NAV-03: every “Add” and line opens `edit-panel` (`edit-title`, `edit-form`). Fields are `field-{name}`; notes that update while typing are `note-{name}`.
- NAV-03: `edit-save` checks and saves. `edit-cancel`, Escape or a click outside closes and drops what was typed. `edit-remove`, where shown, removes at once without asking.
- SET-15: a field that needs a number and has something else: “Type a number for “{field label}.”” `edit-error`
- SEC-02: text boxes take up to 60 characters. Nothing asks for Social Security numbers, account numbers or bank names.
- SEC-02: a name that looks like a Social Security or account number is refused: “Leave out Social Security and account numbers.” (Not in the mockup.)
- NAV-03: a refused entry says why in one sentence under its box.
- NAV-03: a short message (`toast`) confirms an action and goes away after 5 seconds.

## Phone

- NAV-01: all five menu items stay in one row.
- NAV-03: the side panel opens from the bottom.
- NAV-04: on a very short screen (phone held sideways), the header and bar scroll away.
