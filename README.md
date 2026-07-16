# PayStream Demo — Setup & Run Instructions

See the main prep guide for the full script. Quick reference:

## First-time setup
```bash
npm install
```

## Prove the bug exists ("before")
Terminal 1:
```bash
npm start
```
Terminal 2:
```bash
./demo-before.sh
```
You should see the ledger contain TWO transactions for the same accountId/amount/merchant —
that's the duplicate charge.

## Fix it live with Claude Code ("after")
In the repo root:
```bash
claude
```
Then paste:
```
Add idempotency-key handling to POST /transactions per our CLAUDE.md standards so retried
requests can't double-charge. Generate a test for the retry scenario. Check the diff against
our PCI-DSS logging rule before finishing.
```
Approve the plan when Claude Code proposes one.

## Prove the fix ("after")
```bash
npm test
```
Re-run `./demo-before.sh` again — the ledger should now show only ONE transaction even though
the request was sent twice, and Claude Code should have returned the same transaction/idempotency
response the second time instead of creating a new one.
