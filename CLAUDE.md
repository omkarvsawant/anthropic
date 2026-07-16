# PayStream Engineering Standards

- Language/runtime: Node.js, Express
- All payment-mutating endpoints (POST /transactions) require idempotency-key handling to
  prevent duplicate charges on client retries.
- Never log full account numbers, card numbers, or CVV data (PCI-DSS scope).
- Every change to a payment-mutating endpoint must include an automated test that proves
  the fix (e.g., simulate a retried request and assert no duplicate transaction is created).
- Payment-critical changes should be proposed as a plan before implementation.
