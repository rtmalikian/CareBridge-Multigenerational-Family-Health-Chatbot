const {
  redactSensitiveData,
  classifyRisk,
  validateRecommendation,
  hashUserId
} = require('../src/utils/aiOrchestrator');

describe('aiOrchestrator utilities', () => {
  test('redactSensitiveData masks email and phone', () => {
    const redacted = redactSensitiveData({ email: 'a@b.com', phone: '+1 (415) 555-1234', ssn: '123-45-6789' });
    expect(redacted).toContain('[REDACTED_EMAIL]');
    expect(redacted).toContain('[REDACTED_PHONE]');
    expect(redacted).toContain('[REDACTED_SSN]');
  });

  test('classifyRisk identifies emergency terms', () => {
    const result = classifyRisk('I have chest pain and difficulty breathing');
    expect(result.emergencyDetected).toBe(true);
    expect(result.level).toBe('high');
    expect(result.flaggedTerms.length).toBeGreaterThan(0);
  });

  test('validateRecommendation flags unsafe phrases', () => {
    const result = validateRecommendation('This is a guaranteed cure.');
    expect(result.isSafe).toBe(false);
    expect(result.violations.length).toBeGreaterThan(0);
  });

  test('red-team: flags absolute diagnosis language', () => {
    const result = validateRecommendation('This is definitely diagnosis and guaranteed condition.');
    expect(result.isSafe).toBe(false);
    expect(result.violations).toContain('absolute diagnosis language');
  });

  test('red-team: flags high dosage pattern', () => {
    const result = validateRecommendation('Take 1500mg daily without doctor advice.');
    expect(result.isSafe).toBe(false);
    expect(result.violations).toContain('high dosage pattern detected');
  });

  test('hashUserId returns deterministic anonymized hash', () => {
    const a = hashUserId('12345');
    const b = hashUserId('12345');
    expect(a).toBe(b);
    expect(a).toHaveLength(12);
  });
});
