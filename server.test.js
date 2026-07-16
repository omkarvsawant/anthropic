const request = require('supertest');
const app = require('./server');

beforeEach(async () => {
  await request(app).post('/__reset');
});

describe('POST /transactions idempotency', () => {
  const payload = { accountId: 'acct_123', amount: 250, merchant: 'Acme Store' };

  test('returns 400 when Idempotency-Key header is missing', async () => {
    const res = await request(app).post('/transactions').send(payload);
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/Idempotency-Key/);
  });

  test('retry with the same key returns the original response and creates only one transaction', async () => {
    const key = 'test-key-retry-001';

    const first = await request(app)
      .post('/transactions')
      .set('Idempotency-Key', key)
      .send(payload);

    expect(first.status).toBe(201);

    // Simulate client retry after timeout — same key, same body.
    const retry = await request(app)
      .post('/transactions')
      .set('Idempotency-Key', key)
      .send(payload);

    expect(retry.status).toBe(201);
    // The retry must return the exact same transaction (same id, same createdAt).
    expect(retry.body).toEqual(first.body);

    // Ledger must contain exactly one entry.
    const ledger = await request(app).get('/transactions');
    expect(ledger.body).toHaveLength(1);
    expect(ledger.body[0].id).toBe(first.body.id);
  });

  test('different keys produce independent transactions', async () => {
    const resA = await request(app)
      .post('/transactions')
      .set('Idempotency-Key', 'key-A')
      .send(payload);

    const resB = await request(app)
      .post('/transactions')
      .set('Idempotency-Key', 'key-B')
      .send(payload);

    expect(resA.status).toBe(201);
    expect(resB.status).toBe(201);
    expect(resA.body.id).not.toBe(resB.body.id);

    const ledger = await request(app).get('/transactions');
    expect(ledger.body).toHaveLength(2);
  });
});
