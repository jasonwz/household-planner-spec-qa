# Overview

Based on PRD version 1.24. `Open: Q-n` means the point isn't settled: see [open-questions.md](../../product/open-questions.md). The charts are in [charts.md](charts.md).

## Match

- RDY-05: the Overview screen, `#overview` (`wireframes/app/results.js`).

## Result box

- RDY-05: `answer` holds `answer-rate`, `answer-result`, essentials and the last year. The same parts for every household.
- RDY-05: facts only. No suggested fix and no guess at the cause when not Ready.
- RDY-01: `must-haves`: “Essentials are fully covered in {x}% of simulations.” (“over 99%” for 100%). Hidden when lifestyle spending, lifestyle goals and legacy are all $0.
- RDY-01: a retired couple sees On track, Almost on track or Off track.
- RDY-02: `fact-last-year`: “Plan runs to {year}”, with both ages.

## Rest of the screen

- RDY-05: `first-look-label`: “Doesn’t include income tax or health subsidies yet, so the real success rate is likely lower.” After Quick start it adds “Add your details to sharpen this.” (SET-18)
- ENJ-05: the main chart, then savings by account type.
- ENJ-07: one market switch and one dollars switch (ENJ-08) work both charts.
- ADM-03: `assumptions-used`, last: “Uses {year} figures.” with `see-assumptions`. Which year: Open: Q-122

## Empty and errors

- RDY-05: there is no empty Overview: with no household, Households shows (NAV-01).
- RDY-05: nothing is typed here, so there are no entry errors. A failed calculation: Open: Q-105
- RDY-05: the warning that a goal uses pre-tax money while still working: Open: Q-133

## While calculating

- NAV-04: progress while results are worked out: Open: Q-105

## Phone

- RDY-05: the result box stacks, success rate first.
