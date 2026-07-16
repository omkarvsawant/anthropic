# PayStream Demo — Setup & Run Instructions (5-step flow)

## One-time setup (before the demo, not live)
```bash
npm install
git init
git add .
git commit -m "initial: payments service with known duplicate-charge issue"
git branch -M main
git remote add origin <YOUR-GITHUB-REPO-URL>
git push -u origin main
```
This puts the *buggy* version on GitHub first, so the live push during the demo shows a real,
visible diff landing in your repo.

## Live demo — 5 steps, mapped to prompts

**Step 1 — Understand the code**
```bash
claude
```
```
Explain how this payments service works, in particular how POST /transactions processes and
records a payment.
```

**Step 2 — Identify the duplicate-charge issue**
```
I sent the same POST /transactions request twice (simulating a client retry after a timeout)
and got two separate transaction records back. Diagnose why, referencing the relevant code.
```
(Optional, stronger: run `./demo-before.sh` first in a second terminal and paste its output into
the prompt above as evidence — this makes the diagnosis evidence-grounded, not just a code read.)

**Step 3 — Fix it**
```
Propose a fix using idempotency-key handling, per our CLAUDE.md standards, then implement it and
add a test for the retry scenario.
```
Approve the plan when it's proposed.

**Step 4 — Push to GitHub**
```
Commit this change with a clear message and push it to origin/main.
```
Claude Code will pause and ask for approval before the `git push` — this is the `.claude/settings.json`
`ask` rule in this repo. Approve it, and narrate why: nothing leaves your machine without a human
sign-off, which is exactly the control a bank or fintech's change-management process would require.

**Step 5 — Prove the fix locally**
```bash
npm test
./demo-before.sh
```
The ledger should now show only ONE transaction even though the same request was sent twice.
