const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const User = require('../models/User');
const config = require('../../config.json');

const router = express.Router();

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: { error: 'Too many login attempts. Please try again later.' } });
const JWT_SECRET = process.env.JWT_SECRET || config.security.jwtSecret;
const JWT_EXPIRY = process.env.JWT_EXPIRY || config.security.jwtExpiry;

function generateToken(user) {
  return jwt.sign(
    { userId: String(user._id), email: user.email, role: user.role, familyId: user.familyId ? String(user.familyId) : null },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRY }
  );
}

router.post('/register', async (req, res) => {
  try {
    const { username, email, password, role, familyId, profile } = req.body;
    if (!username || !email || !password || !role) {
      return res.status(400).json({ error: 'Username, email, password, and role are required' });
    }

    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) return res.status(409).json({ error: 'User with this email or username already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const resolvedFamilyId = familyId || new mongoose.Types.ObjectId();
    const user = await User.create({ username, email, password: hashedPassword, role, familyId: resolvedFamilyId, profile: profile || { name: username } });
    const token = generateToken(user);
    const safeUser = user.toObject();
    delete safeUser.password;

    return res.status(201).json({ message: 'User registered successfully', user: safeUser, token });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error during registration' });
  }
});

router.post('/login', loginLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ error: 'Invalid email or password' });

    user.lastActive = new Date();
    await user.save();

    const token = generateToken(user);
    const safeUser = user.toObject();
    delete safeUser.password;

    return res.json({ message: 'Login successful', user: safeUser, token });
  } catch {
    return res.status(500).json({ error: 'Internal server error during login' });
  }
});

const { authenticateToken } = require('../middleware/auth');

router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json({ user });
  } catch {
    return res.status(500).json({ error: 'Internal server error while fetching profile' });
  }
});

module.exports = router;
