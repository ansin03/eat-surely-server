import test, { mock, before, after } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

process.env.JWT_SECRET = 'test-secret';

// In-memory stand-in for the database. $transaction rolls back like Postgres.
let list: any[] = [{ name: 'Peanuts' }];
let failCreate = false;
let locks = 0;
const user = { id: 'u1', email: 'a@b.co', password: '', resetOtp: bcrypt.hashSync('123456', 4), resetOtpExpiry: new Date(Date.now() + 9e5) };
class PrismaClient {
  user = { findUnique: async () => user, update: async () => user };
  allergen = {
    deleteMany: () => () => { list = []; },
    createMany: ({ data }: any) => () => { if (failCreate) throw new Error('db down'); list = data; },
    findMany: () => () => list,
  };
  $executeRaw = () => () => { locks++; };
  scan = { findMany: async () => { throw new Error('db down'); } };
  async $transaction(ops: (() => unknown)[]) {
    const backup = list;
    try { return ops.map(op => op()); } catch (e) { list = backup; throw e; }
  }
}
mock.module('@prisma/client', { namedExports: { PrismaClient } });

let server: Server, base = '';
const realFetch = globalThis.fetch;
const call = (method: string, path: string, body: unknown) => realFetch(base + path, {
  method, body: JSON.stringify(body),
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jwt.sign({ userId: 'u1' }, 'test-secret')}` },
});

before(async () => {
  const app = express();
  app.use(express.json());
  app.use('/allergens', (await import('../src/routes/allergens.js')).default);
  app.use('/auth', (await import('../src/routes/auth.js')).default);
  app.use('/history', (await import('../src/routes/history.js')).default);
  app.use('/analyze', (await import('../src/routes/analyze.js')).default);
  app.use((_e: any, _q: any, res: any, _n: any) => res.status(500).json({ error: 'x' }));
  await new Promise<void>(r => { server = app.listen(0, r); });
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(() => { server.close(); });

const dairy = { allergens: [{ name: 'Dairy', enabled: true, severity: 'mild', emoji: 'x' }] };

test('failed save keeps the old allergen list and reports the error', async () => {
  failCreate = true;
  assert.equal((await call('PUT', '/allergens', dairy)).status, 500);
  assert.equal(list[0].name, 'Peanuts');
  failCreate = false;
  assert.equal((await call('PUT', '/allergens', dairy)).status, 200);
  assert.equal(list[0].name, 'Dairy');
  assert.equal(locks, 2);
});

test('reset code guesses stop after 5, even with the right code', async () => {
  const guess = (otp: string, email = 'a@b.co') => call('POST', '/auth/reset-password', { email, otp, newPassword: 'secret1' });
  for (let i = 0; i < 5; i++) assert.equal((await guess('000000')).status, 400);
  assert.equal((await guess('123456')).status, 429);
  assert.equal((await guess('123456', ' A@B.co ')).status, 429);
});

test('a normal reset still works', async () => {
  const r = await call('POST', '/auth/reset-password', { email: 'c@d.co', otp: '123456', newPassword: 'secret1' });
  assert.equal(r.status, 200);
});

test('scan falls back when the schema is rejected, and stays fail-safe', async () => {
  const formats: string[] = [];
  mock.method(globalThis, 'fetch', async (_u: string, o: any) => {
    const f = JSON.parse(o.body).response_format;
    formats.push(f.type);
    if (f.type === 'json_schema') return new Response('{}', { status: 400 });
    const content = JSON.stringify({ ingredients: ['x'], ingredientsVisible: true, safetyRating: 'danger', detectedAllergens: [], traceAllergens: [] });
    return new Response(JSON.stringify({ choices: [{ message: { content } }] }));
  });
  const r = await (await call('POST', '/analyze', { base64Image: 'aa', userAllergens: ['Peanuts'] })).json();
  mock.restoreAll();
  assert.deepEqual(formats, ['json_schema', 'json_object']);
  assert.equal(r.ingredientsVisible, false);
  assert.equal(r.unverified, true);
});

test('scan rejects a malformed allergen list', async () => {
  assert.equal((await call('POST', '/analyze', { base64Image: 'aa', userAllergens: [1] })).status, 400);
});

test('a database error is answered instead of hanging', { timeout: 3000 }, async () => {
  const res = await realFetch(base + '/history', { headers: { Authorization: `Bearer ${jwt.sign({ userId: 'u1' }, 'test-secret')}` } });
  assert.equal(res.status, 500);
});

test('odd input is refused, not crashed on', { timeout: 3000 }, async () => {
  for (const path of ['/auth/login', '/auth/signup', '/auth/forgot-password', '/auth/reset-password']) {
    assert.equal((await call('POST', path, { name: 1, email: { a: 1 }, password: ['x'] })).status, 400, path);
  }
});
