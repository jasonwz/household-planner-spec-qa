# Every screen, and Sign-in

Based on PRD version 1.24. `Open: Q-n` means the point isn't settled: see [open-questions.md](../../product/open-questions.md). `{ }` in a test id is a placeholder.

## Match

- NAV-01: the mockup's header, footer, side panel and messages (`wireframes/app/shell.js`).
- SEC-01: the Sign-in screen, `#sign-in` (`wireframes/app/access.js`).
- NAV-01: don't build the mockup's own notes: the sample banner, “This mockup doesn’t recalculate” texts and “Mockup:” links.

## Sign-in

- SEC-01: any page asked for while signed out shows Sign-in. Signing in opens Households. `sign-in-panel`, `sign-in-form`, `passcode`, `sign-in`, `sign-in-purpose`
- SEC-01: empty passcode: “Type the passcode.” `sign-in-error`
- SEC-06: wrong passcode: “That passcode isn’t right. Try again.” `sign-in-error`
- SEC-06: too many tries: “Too many tries. Wait a few minutes, then try again.” The box and button are off. `sign-in-error`
- SEC-05: Sign-in says “Fictional households only”. `fictional-notice`. Other pages: Open: Q-104
- SEC-04: notice `advice-notice` on Sign-in, and `educational-notice` at the foot of every page.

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
- NAV-04: it updates when a saved input changes, and says so while it is working. Words and test id: Open: Q-105
- RDY-07: if Ready, `result-poor` says “Your savings last the whole plan, even in a poor market.”
- RDY-07: if not: “Poor market: savings run out when {older spouse} is about {age}. The plan goes to {age}.” or “Poor market: savings run out in the plan’s last year.”
- RDY-07: the legacy not met, and ages in the last year: Open: Q-106
- RDY-05: `success-help-button` (?) shows and hides `success-help`: “The share of 1,000 simulated markets in which your savings last the whole plan. Ready is 85% or more. Almost ready is 75% to 84%. Not yet is below 75%.”
- RDY-05: with a legacy, the first sentence ends “and leave what you plan to leave behind.” Limits come from Assumptions.
- RDY-01: a couple whose retirement year is before the start year see On track, Almost on track and Off track, in the help too.
- SEC-07: the success rate is rounded down to a whole percent. At 100%: Open: Q-107

## Switches and amounts

- ENJ-07: `market-poor`, `market-average`, `market-strong`. Opens on Poor and stays as set from screen to screen. The steady return shows beside it: “4.0% a year, before inflation”. `steady-return`
- ENJ-08: `dollars-today`, `dollars-future`. Opens on today’s dollars and stays as set. Not on What if?, which is always today’s.
- ENJ-08: `period-monthly`, `period-yearly`. Opens on yearly. Only on What can we enjoy?.
- ENJ-08: switches change results only, every number at once. Balances and goals are never divided by 12.
- ENJ-08: rounding. Open: Q-109
- SEC-07: results are labeled as estimates. Where: Open: Q-108

## Side panel and messages

- NAV-03: every “Add” and line opens `edit-panel` (`edit-title`, `edit-form`). Fields are `field-{name}`; notes that update while typing are `note-{name}`.
- NAV-03: `edit-save` checks and saves. `edit-cancel`, Escape or a click outside closes and drops what was typed. `edit-remove`, where shown, removes at once without asking.
- SET-15: a field that needs a number and has something else: “Type a number for “{field label}.”” `edit-error`
- SEC-02: text boxes take up to 60 characters. Nothing asks for Social Security numbers, account numbers or bank names.
- SEC-02: messages the mockup doesn’t have: Open: Q-111
- NAV-03: a short message (`toast`) confirms an action and goes away after 5 seconds.

## Phone

- NAV-01: all five menu items stay in one row.
- NAV-03: the side panel opens from the bottom.
- NAV-04: on a very short screen (phone held sideways), the header and bar scroll away.
