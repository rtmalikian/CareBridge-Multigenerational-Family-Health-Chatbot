// src/models/User.js
// User model for CareBridge - Multigenerational Family Health Chatbot
// Defines the user schema for the Mongoose database

const mongoose = require('mongoose');

// User Profile Subschema
const profileSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  age: {
    type: Number,
    min: 0,
    max: 120
  },
  cultural_background: {
    type: String,
    enum: [
      'South Asian', 'Middle Eastern', 'Sub-Saharan African', 
      'Hispanic/Latino', 'East Asian', 'Southeast Asian', 
      'European', 'North American', 'Other'
    ],
    default: 'Other'
  },
  language_preference: {
    type: String,
    default: 'en'
  },
  communication_style: {
    type: String,
    enum: ['direct', 'indirect', 'formal', 'informal'],
    default: 'indirect'
  },
  health_concerns: [{
    type: String
  }],
  privacy_settings: {
    shared_device: {
      type: Boolean,
      default: false
    },
    family_access_level: {
      type: String,
      enum: ['none', 'limited', 'full'],
      default: 'limited'
    },
    sensitive_topics: [{
      type: String
    }]
  },
  emergency_contacts: [{
    name: String,
    relationship: String,
    phone: String
  }]
}, { _id: false }); // No _id needed for subschema

// User Schema
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['primary_user', 'decision_maker', 'family_member', 'healthcare_provider', 'admin'],
    required: true
  },
  familyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Family',
    required: true
  },
  profile: {
    type: profileSchema,
    required: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  lastActive: {
    type: Date,
    default: Date.now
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

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  // In a real app, we would hash the password here
  // For this prototype: const bcrypt = require('bcryptjs');
  // this.password = await bcrypt.hash(this.password, 10);
  
  next();
});

// Update timestamp before saving
userSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Indexes for performance
userSchema.index({ email: 1 });
userSchema.index({ familyId: 1 });
userSchema.index({ 'profile.cultural_background': 1 });
userSchema.index({ createdAt: -1 });

module.exports = mongoose.model('User', userSchema);