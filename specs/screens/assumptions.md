# Assumptions

Based on PRD version 1.25. `{ }` in a test id is a placeholder.

## Match

- ADM-01: `#assumptions` (`wireframes/app/assumptions.js`). No menu, result bar or household switcher (NAV-01).

## Viewing

- ADM-01: anyone signed in can view. `assumptions-scope`: “These apply to every household. Changing one changes everyone’s results.”
- ADM-03: Overview’s `see-assumptions` link opens this screen.
- ADM-01: `assumptions-back` returns to the screen they came from, with what was open there.
- ADM-01: `setting-{key}` with `-value`, `-basis` (source links `-link-{n}` open a new tab), and when changed `-changed` and `-default`.
- ADM-01: groups `group-prices`, `group-investments`, `group-readiness`, `group-phases`, `group-health`, `group-care`, `group-limits`.
- ADM-01: keys: `generalInflation`, `healthInflation`, `homeSellingCost`; `stockReturn`, `stockVolatility`, `bondReturn`, `bondVolatility`, `correlation`, `presetConservative`, `presetBalanced`, `presetModerate`, `presetAggressive`, `cashReturn`, `bufferYears`; `readyOdds`, `closeMargin`, `horizonChance`, `minimumYears`; `phase{n}` (1 to 6), `funAndComfort`, `funFirst`, `even`; `pocket`, `from65`, `healthPriceYear`; `careYears`; `goalMinimum`, `entryCheck`, `workingYears`.
- ADM-01: no setting for the pattern used unless a couple picks another. (The mockup has `defaultPattern`. Don’t build it.)
- ADM-02: `group-official`, `official-note`: view only, even for an admin. It shows the latest set. `official-{key}` with `-year`, `-source`, `-value`: `partB`, `premiums`, `care` (national costs only), `lifeTable`.

## Editing

- ADM-04: `assumptions-edit` asks for the admin passcode (`field-passcode`). Empty: “Type the admin passcode.” Wrong: “That passcode isn’t right. Try again.” Too many tries are slowed as on Sign-in (SEC-06).
- ADM-04: when unlocked: `admin-panel`, `edit-{key}` on each setting, `reset-{key}` on changed ones (no confirmation). `assumptions-done` locks again.
- ADM-01: an admin can add a suggested phase (`add-suggested-phase`, off at 6), giving its name and last age, and remove one (`remove-suggested-phase-{n}`, off when there is only one). The last has no last age. (Not in the mockup.)
- ADM-04: `restore-samples` puts the three samples back as they first were, without asking; other households stay. “Restored the three sample households.”
- ADM-01: an edit panel says “This applies to every household.”

## Errors and limits

- ADM-01: `edit-error`: “Type a number from {low} to {high}.”, “Type a number, {low} or more.”, “Type a whole number.”, “Type a name.”, “Each share is from 0 to 100.”
- ADM-01: limits are those in [data-model.md](../data-model.md), Assumptions. The mockup’s extra limits (horizon chance at least 1%, phase ages 50 to 110, buffer at most 50 years) don’t apply.
- ADM-01: suggested phase ages out of order: “Each phase has to end at a later age than the one before.” (Not in the mockup.)

## Empty

- ADM-01: never empty; every setting has a default.

## While calculating

- NAV-04: after a change, each household’s result keeps its last value with “Working…” until it is worked out. A failed save shows as on [every screen](every-screen.md).

## Phone

- ADM-01: each setting’s value moves under its name.
