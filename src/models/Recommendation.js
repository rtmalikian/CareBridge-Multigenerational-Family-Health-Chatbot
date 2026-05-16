const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema({
  familyId: { type: String, required: true, index: true },
  userId: { type: String, required: true, index: true },
  type: { type: String, required: true },
  title: { type: String, required: true },
  content: { type: mongoose.Schema.Types.Mixed, required: true },
  culturallyAdapted: { type: Boolean, default: true },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' }
}, { timestamps: true });

module.exports = mongoose.model('Recommendation', recommendationSchema);
