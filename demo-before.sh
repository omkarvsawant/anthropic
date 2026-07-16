#!/bin/bash
# Demonstrates the duplicate-charge bug BEFORE Claude Code fixes it.
# Run this once with the server running (npm start in another terminal).

set -e
BASE_URL="http://localhost:3000"

echo "Resetting demo state..."
curl -s -X POST "$BASE_URL/__reset" > /dev/null

echo ""
echo "Simulating a client that sends the SAME payment request twice"
echo "(as happens on a real network timeout + automatic retry)..."
echo ""

BODY='{"accountId":"acct_123","amount":250.00,"merchant":"Acme Store"}'

echo "First attempt:"
curl -s -X POST "$BASE_URL/transactions" -H "Content-Type: application/json" -d "$BODY"
echo ""
echo ""

echo "Client times out, does not receive the response, and retries with the SAME request:"
curl -s -X POST "$BASE_URL/transactions" -H "Content-Type: application/json" -d "$BODY"
echo ""
echo ""

echo "Resulting ledger (should be ONE transaction, but the customer got charged twice):"
curl -s "$BASE_URL/transactions" | python3 -m json.tool
