const express = require('express');
const rateLimit = require('express-rate-limit');
const HealthRecord = require('../models/HealthRecord');
const Recommendation = require('../models/Recommendation');
const AiAuditEvent = require('../models/AiAuditEvent');
const { generateCareResponse } = require('../utils/aiOrchestrator');
const { requireAiConsent, attachAuditMetadata } = require('../middleware/aiSecurity');
const { authenticateToken } = require('../middleware/auth');
const { validateAiRecommend } = require('../middleware/validation');

const router = express.Router();

const aiLimiter = rateLimit({ windowMs: 5 * 60 * 1000, max: 20, message: { error: 'Too many AI recommendation requests. Please try again shortly.' } });

function canAccessUser(req, userId) {
  return req.user?.role === 'admin' || String(req.user?.userId) === String(userId);
}
function canAccessFamily(req, familyId) {
  return req.user?.role === 'admin' || String(req.user?.familyId) === String(familyId);
}

router.get('/user/:userId', authenticateToken, async (req, res) => {
  try {
    if (!canAccessUser(req, req.params.userId)) return res.status(403).json({ error: 'Forbidden' });
    const records = await HealthRecord.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.json({ message: `Found ${records.length} health records for user ${req.params.userId}`, records });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

router.get('/family/:familyId', authenticateToken, async (req, res) => {
  try {
    if (!canAccessFamily(req, req.params.familyId)) return res.status(403).json({ error: 'Forbidden' });
    const records = await HealthRecord.find({ familyId: req.params.familyId }).sort({ createdAt: -1 });
    res.json({ message: `Found ${records.length} health records for family ${req.params.familyId}`, records });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

router.post('/record', authenticateToken, async (req, res) => {
  try {
    const { userId, familyId, recordType, data } = req.body;
    if (!userId || !familyId || !recordType || !data) return res.status(400).json({ error: 'User ID, family ID, record type, and data are required' });
    if (!canAccessUser(req, userId) || !canAccessFamily(req, familyId)) return res.status(403).json({ error: 'Forbidden' });
    const record = await HealthRecord.create({ userId, familyId, recordType, data });
    res.status(201).json({ message: 'Health record created successfully', record });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

router.put('/record/:id', authenticateToken, async (req, res) => {
  try {
    const existing = await HealthRecord.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Health record not found' });
    if (!canAccessUser(req, existing.userId) || !canAccessFamily(req, existing.familyId)) return res.status(403).json({ error: 'Forbidden' });
    const record = await HealthRecord.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ message: 'Health record updated successfully', record });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

router.get('/recommendations/:userId', authenticateToken, async (req, res) => {
  try {
    if (!canAccessUser(req, req.params.userId)) return res.status(403).json({ error: 'Forbidden' });
    const { type, priority } = req.query;
    const q = { userId: req.params.userId };
    if (type) q.type = type;
    if (priority) q.priority = priority;
    const recommendations = await Recommendation.find(q).sort({ createdAt: -1 });
    res.json({ message: `Found ${recommendations.length} recommendations for user ${req.params.userId}`, recommendations });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

router.get('/family/:familyId/recommendations', authenticateToken, async (req, res) => {
  try {
    if (!canAccessFamily(req, req.params.familyId)) return res.status(403).json({ error: 'Forbidden' });
    const { type, priority } = req.query;
    const q = { familyId: req.params.familyId };
    if (type) q.type = type;
    if (priority) q.priority = priority;
    const recommendations = await Recommendation.find(q).sort({ createdAt: -1 });
    res.json({ message: `Found ${recommendations.length} recommendations for family ${req.params.familyId}`, recommendations });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

router.post('/ai/recommend', authenticateToken, aiLimiter, validateAiRecommend, requireAiConsent, attachAuditMetadata, async (req, res) => {
  try {
    const { userId, prompt, culturalContext, userRole, userContext } = req.body;
    if (!canAccessUser(req, userId)) return res.status(403).json({ error: 'Forbidden' });
    const aiResult = await generateCareResponse({ userContext: userContext || { userId }, prompt, culturalContext, userRole });
    await AiAuditEvent.create({ userIdHash: req.aiAudit.userIdHash, endpoint: req.aiAudit.endpoint, method: req.aiAudit.method, model: req.aiAudit.model, source: aiResult.source, riskLevel: aiResult.risk?.level, emergencyDetected: aiResult.risk?.emergencyDetected, validationFailed: !!aiResult.validation, providerError: aiResult.providerError || null, policyVersion: req.aiAudit.policyVersion });
    res.json({ message: 'AI recommendation generated', recommendation: aiResult.content, metadata: { source: aiResult.source, risk: aiResult.risk, validation: aiResult.validation || null, providerError: aiResult.providerError || null, citations: aiResult.citations || [], audit: req.aiAudit } });
  } catch { res.status(500).json({ error: 'AI recommendation failed safely' }); }
});

router.post('/recommendations', authenticateToken, async (req, res) => {
  try {
    const { familyId, userId, type, title, content, priority } = req.body;
    if (!familyId || !userId || !type || !title || !content) return res.status(400).json({ error: 'Family ID, user ID, type, title, and content are required' });
    if (!canAccessUser(req, userId) || !canAccessFamily(req, familyId)) return res.status(403).json({ error: 'Forbidden' });
    const recommendation = await Recommendation.create({ familyId, userId, type, title, content, priority: priority || 'medium' });
    res.status(201).json({ message: 'Health recommendation created successfully', recommendation });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

router.get('/ai/audit/summary', authenticateToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  const total = await AiAuditEvent.countDocuments();
  const emergencyDetected = await AiAuditEvent.countDocuments({ emergencyDetected: true });
  const validationFailed = await AiAuditEvent.countDocuments({ validationFailed: true });
  const providerFallback = await AiAuditEvent.countDocuments({ source: 'provider_fallback' });
  res.json({ total, emergencyDetected, validationFailed, providerFallback });
});

module.exports = router;
