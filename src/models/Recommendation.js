// src/models/Recommendation.js
// Recommendation model for CareBridge - Multigenerational Family Health Chatbot
// Defines the health recommendation schema for the Mongoose database

const mongoose = require('mongoose');

// Cultural Adaptation Subschema
const culturalAdaptationSchema = new mongoose.Schema({
  culturallyAdapted: {
    type: Boolean,
    default: true
  },
  culturalContext: {
    type: String,
    enum: [
      'South Asian', 'Middle Eastern', 'Sub-Saharan African', 
      'Hispanic/Latino', 'East Asian', 'Southeast Asian', 
      'European', 'North American', 'Other'
    ]
  },
  translations: {
    // Multiple language translations of the recommendation
    en: String,
    ur: String,
    hi: String,
    ar: String,
    sw: String,
    // Add more languages as needed
  },
  traditionalIntegration: {
    // How the recommendation integrates with traditional practices
    compatiblePractices: [String],
    modificationNotes: String,
    culturalConsiderations: [String]
  }
}, { _id: false });

// Recommendation Schema
const recommendationSchema = new mongoose.Schema({
  familyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Family',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: [
      'nutrition', 'lifestyle', 'medication_adherence', 
      'exercise', 'mental_health', 'preventive_care', 
      'symptom_management', 'traditional_integration', 'other'
    ]
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  targetAudience: {
    type: String,
    enum: ['individual', 'family', 'decision_maker', 'all'],
    default: 'individual'
  },
  culturalAdaptation: {
    type: culturalAdaptationSchema,
    default: () => ({})
  },
  evidenceLevel: {
    type: String,
    enum: ['high', 'moderate', 'low', 'expert_opinion'],
    default: 'moderate'
  },
  effectivenessTracking: {
    // How the effectiveness of this recommendation is or will be tracked
    tracked: {
      type: Boolean,
      default: false
    },
    metrics: [{
      name: String, // e.g., 'adherence', 'symptom_improvement'
      targetValue: Number,
      currentValue: Number,
      unit: String
    }],
    startDate: Date,
    endDate: Date,
    status: {
      type: String,
      enum: ['pending', 'active', 'completed', 'discontinued'],
      default: 'pending'
    }
  },
  deliveryPreferences: {
    // How and when to deliver this recommendation
    channels: [{
      type: String,
      enum: ['app_notification', 'sms', 'email', 'voice_message']
    }],
    frequency: {
      type: String,
      enum: ['one_time', 'daily', 'weekly', 'monthly', 'as_needed']
    },
    optimalTime: String, // Best time to send based on user data
    familyInvolvement: {
      type: Boolean,
      default: false
    }
  },
  source: {
    type: String,
    default: 'system_generated'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isEmergency: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp before saving
recommendationSchema.pre('save', function(next) {
  this.updatedAt = Date.now;
  next();
});

// Indexes for performance
recommendationSchema.index({ familyId: 1 });
recommendationSchema.index({ userId: 1 });
recommendationSchema.index({ type: 1 });
recommendationSchema.index({ priority: 1 });
recommendationSchema.index({ createdAt: -1 });
recommendationSchema.index({ isEmergency: 1, createdAt: -1 });
recommendationSchema.index({ 'culturalAdaptation.culturalContext': 1 });

// Methods for recommendation management
recommendationSchema.methods.updateEffectiveness = function(newValue, metricName) {
  const metric = this.effectivenessTracking.metrics.find(m => m.name === metricName);
  if (metric) {
    metric.currentValue = newValue;
  }
  return this.save();
};

recommendationSchema.methods.markAsDelivered = function() {
  // In a real system, this might track delivery status
  return this.save();
};

recommendationSchema.methods.deactivate = function() {
  this.isActive = false;
  return this.save();
};

module.exports = mongoose.model('Recommendation', recommendationSchema);