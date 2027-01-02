# Open questions

Questions about unclear or contradictory parts of the PRD (version 1.23). A person answers them. Q-01 to Q-97 are closed. Numbers are not reused.

## For slice 1

Suggestions are only suggestions until a person answers.

**Q-98. What care cost does the app use where the survey has none?** CareScout’s 2025 state tables have no District of Columbia, and no private nursing home room for Alaska (SET-13, CAL-39).
*Suggestion:* use the national figure, and say so beside the cost.

**Q-99. Are state care costs rounded to $1,000?** Section 8 rounds the national medians to $1,000 and says the app uses the survey’s figure for a state. `reference-data/` keeps the figures as printed. The example “about $67,000 in Texas” for assisted living doesn’t match the table’s $67,992, which rounds to $68,000.
*Suggestion:* round each figure to the nearest $1,000 when the app uses it, and correct the Texas example to $68,000.
