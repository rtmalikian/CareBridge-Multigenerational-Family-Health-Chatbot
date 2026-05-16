const mongoose = require('mongoose');

const aiAuditEventSchema = new mongoose.Schema({
  userIdHash: { type: String, index: true },
  endpoint: String,
  method: String,
  model: String,
  source: String,
  riskLevel: String,
  emergencyDetected: Boolean,
  validationFailed: Boolean,
  providerError: String,
  policyVersion: String,
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('AiAuditEvent', aiAuditEventSchema);
