const express = require('express');
const crypto = require('crypto');

const app = express();
app.use(express.json());

// In-memory ledger simulating processed transactions.
// (Deliberately no persistence layer for this demo -- keep it simple.)
const transactions = [];

// Idempotency store: maps Idempotency-Key -> { status, body } of the first
// response sent for that key.  Prevents duplicate charges on client retries.
const idempotencyStore = new Map();

/**
 * POST /transactions
 *
 * Charges an account for a payment.
 *
 * Requires an `Idempotency-Key` header (a client-generated unique string,
 * e.g. a UUID).  Retrying with the same key replays the original response
 * without creating a second transaction.
 */
app.post('/transactions', (req, res) => {
  const idempotencyKey = req.headers['idempotency-key'];
  if (!idempotencyKey) {
    return res.status(400).json({ error: 'Idempotency-Key header is required' });
  }

  // Replay cached response for duplicate requests (client retries).
  if (idempotencyStore.has(idempotencyKey)) {
    const cached = idempotencyStore.get(idempotencyKey);
    return res.status(cached.status).json(cached.body);
  }

  const { accountId, amount, merchant } = req.body || {};

  if (!accountId || !amount || !merchant) {
    return res.status(400).json({ error: 'accountId, amount, and merchant are required' });
  }

  const transaction = {
    id: crypto.randomUUID(),
    accountId,
    amount,
    merchant,
    createdAt: new Date().toISOString(),
  };

  transactions.push(transaction);

  const responseBody = transaction;
  idempotencyStore.set(idempotencyKey, { status: 201, body: responseBody });
  return res.status(201).json(responseBody);
});

app.get('/transactions', (_req, res) => {
  res.json(transactions);
});

// Simple helper endpoint used only by the demo script to reset state
// between runs so you can re-run the "before" demo repeatedly.
app.post('/__reset', (_req, res) => {
  transactions.length = 0;
  idempotencyStore.clear();
  res.status(204).send();
});

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`PayStream payments service listening on :${PORT}`));
}

module.exports = app;
