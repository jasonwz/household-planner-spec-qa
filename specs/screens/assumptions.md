# Assumptions

Based on PRD version 1.24. `Open: Q-n` means the point isn't settled: see [open-questions.md](../../product/open-questions.md). `{ }` in a test id is a placeholder.

## Match

- ADM-01: `#assumptions` (`wireframes/app/assumptions.js`). No menu, result bar or household switcher (NAV-01).

## Viewing

- ADM-01: anyone signed in can view. `assumptions-scope`: “These apply to every household. Changing one changes everyone’s results.”
- ADM-03: Overview’s `see-assumptions` link opens this screen.
- ADM-01: `assumptions-back` returns to the screen they came from, with what was open there.
- ADM-01: `setting-{key}` with `-value`, `-basis` (source links `-link-{n}` open a new tab), and when changed `-changed` and `-default`.
- ADM-01: groups `group-prices`, `group-investments`, `group-readiness`, `group-phases`, `group-health`, `group-care`, `group-limits`.
- ADM-01: keys: `generalInflation`, `healthInflation`, `homeSellingCost`; `stockReturn`, `stockVolatility`, `bondReturn`, `bondVolatility`, `correlation`, `presetConservative`, `presetBalanced`, `presetModerate`, `presetAggressive`, `cashReturn`, `bufferYears`; `readyOdds`, `closeMargin`, `horizonChance`, `minimumYears`; `phase1`, `phase2`, `phase3`, `defaultPattern`, `funAndComfort`, `funFirst`, `even`; `pocket`, `from65`, `healthPriceYear`; `careYears`; `goalMinimum`, `entryCheck`, `workingYears`.
- ADM-01: which of these are settings: Open: Q-134
- ADM-02: `group-official`, `official-note`: view only, even for an admin. `official-{key}` with `-year`, `-source`, `-value`: `partB`, `premiums`, `care`, `lifeTable`. State costs and other years: Open: Q-135

## Editing

- ADM-04: `assumptions-edit` asks for the admin passcode (`field-passcode`). Empty: “Type the admin passcode.” Wrong: Open: Q-111
- ADM-04: when unlocked: `admin-panel`, `edit-{key}` on each setting, `reset-{key}` on changed ones (no confirmation). `assumptions-done` locks again.
- ADM-04: `restore-samples` puts the three samples back as they first were, without asking; other households stay. “Restored the three sample households.”
- ADM-01: an edit panel says “This applies to every household.”

## Errors and limits

- ADM-01: `edit-error`: “Type a number from {low} to {high}.”, “Type a number, {low} or more.”, “Type a whole number.”, “Type a name.”, “Type an age from 50 to 110.”, “Each share is from 0 to 100.”
- ADM-01: limits are those in [data-model.md](../data-model.md), Assumptions. Where the mockup’s differ: Open: Q-110
- ADM-01: suggested phase ages out of order: Open: Q-111

## Empty

- ADM-01: never empty; every setting has a default.

## While calculating

- NAV-04: after a change, each household’s result says it is working: Open: Q-105

## Phone

- ADM-01: each setting’s value moves under its name.
