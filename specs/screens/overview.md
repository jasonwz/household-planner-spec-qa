# Overview

Based on PRD version 1.25. The charts are in [charts.md](charts.md).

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
- ENJ-07: one market switch, with `steady-return`, and one dollars switch (ENJ-08) work both charts.
- ADM-03: `assumptions-used`, last: “Uses {year} figures.” with `see-assumptions`. The year is that of the set of figures the plan uses, which can be earlier than its start year (ADM-02).

## Empty and errors

- RDY-05: there is no empty Overview: with no household, Households shows (NAV-01).
- RDY-05: nothing is typed here, so there are no entry errors. A failed calculation shows as on [every screen](every-screen.md).
- CAL-35: no pre-tax warning here. It is on the goal’s line in [Spending](setup.md).

## While calculating

- NAV-04: the last results stay, with “Working…”, as on [every screen](every-screen.md).

## Phone

- RDY-05: the result box stacks, success rate first.
