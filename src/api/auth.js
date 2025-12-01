// src/api/auth.js
// Authentication API for CareBridge - Multigenerational Family Health Chatbot
// Handles user authentication with cultural sensitivity and privacy protection

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../../config.json');

const router = express.Router();

// Mock user data structure - in real app, this would be from database
let mockUsers = [
  {
    id: '1',
    username: 'mother123',
    email: 'mother@example.com',
    password: '$2a$10$8K1p/a074N4q4mUYJG7p4OyJOSFvbj89ji74N4q4mUYJG7p4OyJOS', // 'password123' hashed
    role: 'primary_user', // mother/caregiver
    familyId: 'family_001',
    profile: {
      name: 'Fatima',
      age: 28,
      cultural_background: 'South Asian',
      language_preference: 'en'
    }
  },
  {
    id: '2',
    username: 'grandmother456',
    email: 'grandmother@example.com',
    password: '$2a$10$8K1p/a074N4q4mUYJG7p4OyJOSFvbj89ji74N4q4mUYJG7p4OyJOS', // 'password123' hashed
    role: 'decision_maker', // elder family member
    familyId: 'family_001',
    profile: {
      name: 'Amina',
      age: 58,
      cultural_background: 'South Asian',
      language_preference: 'ur'
    }
  }
];

// Helper function to generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    { 
      userId: user.id, 
      email: user.email, 
      role: user.role,
      familyId: user.familyId 
    },
    config.security.jwtSecret,
    { expiresIn: config.security.jwtExpiry }
  );
};

// Register endpoint
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, role, familyId, profile } = req.body;

    // Validate input
    if (!username || !email || !password || !role) {
      return res.status(400).json({ 
        error: 'Username, email, password, and role are required' 
      });
    }

    // Check if user already exists
    const existingUser = mockUsers.find(u => u.email === email || u.username === username);
    if (existingUser) {
      return res.status(409).json({ 
        error: 'User with this email or username already exists' 
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = {
      id: (mockUsers.length + 1).toString(),
      username,
      email,
      password: hashedPassword,
      role,
      familyId: familyId || null, // Can be null if creating first family member
      profile: profile || {}
    };

    mockUsers.push(newUser);

    // Generate token
    const token = generateToken(newUser);

    // Return user info without password
    const { password: _, ...userWithoutPassword } = newUser;
    
    res.status(201).json({
      message: 'User registered successfully',
      user: userWithoutPassword,
      token
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      error: 'Internal server error during registration' 
    });
  }
});

// Login endpoint
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ 
        error: 'Email and password are required' 
      });
    }

    // Find user
    const user = mockUsers.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ 
        error: 'Invalid email or password' 
      });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ 
        error: 'Invalid email or password' 
      });
    }

    // Generate token
    const token = generateToken(user);

    // Return user info without password
    const { password: _, ...userWithoutPassword } = user;
    
    res.status(200).json({
      message: 'Login successful',
      user: userWithoutPassword,
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      error: 'Internal server error during login' 
    });
  }
});

// Multi-user family registration endpoint
router.post('/register-family', async (req, res) => {
  try {
    const { primaryUser, familyMembers } = req.body;

    if (!primaryUser || !Array.isArray(familyMembers)) {
      return res.status(400).json({ 
        error: 'Primary user and family members array are required' 
      });
    }

    // Create family ID
    const familyId = `family_${Date.now()}`;

    // Register primary user
    const primaryUserData = {
      ...primaryUser,
      role: 'primary_user',
      familyId
    };

    const primaryHashedPassword = await bcrypt.hash(primaryUserData.password, 10);
    const primaryUserObj = {
      id: (mockUsers.length + 1).toString(),
      ...primaryUserData,
      password: primaryHashedPassword,
    };

    mockUsers.push(primaryUserObj);

    // Register family members
    const registeredFamilyMembers = [];
    for (const member of familyMembers) {
      const memberHashedPassword = await bcrypt.hash(member.password, 10);
      const memberObj = {
        id: (mockUsers.length + 1).toString(),
        ...member,
        role: member.role || 'decision_maker',
        familyId,
        password: memberHashedPassword,
      };
      
      mockUsers.push(memberObj);
      registeredFamilyMembers.push(memberObj);
    }

    // Generate token for primary user
    const token = generateToken(primaryUserObj);

    // Return success response
    const { password: _, ...primaryUserWithoutPassword } = primaryUserObj;
    const familyMembersWithoutPasswords = registeredFamilyMembers.map(({ password, ...member }) => member);
    
    res.status(201).json({
      message: 'Family registered successfully',
      primaryUser: primaryUserWithoutPassword,
      familyMembers: familyMembersWithoutPasswords,
      familyId,
      token
    });
  } catch (error) {
    console.error('Family registration error:', error);
    res.status(500).json({ 
      error: 'Internal server error during family registration' 
    });
  }
});

// Token verification middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, config.security.jwtSecret, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Get current user endpoint
router.get('/me', authenticateToken, (req, res) => {
  try {
    const user = mockUsers.find(u => u.id === req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { password: _, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update user profile endpoint
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const updates = req.body;

    const userIndex = mockUsers.findIndex(u => u.id === userId);
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update user profile
    mockUsers[userIndex] = {
      ...mockUsers[userIndex],
      profile: {
        ...mockUsers[userIndex].profile,
        ...updates.profile
      },
      ...Object.keys(updates).filter(key => key !== 'profile').reduce((obj, key) => {
        obj[key] = updates[key];
        return obj;
      }, {})
    };

    const { password: _, ...updatedUser } = mockUsers[userIndex];
    res.json({
      message: 'Profile updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;