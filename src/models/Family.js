// src/models/Family.js
// Family model for CareBridge - Multigenerational Family Health Chatbot
// Defines the family unit schema for the Mongoose database

const mongoose = require('mongoose');

// Family Member Subschema
const familyMemberSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  role: {
    type: String,
    enum: ['primary_user', 'decision_maker', 'family_member', 'healthcare_provider'],
    required: true
  },
  relationship: {
    type: String,
    enum: [
      'mother', 'father', 'son', 'daughter', 
      'grandmother', 'grandfather', 'sister', 
      'brother', 'aunt', 'uncle', 'cousin', 
      'spouse', 'other'
    ],
    required: true
  },
  permissions: {
    health_access: {
      type: String,
      enum: ['none', 'read', 'read_write'],
      default: 'read'
    },
    decision_making: {
      type: Boolean,
      default: false
    }
  }
}, { _id: false });

// Communication Preferences Subschema
const communicationPreferencesSchema = new mongoose.Schema({
  primary_language: {
    type: String,
    default: 'en'
  },
  secondary_language: {
    type: String
  },
  notification_preferences: {
    sms: {
      type: Boolean,
      default: false
    },
    app: {
      type: Boolean,
      default: true
    },
    email: {
      type: Boolean,
      default: false
    },
    family_notifications: {
      type: Boolean,
      default: true
    }
  }
}, { _id: false });

// Cultural Practices Subschema
const culturalPracticesSchema = new mongoose.Schema({
  dietary_restrictions: [{
    type: String,
    enum: ['halal', 'kosher', 'vegetarian', 'vegan', 'lacto-vegetarian', 'personal_choice', 'other']
  }],
  medical_practice_preferences: [{
    type: String,
    enum: ['western_medicine', 'traditional_medicine', 'integrative_medicine', 'other']
  }],
  religious_observances: [{
    type: String
  }],
  emergency_contacts: [{
    name: String,
    relationship: String,
    phone: String,
    priority: {
      type: Number,
      min: 1,
      max: 5,
      default: 3
    }
  }]
}, { _id: false });

// Family Schema
const familySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  members: [familyMemberSchema],
  settings: {
    privacy_level: {
      type: String,
      enum: ['family', 'extended_family', 'community', 'public'],
      default: 'family'
    },
    communication_preferences: {
      type: communicationPreferencesSchema,
      default: () => ({})
    },
    cultural_practices: {
      type: culturalPracticesSchema,
      default: () => ({})
    }
  },
  isActive: {
    type: Boolean,
    default: true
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

// Add family member method
familySchema.methods.addFamilyMember = function(userId, role, relationship) {
  this.members.push({
    userId,
    role,
    relationship
  });
  return this.save();
};

// Remove family member method
familySchema.methods.removeFamilyMember = function(userId) {
  this.members = this.members.filter(member => 
    member.userId.toString() !== userId.toString()
  );
  return this.save();
};

// Get family decision makers
familySchema.methods.getDecisionMakers = function() {
  return this.members.filter(member => 
    member.role === 'decision_maker' || member.permissions.decision_making
  );
};

// Update timestamp before saving
familySchema.pre('save', function(next) {
  this.updatedAt = Date.now;
  next();
});

// Indexes for performance
familySchema.index({ name: 1 });
familySchema.index({ members: 1 });
familySchema.index({ createdAt: -1 });
familySchema.index({ 'settings.cultural_practices.dietary_restrictions': 1 });

module.exports = mongoose.model('Family', familySchema);