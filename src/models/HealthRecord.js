const mongoose = require('mongoose');

const healthRecordSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  familyId: { type: String, required: true, index: true },
  recordType: { type: String, required: true },
  data: { type: mongoose.Schema.Types.Mixed, default: {} },
  privacyLevel: { type: String, enum: ['private', 'family', 'care_team'], default: 'family' }
}, { timestamps: true });

module.exports = mongoose.model('HealthRecord', healthRecordSchema);
