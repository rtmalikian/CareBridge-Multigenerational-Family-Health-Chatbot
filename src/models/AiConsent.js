const mongoose = require('mongoose');

const aiConsentSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  consentType: {
    type: String,
    enum: ['ai_processing'],
    default: 'ai_processing'
  },
  granted: {
    type: Boolean,
    required: true,
    default: true
  },
  policyVersion: {
    type: String,
    required: true
  },
  grantedAt: {
    type: Date,
    default: Date.now
  },
  revokedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

aiConsentSchema.index({ userId: 1, consentType: 1, granted: 1, revokedAt: 1 });

module.exports = mongoose.model('AiConsent', aiConsentSchema);
