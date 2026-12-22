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
let onboarded = '';
let scans: any[] | null = null;
const user = { id: 'u1', email: 'a@b.co', password: '', resetOtp: bcrypt.hashSync('123456', 4), resetOtpExpiry: new Date(Date.now() + 9e5) };
class PrismaClient {
  user = { findUnique: async () => user, update: async () => user, updateMany: async ({ where }: any) => { onboarded = where.id; } };
  allergen = {
    deleteMany: async () => { list = []; },
    createMany: async ({ data }: any) => { if (failCreate) throw new Error('db down'); list = data; },
    findMany: async () => list,
  };
  $executeRaw = async () => { locks++; };
  scan = {
    findMany: async () => { if (!scans) throw new Error('db down'); return scans; },
    create: async ({ data }: any) => { scans = [{ id: 's1', createdAt: new Date(), ...data }]; return scans[0]; },
  };
  async $transaction(work: (tx: any) => unknown) {
    const backup = list;
    try { return await work(this); } catch (e) { list = backup; throw e; }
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
  app.set('trust proxy', 'loopback');
  app.use(express.json());
  app.use('/allergens', (await import('../src/routes/allergens.js')).default);
  app.use('/auth', (await import('../src/routes/auth.js')).default);
  app.use('/history', (await import('../src/routes/history.js')).default);
  app.use('/analyze', (await import('../src/routes/analyze.js')).default);
  app.use((await import('../src/middleware/errors.js')).errorHandler);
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
  assert.equal(onboarded, 'u1');
  onboarded = '';
  assert.equal((await call('PUT', '/allergens', { allergens: [] })).status, 200);
  assert.equal(onboarded, '');
});

test('reset code guesses stop after 5, even with the right code', async () => {
  const guess = (otp: string, email = 'a@b.co') => call('POST', '/auth/reset-password', { email, otp, newPassword: 'secret1' });
  for (let i = 0; i < 5; i++) assert.equal((await guess('000000')).status, 400);
  assert.equal((await guess('123456')).status, 429);
  assert.equal((await guess('123456', ' A@B.co ')).status, 429);
  // Someone else guessing must not use up the owner's attempts.
  assert.equal((await realFetch(base + '/auth/reset-password', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '9.9.9.9' }, body: JSON.stringify({ email: 'a@b.co', otp: '123456', newPassword: 'secret1' }) })).status, 200);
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

test('history remembers which allergens a scan checked', async () => {
  const get = async () => (await (await realFetch(base + '/history', { headers: { Authorization: `Bearer ${jwt.sign({ userId: 'u1' }, 'test-secret')}` } })).json())[0];
  await call('POST', '/history', { ingredients: [], safetyRating: 'safe', checkedAllergens: ['Peanuts'], nutritionalInfo: { calories: '5' }, hasUnmatchedFlags: true, imageIssue: 'incomplete' });
  assert.equal((await get()).imageIssue, 'incomplete');
  assert.equal((await get()).hasUnmatchedFlags, true);
  assert.deepEqual([(await get()).checkedAllergens, (await get()).nutritionalInfo], [['Peanuts'], { calories: '5' }]);
  await call('POST', '/history', { ingredients: [], safetyRating: 'safe', nutritionalInfo: null });
  assert.equal((await get()).checkedAllergens, undefined);
});

test('correct logins are never locked out', async () => {
  user.password = bcrypt.hashSync('right-one', 4);
  for (let i = 0; i < 8; i++) assert.equal((await call('POST', '/auth/login', { email: 'l@l.co', password: 'right-one' })).status, 200);
  for (let i = 0; i < 5; i++) assert.equal((await call('POST', '/auth/login', { email: 'l@l.co', password: 'nope' })).status, 401);
  assert.equal((await call('POST', '/auth/login', { email: 'l@l.co', password: 'nope' })).status, 429);
});

test('unreadable JSON is a 400, not a server error', async () => {
  assert.equal((await realFetch(base + '/auth/login', { method: 'POST', body: '{oops', headers: { 'Content-Type': 'application/json' } })).status, 400);
});

test('a save made from an outdated list is refused', async () => {
  const [peanuts, kiwi] = ['Peanuts', 'Kiwi'].map(name => ({ name, enabled: true, severity: 'fatal', emoji: 'x' }));
  list = [peanuts, kiwi];
  assert.equal((await call('PUT', '/allergens', { allergens: [peanuts], replaces: [peanuts] })).status, 409);
  assert.equal(list.length, 2);
  assert.equal((await call('PUT', '/allergens', { allergens: [peanuts], replaces: [kiwi, peanuts] })).status, 200);
  assert.equal((await call('PUT', '/allergens', { allergens: [kiwi] })).status, 200); // older app
});
