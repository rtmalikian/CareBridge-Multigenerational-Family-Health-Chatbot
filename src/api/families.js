// src/api/families.js
// Family Management API for CareBridge - Multigenerational Family Health Chatbot
// Handles family units, relationships, and shared health management

const express = require('express');
const config = require('../../config.json');

const router = express.Router();

// Mock family data - in real app, this would be from database
let mockFamilies = [
  {
    id: 'family_001',
    name: 'Ahmed Family',
    members: [
      { userId: '1', role: 'primary_user', relationship: 'mother' },
      { userId: '2', role: 'decision_maker', relationship: 'grandmother' },
      { userId: '3', role: 'family_member', relationship: 'husband' }
    ],
    settings: {
      privacy_level: 'family',
      communication_preferences: {
        primary_language: 'en',
        secondary_language: 'ur',
        notification_preferences: {
          sms: true,
          app: true,
          family_notifications: true
        }
      },
      cultural_practices: {
        dietary_restrictions: ['halal'],
        medical_practice_preferences: ['integrative_medicine'],
        emergency_contacts: ['+1234567890', '+0987654321']
      }
    },
    createdAt: new Date('2023-01-15'),
    updatedAt: new Date('2023-11-30')
  }
];

// Mock user data for reference
const mockUsers = [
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
      language_preference: 'en'
    }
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
      language_preference: 'ur'
    }
  },
  {
    id: '3',
    username: 'husband789',
    email: 'husband@example.com',
    role: 'family_member',
    familyId: 'family_001',
    profile: {
      name: 'Khalid',
      age: 32,
      cultural_background: 'South Asian',
      language_preference: 'en'
    }
  }
];

// Get family by ID
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const family = mockFamilies.find(f => f.id === id);
    
    if (!family) {
      return res.status(404).json({ error: 'Family not found' });
    }

    res.json({ family });
  } catch (error) {
    console.error('Get family error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create a new family
router.post('/', (req, res) => {
  try {
    const { name, members, settings } = req.body;

    if (!name || !Array.isArray(members) || members.length === 0) {
      return res.status(400).json({ 
        error: 'Family name and at least one member are required' 
      });
    }

    // Generate family ID
    const familyId = `family_${Date.now()}`;
    
    const newFamily = {
      id: familyId,
      name,
      members: members.map(member => ({
        userId: member.userId,
        role: member.role || 'family_member',
        relationship: member.relationship || 'other'
      })),
      settings: settings || {
        privacy_level: 'family',
        communication_preferences: {
          primary_language: 'en',
          notification_preferences: {
            sms: false,
            app: true,
            family_notifications: true
          }
        },
        cultural_practices: {
          dietary_restrictions: [],
          medical_practice_preferences: [],
          emergency_contacts: []
        }
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };

    mockFamilies.push(newFamily);

    res.status(201).json({
      message: 'Family created successfully',
      family: newFamily
    });
  } catch (error) {
    console.error('Create family error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update family settings
router.put('/:id/settings', (req, res) => {
  try {
    const { id } = req.params;
    const { settings } = req.body;

    const familyIndex = mockFamilies.findIndex(f => f.id === id);
    if (familyIndex === -1) {
      return res.status(404).json({ error: 'Family not found' });
    }

    // Update settings while preserving existing data
    mockFamilies[familyIndex].settings = {
      ...mockFamilies[familyIndex].settings,
      ...settings,
      updatedAt: new Date()
    };

    res.json({
      message: 'Family settings updated successfully',
      family: mockFamilies[familyIndex]
    });
  } catch (error) {
    console.error('Update family settings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add family member
router.post('/:id/members', (req, res) => {
  try {
    const { id } = req.params;
    const { userId, role, relationship } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    const familyIndex = mockFamilies.findIndex(f => f.id === id);
    if (familyIndex === -1) {
      return res.status(404).json({ error: 'Family not found' });
    }

    // Check if user is already a member
    const existingMember = mockFamilies[familyIndex].members.find(m => m.userId === userId);
    if (existingMember) {
      return res.status(409).json({ error: 'User is already a member of this family' });
    }

    // Add new member
    const newMember = {
      userId,
      role: role || 'family_member',
      relationship: relationship || 'other'
    };

    mockFamilies[familyIndex].members.push(newMember);
    mockFamilies[familyIndex].updatedAt = new Date();

    res.status(201).json({
      message: 'Family member added successfully',
      family: mockFamilies[familyIndex]
    });
  } catch (error) {
    console.error('Add family member error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Remove family member
router.delete('/:id/members/:userId', (req, res) => {
  try {
    const { id, userId } = req.params;

    const familyIndex = mockFamilies.findIndex(f => f.id === id);
    if (familyIndex === -1) {
      return res.status(404).json({ error: 'Family not found' });
    }

    const memberIndex = mockFamilies[familyIndex].members.findIndex(m => m.userId === userId);
    if (memberIndex === -1) {
      return res.status(404).json({ error: 'Family member not found' });
    }

    // Don't allow removal of the last member
    if (mockFamilies[familyIndex].members.length <= 1) {
      return res.status(400).json({ error: 'Cannot remove the last family member' });
    }

    // Remove member
    mockFamilies[familyIndex].members.splice(memberIndex, 1);
    mockFamilies[familyIndex].updatedAt = new Date();

    res.json({
      message: 'Family member removed successfully',
      family: mockFamilies[familyIndex]
    });
  } catch (error) {
    console.error('Remove family member error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get family members with details
router.get('/:id/members', (req, res) => {
  try {
    const { id } = req.params;
    const family = mockFamilies.find(f => f.id === id);
    
    if (!family) {
      return res.status(404).json({ error: 'Family not found' });
    }

    // Get detailed member information
    const detailedMembers = family.members.map(member => {
      const user = mockUsers.find(u => u.id === member.userId);
      if (user) {
        return {
          ...member,
          profile: {
            name: user.profile.name,
            age: user.profile.age,
            cultural_background: user.profile.cultural_background,
            language_preference: user.profile.language_preference
          }
        };
      }
      return member;
    });

    res.json({
      message: `Found ${detailedMembers.length} members in family ${id}`,
      members: detailedMembers
    });
  } catch (error) {
    console.error('Get family members error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get family health summary
router.get('/:id/health-summary', (req, res) => {
  try {
    const { id } = req.params;
    const family = mockFamilies.find(f => f.id === id);
    
    if (!family) {
      return res.status(404).json({ error: 'Family not found' });
    }

    // This would normally come from a health records database
    // For now, we'll create a mock health summary
    const healthSummary = {
      familyId: id,
      totalMembers: family.members.length,
      activeHealthConcerns: [
        { member: 'Fatima', concern: 'Pregnancy monitoring' },
        { member: 'Amina', concern: 'Diabetes management' },
        { member: 'Khalid', concern: 'Stress management' }
      ],
      upcomingAppointments: [
        { member: 'Fatima', date: '2023-12-10', type: 'Prenatal checkup' },
        { member: 'Amina', date: '2023-12-15', type: 'Diabetes follow-up' }
      ],
      medicationAdherence: {
        averageAdherence: 85,
        lowAdherenceMembers: ['Amina']
      },
      healthAchievements: [
        { member: 'Khalid', achievement: 'Blood pressure improved' }
      ]
    };

    res.json({
      message: `Health summary for family ${id}`,
      healthSummary
    });
  } catch (error) {
    console.error('Get health summary error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get family cultural profile
router.get('/:id/cultural-profile', (req, res) => {
  try {
    const { id } = req.params;
    const family = mockFamilies.find(f => f.id === id);
    
    if (!family) {
      return res.status(404).json({ error: 'Family not found' });
    }

    // Gather cultural information from family members
    const culturalProfile = {
      familyId: id,
      culturalBackgrounds: [...new Set(family.members.map(m => {
        const user = mockUsers.find(u => u.id === m.userId);
        return user ? user.profile.cultural_background : null;
      }).filter(Boolean))],
      primaryLanguages: [...new Set(family.members.map(m => {
        const user = mockUsers.find(u => u.id === m.userId);
        return user ? user.profile.language_preference : null;
      }).filter(Boolean))],
      culturalPractices: family.settings.cultural_practices,
      communicationPatterns: {
        decisionMakers: family.members.filter(m => m.role === 'decision_maker').map(m => {
          const user = mockUsers.find(u => u.id === m.userId);
          return user ? { name: user.profile.name, relationship: m.relationship } : null;
        }).filter(Boolean)
      }
    };

    res.json({
      message: `Cultural profile for family ${id}`,
      culturalProfile
    });
  } catch (error) {
    console.error('Get cultural profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;