# Tweak mode and finish

How we design the mockups. For any coding agent.

## When I say "tweak mode"

Small changes to the mockups, which I check myself in the browser.

- Start a new branch from the latest main, unless I name one to continue. To continue a branch, read its commits first. Stay on it until I say "finish".
- Make one change at a time, only what I asked for, and only in wireframes/. Read only the files you need.
- Don't run tests, checks or screenshots, and don't click through the app.
- Don't change the PRD, specs, open questions or sample data.
- Make one local commit for each change, with a plain-English message. Don't push.
- Reply in one or two lines: what changed, and that I can refresh.
- If a change would affect a calculation or a planning rule, stop and ask me.

## When I say "finish"

Don't change the mockups in this step, except to fix something broken.

1. Read every commit on the branch and list what changed on each screen.
2. You may change the PRD in this step. Update it where it no longer matches the mockup, and apply any answers I give you to open questions. Say what the app does and shows, not its styling. Replace old text instead of adding beside it. Raise the version and add one change log entry. Don't change a calculation or a planning rule unless I told you to.
3. Show me the changed PRD lines, old and new. Stop and wait for my OK.
4. After my OK, update the specs and open questions to match.
5. Click through the whole app once, at computer and phone width. Run npm run check and npm run typecheck.
6. Push and open one pull request. List what changed by screen and PRD ID, and anything you weren't sure about.
