const { retrieveApprovedGuidance } = require('../src/utils/guidanceRetriever');

describe('Guidance retriever', () => {
  test('returns emergency-relevant guidance for urgent prompt', () => {
    const results = retrieveApprovedGuidance({ prompt: 'severe bleeding and trouble breathing', topic: 'maternal', locale: 'global', role: 'primary_user' });
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]).toHaveProperty('source');
  });
});
