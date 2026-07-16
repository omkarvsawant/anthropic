const express = require('express');
const crypto = require('crypto');

const app = express();
app.use(express.json());

// In-memory ledger simulating processed transactions.
// (Deliberately no persistence layer for this demo -- keep it simple.)
const transactions = [];

// Idempotency store: maps Idempotency-Key → { status, body } of the first response.
const idempotencyStore = new Map();

/**
 * POST /transactions
 *
 * Charges an account for a payment.
 *
 * Clients MUST supply an `Idempotency-Key` header (a unique string per
 * logical payment attempt, e.g. a UUID). If the server has already
 * processed a request with that key it returns the original response
 * without creating a second transaction, making retries safe.
 */
app.post('/transactions', (req, res) => {
  const idempotencyKey = req.headers['idempotency-key'];
  if (!idempotencyKey) {
    return res.status(400).json({ error: 'Idempotency-Key header is required' });
  }

  // Return the cached response for any retry with the same key.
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

  idempotencyStore.set(idempotencyKey, { status: 201, body: transaction });
  return res.status(201).json(transaction);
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
