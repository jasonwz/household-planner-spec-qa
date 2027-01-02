# Households

Based on PRD version 1.25. `{ }` in a test id is a placeholder.

## Match

- SEC-03: the Households screen, `#households` (`wireframes/app/access.js`). No main menu, result bar or switcher (NAV-01).

## List

- SEC-03: `household-list`, one `household-{id}` each: `household-name-{id}`, `household-retires-{id}`, `household-updated-{id}` (“Balances updated {date}”), `household-result-{id}` (result and success rate).
- RDY-01: a retired couple’s result reads On track, Almost on track or Off track.
- SET-16: samples are marked “Sample” (`household-sample-{id}`) and listed first. A renamed sample stays marked; a copy isn’t.

## Controls

- SEC-03: `open-{id}` opens that household’s Overview.
- SEC-03: `new-household` starts Quick start. Nothing is saved until Quick start is finished (SET-18).
- SET-16: `load-samples` adds whichever of the three samples are missing. Message: “Added {names}.” or “All three samples are already in the list.”
- SEC-03: `rename-{id}` opens “Rename household”, with “A nickname. Please don’t use real names.” (SEC-05).
- SEC-03: `duplicate-{id}` copies at once, named “{name}, copy”, then “{name}, copy 2”. Message: “Made “{name}, copy.””
- SEC-08: `delete-{id}` asks “Delete {name}?” and “All of its data is removed. This can’t be undone.” Cancel has the focus. Delete removes it and says “Deleted {name}.”
- ADM-04: restoring the samples is on Assumptions.

## Empty

- SEC-03: `households-empty`: “No households yet”, “Start your own, or load the three fictional sample households.”, with `new-household` and `load-samples`.

## Errors and limits

- SEC-03: renaming to nothing: “Type a name.” `edit-error`
- SEC-03: a name is 1 to 60 characters.
- SEC-02: a name that looks like a Social Security or account number is refused, as on [every screen](every-screen.md).

## While calculating

- NAV-04: `household-result-{id}` keeps the last result, with “Working…” while it is worked out. A failure shows as on [every screen](every-screen.md).

## Phone

- SEC-03: each household’s four buttons move to a row of their own.
