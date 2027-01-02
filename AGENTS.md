# Household Financial Planner: spec and acceptance tests

- product/household_financial_planner_prd.md decides what to build. It is approved.
- Never build or specify anything from the backlog file.
- Then use specs/INDEX.md. Load only the files you need.
- Work only on the slice named in the task.
- Don't change the PRD unless the task says so. If it's unclear or wrong, add a question to product/open-questions.md and ask. Don't resolve it yourself.
- When I say "tweak mode" or "finish", follow docs/tweak-mode.md.
- Use the PRD's IDs (such as SET-07) in every spec, scenario and test.
- Use fictional data only. Describe features generally, never as one person's situation.
- Never include Social Security numbers, account numbers, or bank names, even as examples.
- Every official figure in reference-data/ needs a year and a link to an official source.
- Rules are approved by a person. Propose changes; never edit an approved rule silently.
- Never edit scenarios/expected/ by hand, and never do scenario arithmetic yourself.
- Work on a branch: claude/<topic>, gemini/<topic> or copilot/<topic>. Open a PR with gh pr create, and explain the change in plain English.
- Development is on Windows; checks run on Linux. Use relative paths with forward slashes, match file name capitals exactly, and don't add shell-only scripts.
