// src/api/users.js
// User Management API for CareBridge - Multigenerational Family Health Chatbot
// Handles user profiles, roles, and cultural settings

const express = require('express');
const config = require('../../config.json');

const router = express.Router();

// Mock user data - in real app, this would be from database
let mockUsers = [
  {
    id: '1',
    username: 'mother123',
    email: 'mother@example.com',
    role: 'primary_user',
    familyId: 'family_001',
    profile: {
      name: 'Fatima',
      age: 28,
      cultural_background: 'South Asian',
      language_preference: 'en',
      health_concerns: ['pregnancy', 'child_nutrition'],
      privacy_settings: {
        shared_device: true,
        family_access_level: 'limited',
        sensitive_topics: ['contraception', 'mental_health']
      }
    },
    createdAt: new Date('2023-01-15'),
    lastActive: new Date('2023-11-30')
  },
  {
    id: '2',
    username: 'grandmother456',
    email: 'grandmother@example.com',
    role: 'decision_maker',
    familyId: 'family_001',
    profile: {
      name: 'Amina',
      age: 58,
      cultural_background: 'South Asian',
      language_preference: 'ur',
      health_concerns: ['diabetes', 'hypertension'],
      privacy_settings: {
        shared_device: true,
        family_access_level: 'full',
        sensitive_topics: []
      }
    },
    createdAt: new Date('2023-01-15'),
    lastActive: new Date('2023-11-29')
  }
];

// Get all users for a family
router.get('/family/:familyId', (req, res) => {
  try {
    const { familyId } = req.params;
    const familyUsers = mockUsers.filter(user => user.familyId === familyId);
    
    if (!familyUsers.length) {
      return res.status(404).json({ error: 'No users found for this family' });
    }

    // Remove sensitive information before sending response
    const usersWithoutPasswords = familyUsers.map(({ password, ...user }) => user);
    
    res.json({
      message: `Found ${usersWithoutPasswords.length} users in family ${familyId}`,
      users: usersWithoutPasswords
    });
  } catch (error) {
    console.error('Get family users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user by ID
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const user = mockUsers.find(u => u.id === id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Remove sensitive information before sending response
    const { password, ...userWithoutPassword } = user;
    
    res.json({ user: userWithoutPassword });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update user cultural preferences
router.put('/:id/cultural-preferences', (req, res) => {
  try {
    const { id } = req.params;
    const { cultural_background, language_preference, communication_style } = req.body;

    const userIndex = mockUsers.findIndex(u => u.id === id);
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update cultural preferences
    mockUsers[userIndex].profile.cultural_background = cultural_background || mockUsers[userIndex].profile.cultural_background;
    mockUsers[userIndex].profile.language_preference = language_preference || mockUsers[userIndex].profile.language_preference;
    mockUsers[userIndex].profile.communication_style = communication_style || mockUsers[userIndex].profile.communication_style;

    // Remove sensitive information before sending response
    const { password, ...updatedUser } = mockUsers[userIndex];
    
    res.json({
      message: 'Cultural preferences updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('Update cultural preferences error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update privacy settings
router.put('/:id/privacy-settings', (req, res) => {
  try {
    const { id } = req.params;
    const { shared_device, family_access_level, sensitive_topics } = req.body;

    const userIndex = mockUsers.findIndex(u => u.id === id);
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update privacy settings
    if (shared_device !== undefined) {
      mockUsers[userIndex].profile.privacy_settings.shared_device = shared_device;
    }
    if (family_access_level) {
      mockUsers[userIndex].profile.privacy_settings.family_access_level = family_access_level;
    }
    if (Array.isArray(sensitive_topics)) {
      mockUsers[userIndex].profile.privacy_settings.sensitive_topics = sensitive_topics;
    }

    // Remove sensitive information before sending response
    const { password, ...updatedUser } = mockUsers[userIndex];
    
    res.json({
      message: 'Privacy settings updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('Update privacy settings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get cultural insights for a family
router.get('/family/:familyId/cultural-insights', (req, res) => {
  try {
    const { familyId } = req.params;
    const familyUsers = mockUsers.filter(user => user.familyId === familyId);
    
    if (!familyUsers.length) {
      return res.status(404).json({ error: 'No users found for this family' });
    }

    // Extract cultural insights
    const culturalInsights = {
      familyId,
      uniqueCulturalBackgrounds: [...new Set(familyUsers.map(u => u.profile.cultural_background))],
      primaryLanguages: [...new Set(familyUsers.map(u => u.profile.language_preference))],
      communicationStyles: [...new Set(familyUsers.map(u => u.profile.communication_style || 'not_set'))],
      privacyPatterns: {
        sharedDeviceUsers: familyUsers.filter(u => u.profile.privacy_settings.shared_device).length,
        accessLevels: familyUsers.reduce((acc, u) => {
          const level = u.profile.privacy_settings.family_access_level;
          acc[level] = (acc[level] || 0) + 1;
          return acc;
        }, {})
      },
      healthConcerns: [...new Set(familyUsers.flatMap(u => u.profile.health_concerns || []))]
    };

    res.json({
      message: `Cultural insights for family ${familyId}`,
      insights: culturalInsights
    });
  } catch (error) {
    console.error('Get cultural insights error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update last active timestamp
router.put('/:id/last-active', (req, res) => {
  try {
    const { id } = req.params;

    const userIndex = mockUsers.findIndex(u => u.id === id);
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    mockUsers[userIndex].lastActive = new Date();

    res.json({
      message: 'Last active timestamp updated successfully',
      lastActive: mockUsers[userIndex].lastActive
    });
  } catch (error) {
    console.error('Update last active error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;