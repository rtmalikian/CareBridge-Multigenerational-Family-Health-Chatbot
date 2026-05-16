const express = require('express');
const AiConsent = require('../models/AiConsent');
const { authenticateToken } = require('../middleware/auth');
const { validateConsentGrant, validateConsentRevoke } = require('../middleware/validation');

const router = express.Router();

function enforceConsentAuthz(req, res, next) {
  const actorUserId = req.user?.userId;
  const actorRole = req.user?.role;
  const targetUserId = req.body.userId || req.params.userId;

  if (!actorUserId) return res.status(401).json({ error: 'Authenticated user required' });
  if (String(actorUserId) !== String(targetUserId) && actorRole !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: cannot manage consent for another user' });
  }
  next();
}

router.post('/ai/grant', authenticateToken, validateConsentGrant, enforceConsentAuthz, async (req, res) => {
  try {
    const { userId, policyVersion } = req.body;
    if (!userId || !policyVersion) return res.status(400).json({ error: 'userId and policyVersion are required' });

    const consent = await AiConsent.create({
      userId: String(userId), consentType: 'ai_processing', granted: true, policyVersion, grantedAt: new Date(), revokedAt: null
    });

    return res.status(201).json({ message: 'AI consent granted', consent });
  } catch {
    return res.status(500).json({ error: 'Failed to grant AI consent' });
  }
});

router.post('/ai/revoke', authenticateToken, validateConsentRevoke, enforceConsentAuthz, async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ error: 'userId is required' });

    const consent = await AiConsent.findOneAndUpdate(
      { userId: String(userId), consentType: 'ai_processing', granted: true, revokedAt: null },
      { revokedAt: new Date(), granted: false },
      { sort: { grantedAt: -1 }, new: true }
    );

    if (!consent) return res.status(404).json({ error: 'No active AI consent found to revoke' });
    return res.json({ message: 'AI consent revoked', consent });
  } catch {
    return res.status(500).json({ error: 'Failed to revoke AI consent' });
  }
});

router.get('/ai/:userId', authenticateToken, enforceConsentAuthz, async (req, res) => {
  try {
    const { userId } = req.params;
    const consentHistory = await AiConsent.find({ userId: String(userId), consentType: 'ai_processing' }).sort({ grantedAt: -1 }).limit(20);
    return res.json({ userId, consentHistory });
  } catch {
    return res.status(500).json({ error: 'Failed to fetch AI consent history' });
  }
});

module.exports = router;
