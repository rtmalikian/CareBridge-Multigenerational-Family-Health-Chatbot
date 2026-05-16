function validateAiRecommend(req, res, next) {
  const { userId, prompt } = req.body;
  if (!userId || typeof userId !== 'string') return res.status(400).json({ error: 'userId must be a non-empty string' });
  if (!prompt || typeof prompt !== 'string' || prompt.trim().length < 3) return res.status(400).json({ error: 'prompt must be a non-empty string with at least 3 characters' });
  next();
}

function validateConsentGrant(req, res, next) {
  const { userId, policyVersion } = req.body;
  if (!userId || typeof userId !== 'string') return res.status(400).json({ error: 'userId is required' });
  if (!policyVersion || typeof policyVersion !== 'string') return res.status(400).json({ error: 'policyVersion is required' });
  next();
}

function validateConsentRevoke(req, res, next) {
  const { userId } = req.body;
  if (!userId || typeof userId !== 'string') return res.status(400).json({ error: 'userId is required' });
  next();
}

module.exports = { validateAiRecommend, validateConsentGrant, validateConsentRevoke };
