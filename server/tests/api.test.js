process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';

const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');

let mongod;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await mongoose.connection.db.dropDatabase();
});

const register = async (email = 'a@test.com') => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Tester', email, password: 'password123' });
  return res.body.token;
};

const auth = (token) => ({ Authorization: `Bearer ${token}` });

describe('auth', () => {
  test('registers, rejects duplicates, and logs in', async () => {
    const reg = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Tester', email: 'a@test.com', password: 'password123' });
    expect(reg.status).toBe(201);
    expect(reg.body.token).toBeTruthy();
    expect(reg.body.user.password).toBeUndefined();

    const dup = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Tester', email: 'a@test.com', password: 'password123' });
    expect(dup.status).toBe(409);

    const ok = await request(app).post('/api/auth/login').send({ email: 'a@test.com', password: 'password123' });
    expect(ok.status).toBe(200);

    const bad = await request(app).post('/api/auth/login').send({ email: 'a@test.com', password: 'wrong-pass' });
    expect(bad.status).toBe(401);
  });

  test('validates registration input', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'T', email: 'nope', password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.error.details.length).toBeGreaterThanOrEqual(3);
  });

  test('protects issue routes', async () => {
    expect((await request(app).get('/api/issues')).status).toBe(401);
    expect((await request(app).get('/api/issues').set(auth('garbage'))).status).toBe(401);
  });
});

describe('issues', () => {
  test('creates an issue with defaults and validates input', async () => {
    const token = await register();
    const bad = await request(app).post('/api/issues').set(auth(token)).send({ title: 'x' });
    expect(bad.status).toBe(400);

    const unknownField = await request(app)
      .post('/api/issues')
      .set(auth(token))
      .send({ title: 'Valid title', status: 'closed' });
    expect(unknownField.status).toBe(400);

    const ok = await request(app).post('/api/issues').set(auth(token)).send({ title: 'Login button broken' });
    expect(ok.status).toBe(201);
    expect(ok.body.status).toBe('open');
    expect(ok.body.priority).toBe('medium');
    expect(ok.body.history).toHaveLength(1);
  });

  test('enforces the status workflow', async () => {
    const token = await register();
    const { body: issue } = await request(app).post('/api/issues').set(auth(token)).send({ title: 'Crash on save' });

    const illegal = await request(app).patch(`/api/issues/${issue._id}/status`).set(auth(token)).send({ status: 'resolved' });
    expect(illegal.status).toBe(409);
    expect(illegal.body.error.details.allowed).toEqual(['in_progress', 'closed']);

    const legal = await request(app).patch(`/api/issues/${issue._id}/status`).set(auth(token)).send({ status: 'in_progress' });
    expect(legal.status).toBe(200);
    expect(legal.body.status).toBe('in_progress');
    expect(legal.body.history).toHaveLength(2);

    const noEdit = await request(app).patch(`/api/issues/${issue._id}`).set(auth(token)).send({ status: 'closed' });
    expect(noEdit.status).toBe(400);
  });

  test('updates fields and deletes', async () => {
    const token = await register();
    const { body: issue } = await request(app).post('/api/issues').set(auth(token)).send({ title: 'Typo on homepage' });

    const upd = await request(app).patch(`/api/issues/${issue._id}`).set(auth(token)).send({ priority: 'high', labels: ['ui'] });
    expect(upd.status).toBe(200);
    expect(upd.body.priority).toBe('high');

    const empty = await request(app).patch(`/api/issues/${issue._id}`).set(auth(token)).send({});
    expect(empty.status).toBe(400);

    expect((await request(app).delete(`/api/issues/${issue._id}`).set(auth(token))).status).toBe(204);
    expect((await request(app).get(`/api/issues/${issue._id}`).set(auth(token))).status).toBe(404);
  });

  test('returns 400 for malformed ids and 404 for unknown ones', async () => {
    const token = await register();
    expect((await request(app).get('/api/issues/not-an-id').set(auth(token))).status).toBe(400);
    expect((await request(app).get(`/api/issues/${'a'.repeat(24)}`).set(auth(token))).status).toBe(404);
  });

  test('users cannot see or modify each other\'s issues', async () => {
    const t1 = await register('one@test.com');
    const t2 = await register('two@test.com');
    const { body: issue } = await request(app).post('/api/issues').set(auth(t1)).send({ title: 'Private bug' });

    expect((await request(app).get(`/api/issues/${issue._id}`).set(auth(t2))).status).toBe(404);
    expect((await request(app).delete(`/api/issues/${issue._id}`).set(auth(t2))).status).toBe(404);
    const list = await request(app).get('/api/issues').set(auth(t2));
    expect(list.body.total).toBe(0);
  });

  test('filters, searches, paginates, and reports stats', async () => {
    const token = await register();
    const make = (title, priority) => request(app).post('/api/issues').set(auth(token)).send({ title, priority });
    await make('Alpha crash', 'high');
    await make('Beta crash', 'low');
    const { body: third } = await make('Gamma slow', 'high');
    await request(app).patch(`/api/issues/${third._id}/status`).set(auth(token)).send({ status: 'in_progress' });

    const high = await request(app).get('/api/issues?priority=high').set(auth(token));
    expect(high.body.total).toBe(2);

    const search = await request(app).get('/api/issues?q=crash').set(auth(token));
    expect(search.body.total).toBe(2);

    const regexSafe = await request(app).get('/api/issues?q=.*').set(auth(token));
    expect(regexSafe.body.total).toBe(0);

    const page = await request(app).get('/api/issues?limit=2&page=2').set(auth(token));
    expect(page.body.data).toHaveLength(1);
    expect(page.body.pages).toBe(2);

    expect((await request(app).get('/api/issues?status=bogus').set(auth(token))).status).toBe(400);

    const stats = await request(app).get('/api/issues/stats').set(auth(token));
    expect(stats.body.total).toBe(3);
    expect(stats.body.status).toEqual({ open: 2, in_progress: 1, resolved: 0, closed: 0 });
    expect(stats.body.priority.high).toBe(2);
  });
});

describe('misc', () => {
  test('unknown routes return a JSON 404', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.message).toMatch(/not found/i);
  });

  test('malformed JSON returns 400', async () => {
    const res = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{bad');
    expect(res.status).toBe(400);
  });
});
