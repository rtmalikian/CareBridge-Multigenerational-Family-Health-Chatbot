// src/api/health.js
// Health Management API for CareBridge - Multigenerational Family Health Chatbot
// Handles health records, recommendations, and culturally-sensitive health information

const express = require('express');
const config = require('../../config.json');

const router = express.Router();

// Mock health data - in real app, this would be from database
let mockHealthRecords = [
  {
    id: 'hr_001',
    userId: '1',
    familyId: 'family_001',
    recordType: 'pregnancy',
    data: {
      lastMenstrualPeriod: '2023-06-01',
      estimatedDueDate: '2024-03-08',
      currentWeek: 28,
      healthStatus: 'normal',
      appointments: [
        { date: '2023-12-10', type: 'prenatal', provider: 'Dr. Smith' },
        { date: '2024-01-14', type: 'ultrasound', provider: 'City Hospital' }
      ]
    },
    createdAt: new Date('2023-06-01'),
    updatedAt: new Date('2023-11-30')
  },
  {
    id: 'hr_002',
    userId: '2',
    familyId: 'family_001',
    recordType: 'chronic_condition',
    data: {
      condition: 'diabetes',
      diagnosisDate: '2020-03-15',
      currentMedications: ['Metformin 500mg', 'Gliclazide 30mg'],
      lastHbA1c: 7.2,
      healthStatus: 'stable',
      appointments: [
        { date: '2023-12-15', type: 'diabetes follow-up', provider: 'Endocrinologist' }
      ]
    },
    createdAt: new Date('2020-03-15'),
    updatedAt: new Date('2023-11-28')
  }
];

// Mock health recommendations
let mockRecommendations = [
  {
    id: 'rec_001',
    familyId: 'family_001',
    userId: '1',
    type: 'nutrition',
    title: 'Iron-Rich Foods for Pregnancy',
    content: {
      en: 'Include leafy greens, lean meats, and fortified cereals to meet your iron needs during pregnancy.',
      ur: 'حمل کے دوران اپنی آئرن کی ضروریات کو پورا کرنے کے لیے پتی والی سبزیاں، پتلی گوشت اور م fortified اناج شامل کریں۔'
    },
    culturallyAdapted: true,
    priority: 'high',
    createdAt: new Date('2023-11-30')
  },
  {
    id: 'rec_002',
    familyId: 'family_001',
    userId: '2',
    type: 'lifestyle',
    title: 'Diabetes-Friendly Activities',
    content: {
      en: 'Regular walking and gentle exercise can help manage blood sugar levels. Consider culturally appropriate activities.',
      ur: 'ریگولر چہل قدمی اور ہلکی مشقیں خون میں شکر کو کنٹرول کرنے میں مدد کر سکتی ہیں۔ ثقافتی طور پر مناسب سرگرمیوں پر غور کریں۔'
    },
    culturallyAdapted: true,
    priority: 'medium',
    createdAt: new Date('2023-11-29')
  }
];

// Get health records for a user
router.get('/user/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const userRecords = mockHealthRecords.filter(record => record.userId === userId);
    
    res.json({
      message: `Found ${userRecords.length} health records for user ${userId}`,
      records: userRecords
    });
  } catch (error) {
    console.error('Get user health records error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get health records for a family
router.get('/family/:familyId', (req, res) => {
  try {
    const { familyId } = req.params;
    const familyRecords = mockHealthRecords.filter(record => record.familyId === familyId);
    
    res.json({
      message: `Found ${familyRecords.length} health records for family ${familyId}`,
      records: familyRecords
    });
  } catch (error) {
    console.error('Get family health records error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add new health record
router.post('/record', (req, res) => {
  try {
    const { userId, familyId, recordType, data } = req.body;

    if (!userId || !familyId || !recordType || !data) {
      return res.status(400).json({ 
        error: 'User ID, family ID, record type, and data are required' 
      });
    }

    const newRecord = {
      id: `hr_${Date.now()}`,
      userId,
      familyId,
      recordType,
      data,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    mockHealthRecords.push(newRecord);

    res.status(201).json({
      message: 'Health record created successfully',
      record: newRecord
    });
  } catch (error) {
    console.error('Create health record error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update health record
router.put('/record/:id', (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const recordIndex = mockHealthRecords.findIndex(record => record.id === id);
    if (recordIndex === -1) {
      return res.status(404).json({ error: 'Health record not found' });
    }

    // Update record
    mockHealthRecords[recordIndex] = {
      ...mockHealthRecords[recordIndex],
      ...updates,
      updatedAt: new Date()
    };

    res.json({
      message: 'Health record updated successfully',
      record: mockHealthRecords[recordIndex]
    });
  } catch (error) {
    console.error('Update health record error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get personalized health recommendations
router.get('/recommendations/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const { type, priority } = req.query;

    let userRecommendations = mockRecommendations.filter(rec => rec.userId === userId);

    // Filter by type if provided
    if (type) {
      userRecommendations = userRecommendations.filter(rec => rec.type === type);
    }

    // Filter by priority if provided
    if (priority) {
      userRecommendations = userRecommendations.filter(rec => rec.priority === priority);
    }

    res.json({
      message: `Found ${userRecommendations.length} recommendations for user ${userId}`,
      recommendations: userRecommendations
    });
  } catch (error) {
    console.error('Get recommendations error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get family health recommendations
router.get('/family/:familyId/recommendations', (req, res) => {
  try {
    const { familyId } = req.params;
    const { type, priority } = req.query;

    let familyRecommendations = mockRecommendations.filter(rec => rec.familyId === familyId);

    // Filter by type if provided
    if (type) {
      familyRecommendations = familyRecommendations.filter(rec => rec.type === type);
    }

    // Filter by priority if provided
    if (priority) {
      familyRecommendations = familyRecommendations.filter(rec => rec.priority === priority);
    }

    res.json({
      message: `Found ${familyRecommendations.length} recommendations for family ${familyId}`,
      recommendations: familyRecommendations
    });
  } catch (error) {
    console.error('Get family recommendations error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add new health recommendation
router.post('/recommendations', (req, res) => {
  try {
    const { familyId, userId, type, title, content, priority } = req.body;

    if (!familyId || !userId || !type || !title || !content) {
      return res.status(400).json({ 
        error: 'Family ID, user ID, type, title, and content are required' 
      });
    }

    const newRecommendation = {
      id: `rec_${Date.now()}`,
      familyId,
      userId,
      type,
      title,
      content,
      culturallyAdapted: true, // All recommendations are culturally adapted
      priority: priority || 'medium',
      createdAt: new Date()
    };

    mockRecommendations.push(newRecommendation);

    res.status(201).json({
      message: 'Health recommendation created successfully',
      recommendation: newRecommendation
    });
  } catch (error) {
    console.error('Create recommendation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get culturally adapted health information
router.get('/cultural-info/:topic', (req, res) => {
  try {
    const { topic } = req.params;
    const { language, cultural_background } = req.query;

    // This would normally come from a database with culturally-specific health information
    // For now, we'll return mock culturally adapted content
    const culturalInfo = {
      topic,
      language: language || 'en',
      culturalContext: cultural_background || 'general',
      culturallyAdaptedContent: {
        en: getCulturallyAdaptedContent(topic, 'en', cultural_background),
        ur: getCulturallyAdaptedContent(topic, 'ur', cultural_background)
      },
      traditionalPractices: getTraditionalPractices(topic, cultural_background),
      integrationNotes: getIntegrationNotes(topic, cultural_background)
    };

    res.json({
      message: `Culturally adapted health information for ${topic}`,
      info: culturalInfo
    });
  } catch (error) {
    console.error('Get cultural info error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Helper functions for generating culturally adapted content
function getCulturallyAdaptedContent(topic, language, culturalContext) {
  const baseContent = {
    pregnancy: {
      en: 'Evidence-based information about pregnancy care.',
      ur: 'حمل کے بارے میں ثبوت پر مبنی معلومات۔'
    },
    nutrition: {
      en: 'Nutritional guidelines adapted to local food practices.',
      ur: 'مقامی خوراک کی عادات کے مطابق غذائی ہدایات۔'
    },
    diabetes: {
      en: 'Diabetes management strategies that consider cultural dietary practices.',
      ur: 'شугر کے مسائل کا حل جو ثقافتی غذائی عادات کو مدنظر رکھتا ہو۔'
    }
  };

  const content = baseContent[topic] || baseContent.nutrition;
  return content[language] || content.en;
}

function getTraditionalPractices(topic, culturalContext) {
  const practices = {
    pregnancy: ['Warm water baths', 'Specific dietary herbs', 'Rest during certain times'],
    nutrition: ['Seasonal eating patterns', 'Community food sharing', 'Fasting practices'],
    diabetes: ['Herbal remedies', 'Specific meal timing', 'Community healing rituals']
  };

  return practices[topic] || practices.nutrition;
}

function getIntegrationNotes(topic, culturalContext) {
  return {
    compatibility: 'High',
    considerations: [
      'Consult with healthcare provider',
      'Monitor for any adverse reactions',
      'Track effectiveness over time'
    ],
    resources: [
      'Local community health worker',
      'Trusted medical professional',
      'Verified online resources'
    ]
  };
}

// Get health milestone tracking
router.get('/milestones/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const { type } = req.query;

    // Mock milestone data
    const milestones = {
      pregnancy: [
        { week: 12, title: 'First Trimester Complete', achieved: true, date: '2023-08-20' },
        { week: 16, title: 'Gender Reveal Scan', achieved: true, date: '2023-09-15' },
        { week: 20, title: 'Halfway Mark', achieved: true, date: '2023-10-20' },
        { week: 24, title: 'Breathing Easy', achieved: false, date: '2023-11-15' },
        { week: 28, title: 'Third Trimester Begins', achieved: true, date: '2023-11-30' },
        { week: 32, title: 'Baby Position Check', achieved: false, date: '2023-12-25' },
        { week: 36, title: 'Final Month', achieved: false, date: '2024-01-20' }
      ],
      child_development: [
        { month: 2, title: 'First Smile', achieved: true, date: '2023-03-15' },
        { month: 4, title: 'Rolling Over', achieved: true, date: '2023-05-20' },
        { month: 6, title: 'Sitting Up', achieved: true, date: '2023-07-10' },
        { month: 8, title: 'Crawling', achieved: false, date: '2023-09-05' },
        { month: 12, title: 'Standing', achieved: false, date: '2023-12-25' }
      ],
      chronic_condition: [
        { month: 1, title: 'Initial Assessment', achieved: true, date: '2020-04-15' },
        { month: 3, title: 'Treatment Plan Established', achieved: true, date: '2020-06-15' },
        { month: 6, title: '90-Day Review', achieved: true, date: '2020-09-15' },
        { month: 12, title: 'Annual Review', achieved: false, date: '2024-03-15' }
      ]
    };

    const milestoneType = type || 'pregnancy';
    const userMilestones = milestones[milestoneType] || milestones.pregnancy;

    res.json({
      message: `Health milestones for user ${userId}`,
      type: milestoneType,
      milestones: userMilestones
    });
  } catch (error) {
    console.error('Get milestones error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Emergency protocols endpoint
router.post('/emergency/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const { emergencyType, severity, familyNotification } = req.body;

    // This would trigger actual emergency protocols in a real system
    // For now, we'll return a mock response
    
    const emergencyResponse = {
      emergencyId: `emg_${Date.now()}`,
      userId,
      emergencyType,
      severity,
      status: 'notified',
      timestamp: new Date(),
      familyNotificationSent: familyNotification || false,
      nextSteps: [
        'Contact emergency services immediately',
        'Inform family decision makers',
        'Follow up with primary healthcare provider'
      ]
    };

    // In a real system, this would trigger notifications, alerts, etc.
    console.log(`Emergency protocol triggered: ${JSON.stringify(emergencyResponse)}`);

    res.status(201).json({
      message: 'Emergency protocol initiated',
      response: emergencyResponse
    });
  } catch (error) {
    console.error('Emergency protocol error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;