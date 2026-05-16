const guidance = require('../data/approvedGuidance.json');

function retrieveApprovedGuidance({ prompt = '', topic = 'general', locale = 'global', role = 'primary_user' }) {
  const text = `${prompt} ${topic}`.toLowerCase();

  const scored = guidance.map((g) => {
    let score = 0;
    if (g.topic && text.includes(g.topic.toLowerCase())) score += 3;
    if (locale && (g.locale === locale || g.locale === 'global')) score += 2;
    if (Array.isArray(g.audience) && g.audience.includes(role)) score += 1;
    if (text.includes('emergency') || text.includes('urgent') || text.includes('bleeding') || text.includes('breathing')) {
      if (g.topic === 'urgent' || g.topic === 'maternal' || g.topic === 'pregnancy') score += 2;
    }
    return { ...g, score };
  }).filter((g) => g.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return scored.map((s) => ({ id: s.id, summary: s.summary, source: s.source }));
}

module.exports = { retrieveApprovedGuidance };
