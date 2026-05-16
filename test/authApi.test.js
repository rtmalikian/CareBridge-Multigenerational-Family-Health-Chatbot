const express = require('express');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const config = require('../config.json');

jest.mock('../src/models/User', () => ({
  findOne: jest.fn(),
  create: jest.fn(),
  findById: jest.fn(),
}));

const User = require('../src/models/User');
const authRouter = require('../src/api/auth');

describe('Auth API regression fixes', () => {
  let app;
  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/api/auth', authRouter);
    jest.clearAllMocks();
  });

  test('register creates user with generated familyId when omitted', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({
      _id: 'u1', email: 'a@b.com', role: 'primary_user', familyId: 'f1', toObject: () => ({ _id: 'u1', email: 'a@b.com', role: 'primary_user', familyId: 'f1', password: 'x' })
    });
    const res = await request(app).post('/api/auth/register').send({ username: 'u', email: 'a@b.com', password: 'pass123', role: 'primary_user' });
    expect(res.status).toBe(201);
    expect(User.create).toHaveBeenCalled();
  });

  test('/me returns user profile when token valid', async () => {
    const token = jwt.sign({ userId: 'u1', role: 'primary_user' }, process.env.JWT_SECRET || config.security.jwtSecret, { expiresIn: '1h' });
    User.findById.mockReturnValue({ select: jest.fn().mockResolvedValue({ _id: 'u1', email: 'a@b.com' }) });
    const res = await request(app).get('/api/auth/me').set('authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe('a@b.com');
  });
});
