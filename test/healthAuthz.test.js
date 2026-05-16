const express = require('express');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const config = require('../config.json');

jest.mock('../src/models/HealthRecord', () => ({
  find: jest.fn(() => ({ sort: jest.fn().mockResolvedValue([]) })),
  create: jest.fn(),
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn()
}));
jest.mock('../src/models/Recommendation', () => ({
  find: jest.fn(() => ({ sort: jest.fn().mockResolvedValue([]) })),
  create: jest.fn()
}));
jest.mock('../src/models/AiAuditEvent', () => ({ create: jest.fn(), countDocuments: jest.fn() }));
jest.mock('../src/models/AiConsent', () => ({ findOne: jest.fn(() => ({ sort: jest.fn().mockResolvedValue(null) })) }));

const HealthRecord = require('../src/models/HealthRecord');
const healthRouter = require('../src/api/health');

function token(userId='u1', role='primary_user', familyId='f1') {
  return jwt.sign({ userId, role, familyId }, process.env.JWT_SECRET || config.security.jwtSecret, { expiresIn: '1h' });
}

describe('Health route authz', () => {
  let app;
  beforeEach(() => {
    app = express(); app.use(express.json()); app.use('/api/health', healthRouter);
    jest.clearAllMocks();
  });

  test('rejects unauthenticated user record access', async () => {
    const res = await request(app).get('/api/health/user/u1');
    expect(res.status).toBe(401);
  });

  test('forbids cross-user record access', async () => {
    const res = await request(app).get('/api/health/user/u2').set('authorization', `Bearer ${token('u1')}`);
    expect(res.status).toBe(403);
  });

  test('allows same-user record access', async () => {
    const res = await request(app).get('/api/health/user/u1').set('authorization', `Bearer ${token('u1')}`);
    expect(res.status).toBe(200);
  });

  test('forbids update on another user record', async () => {
    HealthRecord.findById.mockResolvedValue({ userId: 'u2', familyId: 'f2' });
    const res = await request(app).put('/api/health/record/abc').set('authorization', `Bearer ${token('u1','primary_user','f1')}`).send({});
    expect(res.status).toBe(403);
  });
});
