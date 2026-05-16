const express = require('express');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const config = require('../config.json');

jest.mock('../src/models/AiConsent', () => ({
  create: jest.fn(),
  findOneAndUpdate: jest.fn(),
  find: jest.fn()
}));

const AiConsent = require('../src/models/AiConsent');
const consentRouter = require('../src/api/consent');

function token(userId, role = 'primary_user') {
  return jwt.sign({ userId, role }, config.security.jwtSecret, { expiresIn: '1h' });
}

describe('Consent API', () => {
  let app;
  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/api/consent', consentRouter);
    jest.clearAllMocks();
  });

  test('rejects missing auth token', async () => {
    const res = await request(app).post('/api/consent/ai/grant').send({ userId: 'u1', policyVersion: 'v1' });
    expect(res.status).toBe(401);
  });

  test('grant consent', async () => {
    AiConsent.create.mockResolvedValue({ userId: 'u1', policyVersion: 'v1', granted: true });
    const res = await request(app)
      .post('/api/consent/ai/grant')
      .set('authorization', `Bearer ${token('u1')}`)
      .send({ userId: 'u1', policyVersion: 'v1' });
    expect(res.status).toBe(201);
  });

  test('forbids cross-user grant unless admin', async () => {
    const res = await request(app)
      .post('/api/consent/ai/grant')
      .set('authorization', `Bearer ${token('u2')}`)
      .send({ userId: 'u1', policyVersion: 'v1' });
    expect(res.status).toBe(403);
  });

  test('allows cross-user grant for admin', async () => {
    AiConsent.create.mockResolvedValue({ userId: 'u1', policyVersion: 'v1', granted: true });
    const res = await request(app)
      .post('/api/consent/ai/grant')
      .set('authorization', `Bearer ${token('admin1', 'admin')}`)
      .send({ userId: 'u1', policyVersion: 'v1' });
    expect(res.status).toBe(201);
  });

  test('revoke consent not found', async () => {
    AiConsent.findOneAndUpdate.mockResolvedValue(null);
    const res = await request(app)
      .post('/api/consent/ai/revoke')
      .set('authorization', `Bearer ${token('u1')}`)
      .send({ userId: 'u1' });
    expect(res.status).toBe(404);
  });

  test('get consent history', async () => {
    AiConsent.find.mockReturnValue({ sort: jest.fn().mockReturnValue({ limit: jest.fn().mockResolvedValue([]) }) });
    const res = await request(app)
      .get('/api/consent/ai/u1')
      .set('authorization', `Bearer ${token('u1')}`);
    expect(res.status).toBe(200);
  });
});
