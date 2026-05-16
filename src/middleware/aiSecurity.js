const config = require('../../config.json');
const { hashUserId } = require('../utils/aiOrchestrator');
const AiConsent = require('../models/AiConsent');

async function requireAiConsent(req, res, next) {
  if (!config.ai?.requireConsentHeader) return next();

  const consentHeader = req.headers['x-ai-consent'];
  if (consentHeader !== 'true') {
    return res.status(403).json({
      error: 'AI consent required. Set x-ai-consent: true to enable AI processing.'
    });
  }

  const userId = req.user?.userId || req.body?.userId;
  if (!userId) {
    return res.status(400).json({ error: 'userId is required for consent verification' });
  }

  try {
    const consentRecord = await AiConsent.findOne({
      userId: String(userId),
      consentType: 'ai_processing',
      granted: true,
      revokedAt: null
    }).sort({ grantedAt: -1 });

    if (!consentRecord) {
      return res.status(403).json({
        error: 'No active AI consent record found for this user.'
      });
    }

    req.aiConsentRecord = {
      policyVersion: consentRecord.policyVersion,
      grantedAt: consentRecord.grantedAt
    };

    next();
  } catch (error) {
    return res.status(500).json({ error: 'Consent verification failed' });
  }
}

function attachAuditMetadata(req, res, next) {
  req.aiAudit = {
    timestamp: new Date().toISOString(),
    endpoint: req.originalUrl,
    method: req.method,
    userIdHash: hashUserId(req.user?.userId || req.body?.userId),
    policyVersion: req.aiConsentRecord?.policyVersion || '2026-05-16',
    consentGrantedAt: req.aiConsentRecord?.grantedAt || null,
    model: config.ai?.model || 'unset'
  };
  next();
}

module.exports = {
  requireAiConsent,
  attachAuditMetadata
};
