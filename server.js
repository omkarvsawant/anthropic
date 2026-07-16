const express = require('express');
const crypto = require('crypto');

const app = express();
app.use(express.json());

// In-memory ledger simulating processed transactions.
// (Deliberately no persistence layer for this demo -- keep it simple.)
const transactions = [];

/**
 * POST /transactions
 *
 * Charges an account for a payment.
 *
 * KNOWN ISSUE (intentional, for demo purposes):
 * There is no idempotency-key handling here. If a client retries this
 * request after a network timeout (a very common real-world scenario
 * in payment processing), the same payment gets recorded twice --
 * a duplicate charge.
 */
app.post('/transactions', (req, res) => {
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
  return res.status(201).json(transaction);
});

app.get('/transactions', (_req, res) => {
  res.json(transactions);
});

// Simple helper endpoint used only by the demo script to reset state
// between runs so you can re-run the "before" demo repeatedly.
app.post('/__reset', (_req, res) => {
  transactions.length = 0;
  res.status(204).send();
});

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`PayStream payments service listening on :${PORT}`));
}

module.exports = app;
