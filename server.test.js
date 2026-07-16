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
    expect(res.body.error).toMatch(/idempotency-key/i);
  });

  test('client retry with same key does not create a duplicate transaction', async () => {
    const key = 'test-key-retry-001';

    const first = await request(app)
      .post('/transactions')
      .set('Idempotency-Key', key)
      .send(payload);
    expect(first.status).toBe(201);

    // Simulate client retry with the identical key.
    const retry = await request(app)
      .post('/transactions')
      .set('Idempotency-Key', key)
      .send(payload);
    expect(retry.status).toBe(201);

    // The retry must return the exact same transaction object.
    expect(retry.body).toEqual(first.body);

    // Only one transaction must exist in the ledger.
    const ledger = await request(app).get('/transactions');
    expect(ledger.body).toHaveLength(1);
    expect(ledger.body[0].id).toBe(first.body.id);
  });

  test('two requests with different keys each create their own transaction', async () => {
    const first = await request(app)
      .post('/transactions')
      .set('Idempotency-Key', 'key-A')
      .send(payload);
    expect(first.status).toBe(201);

    const second = await request(app)
      .post('/transactions')
      .set('Idempotency-Key', 'key-B')
      .send(payload);
    expect(second.status).toBe(201);

    expect(first.body.id).not.toBe(second.body.id);

    const ledger = await request(app).get('/transactions');
    expect(ledger.body).toHaveLength(2);
  });
});
