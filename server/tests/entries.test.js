import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { authHeader, createEntry, registerUser } from './helpers.js';

describe('entries endpoints', () => {
  it('creates an entry for the logged-in user', async () => {
    const { token } = await registerUser();
    const { res, entry } = await createEntry(token, {
      title: 'Lunch',
      amount: 250,
      kind: 'expense',
      category: 'Food',
      method: 'upi',
      date: '2026-12-19',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(entry.title).toBe('Lunch');
    expect(entry.amount).toBe(250);
  });

  it('rejects amount 0 with 400', async () => {
    const { token } = await registerUser();
    const { res } = await createEntry(token, { amount: 0 });

    expect(res.status).toBe(400);
    expect(res.body.errors.some((e) => e.field === 'amount')).toBe(true);
  });

  it('rejects invalid category with 400', async () => {
    const { token } = await registerUser();
    const { res } = await createEntry(token, { category: 'Pizza' });

    expect(res.status).toBe(400);
    expect(res.body.errors.some((e) => e.field === 'category')).toBe(true);
  });

  it('rejects creating an entry without a token', async () => {
    const res = await request(app).post('/api/entries').send({
      title: 'No auth',
      amount: 100,
      kind: 'expense',
      category: 'Food',
    });

    expect(res.status).toBe(401);
  });

  it('gets own entry, rejects invalid id with 400, and hides other user entries with 404', async () => {
    const userA = await registerUser();
    const userB = await registerUser();
    const { entry } = await createEntry(userA.token, { title: 'Private Lunch' });

    const own = await request(app).get(`/api/entries/${entry._id}`).set(authHeader(userA.token));
    const badId = await request(app).get('/api/entries/123').set(authHeader(userA.token));
    const other = await request(app).get(`/api/entries/${entry._id}`).set(authHeader(userB.token));

    expect(own.status).toBe(200);
    expect(own.body.data.entry._id).toBe(entry._id);
    expect(badId.status).toBe(400);
    expect(other.status).toBe(404);
  });

  it('updates own entry and returns 404 for another user', async () => {
    const userA = await registerUser();
    const userB = await registerUser();
    const { entry } = await createEntry(userA.token, { title: 'Old', amount: 100 });

    const other = await request(app)
      .put(`/api/entries/${entry._id}`)
      .set(authHeader(userB.token))
      .send({
        title: 'Hacked',
        amount: 1,
        kind: 'expense',
        category: 'Food',
      });

    const own = await request(app)
      .put(`/api/entries/${entry._id}`)
      .set(authHeader(userA.token))
      .send({
        title: 'Updated',
        amount: 350,
        kind: 'expense',
        category: 'Food',
        date: '2026-12-19',
      });

    expect(other.status).toBe(404);
    expect(own.status).toBe(200);
    expect(own.body.data.entry.title).toBe('Updated');
    expect(own.body.data.entry.amount).toBe(350);
    expect(own.body.data.entry.method).toBe('other');
  });

  it('deletes own entry and returns 404 for another user', async () => {
    const userA = await registerUser();
    const userB = await registerUser();
    const { entry } = await createEntry(userA.token, { title: 'Delete me' });

    const other = await request(app)
      .delete(`/api/entries/${entry._id}`)
      .set(authHeader(userB.token));
    const own = await request(app)
      .delete(`/api/entries/${entry._id}`)
      .set(authHeader(userA.token));
    const after = await request(app).get(`/api/entries/${entry._id}`).set(authHeader(userA.token));

    expect(other.status).toBe(404);
    expect(own.status).toBe(200);
    expect(own.body.data.id).toBe(entry._id);
    expect(after.status).toBe(404);
  });

  it('supports isolation, filters, regex-safe search, date range, sorting, and pagination', async () => {
    const userA = await registerUser();
    const userB = await registerUser();

    await createEntry(userB.token, { title: 'Other user food', category: 'Food', amount: 999 });

    for (let i = 1; i <= 12; i += 1) {
      await createEntry(userA.token, {
        title: i === 1 ? 'Lunch (office)' : `Item ${i}`,
        note: i === 2 ? 'special note' : '',
        amount: i * 100,
        kind: i <= 2 ? 'income' : 'expense',
        category: i <= 2 ? 'Salary' : i <= 5 ? 'Food' : 'Bills',
        date: `2026-12-${String(i).padStart(2, '0')}`,
      });
    }

    const page1 = await request(app).get('/api/entries').set(authHeader(userA.token));
    const page2 = await request(app).get('/api/entries?page=2').set(authHeader(userA.token));
    const byKind = await request(app).get('/api/entries?kind=income').set(authHeader(userA.token));
    const byCat = await request(app).get('/api/entries?category=Food').set(authHeader(userA.token));
    const searchQ = await request(app).get('/api/entries?q=special').set(authHeader(userA.token));
    const searchRegex = await request(app)
      .get(`/api/entries?q=${encodeURIComponent('(')}`)
      .set(authHeader(userA.token));
    const range = await request(app)
      .get('/api/entries?from=2026-12-01&to=2026-12-03')
      .set(authHeader(userA.token));
    const sortHigh = await request(app)
      .get('/api/entries?sort=high&limit=2')
      .set(authHeader(userA.token));
    const sortLow = await request(app)
      .get('/api/entries?sort=low&limit=2')
      .set(authHeader(userA.token));

    expect(page1.status).toBe(200);
    expect(page1.body.data.items).toHaveLength(10);
    expect(page1.body.data.total).toBe(12);
    expect(page1.body.data.pages).toBe(2);
    expect(page2.body.data.items).toHaveLength(2);
    expect(byKind.body.data.total).toBe(2);
    expect(byCat.body.data.total).toBe(3);
    expect(searchQ.body.data.total).toBe(1);
    expect(searchRegex.status).toBe(200);
    expect(searchRegex.body.data.total).toBe(1);
    expect(range.body.data.total).toBe(3);
    expect(sortHigh.body.data.items[0].amount).toBe(1200);
    expect(sortLow.body.data.items[0].amount).toBe(100);
  });

  it('rejects bad limit and $-key query parameters with 400', async () => {
    const { token } = await registerUser();

    const badLimit = await request(app).get('/api/entries?limit=500').set(authHeader(token));
    const opKey = await request(app).get('/api/entries?q[$ne]=1').set(authHeader(token));

    expect(badLimit.status).toBe(400);
    expect(opKey.status).toBe(400);
    expect(opKey.body.message).toBe('Invalid input');
  });
});
