const express = require('express');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const config = require('../config.json');

jest.mock('../src/models/AiConsent', () => ({ findOne: jest.fn() }));
jest.mock('../src/models/AiAuditEvent', () => ({ create: jest.fn().mockResolvedValue({}) }));
jest.mock('../src/utils/aiOrchestrator', () => ({
  generateCareResponse: jest.fn(),
  hashUserId: jest.fn(() => 'mockedhash1234')
}));

const AiConsent = require('../src/models/AiConsent');
const { generateCareResponse } = require('../src/utils/aiOrchestrator');
const healthRouter = require('../src/api/health');

function token(userId='u1', role='primary_user') {
  return jwt.sign({ userId, role }, config.security.jwtSecret, { expiresIn: '1h' });
}
function mockConsentQuery(result) { AiConsent.findOne.mockReturnValue({ sort: jest.fn().mockResolvedValue(result) }); }

describe('POST /ai/recommend', () => {
  let app;
  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/api/health', healthRouter);
    jest.clearAllMocks();
  });

  test('returns 401 when auth token is missing', async () => {
    const res = await request(app).post('/api/health/ai/recommend').send({ userId: 'u1', prompt: 'help me' });
    expect(res.status).toBe(401);
  });

  test('returns 403 when consent header is missing', async () => {
    const res = await request(app).post('/api/health/ai/recommend').set('authorization', `Bearer ${token()}`).send({ userId: 'u1', prompt: 'help me' });
    expect(res.status).toBe(403);
  });

  test('returns 200 on emergency fallback', async () => {
    mockConsentQuery({ policyVersion: 'v1', grantedAt: new Date('2026-05-16') });
    generateCareResponse.mockResolvedValue({ source: 'safety_fallback', content: 'Emergency fallback', risk: { level: 'high', emergencyDetected: true } });
    const res = await request(app).post('/api/health/ai/recommend').set('authorization', `Bearer ${token()}`).set('x-ai-consent', 'true').send({ userId: 'u1', prompt: 'chest pain' });
    expect(res.status).toBe(200);
  });
});
