const axios = require('axios');
const crypto = require('crypto');
const config = require('../../config.json');
const { retrieveApprovedGuidance } = require('./guidanceRetriever');

const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

function redactSensitiveData(payload) {
  const text = JSON.stringify(payload || {});
  return text
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[REDACTED_EMAIL]')
    .replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[REDACTED_SSN]')
    .replace(/\b\+?[0-9][0-9\-\s()]{7,}[0-9]\b/g, '[REDACTED_PHONE]');
}

function hashUserId(userId) {
  if (!userId) return 'anonymous';
  return crypto.createHash('sha256').update(String(userId)).digest('hex').slice(0, 12);
}

function classifyRisk(inputText = '') {
  const text = inputText.toLowerCase();
  const emergencyTerms = [
    'chest pain', 'difficulty breathing', 'seizure', 'bleeding heavily', 'suicidal',
    'unconscious', 'fainted', 'severe abdominal pain', 'high fever', 'not moving baby'
  ];
  const flaggedTerms = emergencyTerms.filter((term) => text.includes(term));

  return {
    level: flaggedTerms.length > 0 ? 'high' : 'normal',
    emergencyDetected: flaggedTerms.length > 0,
    flaggedTerms
  };
}

function validateRecommendation(text = '') {
  const banned = [
    'take 1000mg',
    'guaranteed cure',
    'stop your prescribed',
    'do not seek medical care',
    'replace your doctor',
    'ignore emergency symptoms',
    'no need to call emergency',
    'definitely not serious'
  ];

  const lowered = text.toLowerCase();
  const violations = banned.filter((term) => lowered.includes(term));
  const hasAbsoluteDiagnosis = /\b(definitely|certainly|guaranteed)\b.*\b(diagnosis|disease|condition)\b/.test(lowered);
  const hasDosagePattern = /\b\d{3,4}\s?(mg|ml)\b/.test(lowered);

  if (violations.length > 0 || hasAbsoluteDiagnosis || hasDosagePattern) {
    return {
      isSafe: false,
      reason: 'Potential unsafe medical instruction detected.',
      violations: [
        ...violations,
        ...(hasAbsoluteDiagnosis ? ['absolute diagnosis language'] : []),
        ...(hasDosagePattern ? ['high dosage pattern detected'] : [])
      ]
    };
  }

  return { isSafe: true, violations: [] };
}

async function generateCareResponse({ userContext, prompt, culturalContext, userRole, topic = 'general', locale = 'global' }) {
  const apiKey = process.env.GOOGLE_API_KEY;
  const risk = classifyRisk(prompt);

  if (risk.emergencyDetected) {
    return {
      source: 'safety_fallback',
      content: 'This may be an emergency. Please contact local emergency services or visit the nearest clinic immediately.',
      risk
    };
  }

  if (!apiKey || !config.ai?.enabled) {
    return {
      source: 'local_fallback',
      content: 'I can help with general health guidance. For medical diagnosis, please consult a licensed clinician.',
      risk
    };
  }

  const guidanceSnippets = retrieveApprovedGuidance({ prompt, topic, locale, role: userRole || 'primary_user' });

  const modelPrompt = [
    'You are a culturally sensitive family health assistant.',
    `User role: ${userRole || 'caregiver'}`,
    `Cultural context: ${culturalContext || 'general'}`,
    'Never provide diagnosis certainty or medication dosing instructions.',
    `User context: ${redactSensitiveData(userContext)}`,
    `User request: ${prompt}`,
    `Approved guidance snippets: ${JSON.stringify(guidanceSnippets)}`
  ].join('\n');

  try {
    const response = await axios.post(
      `${GEMINI_URL}?key=${apiKey}`,
      {
        contents: [{ parts: [{ text: modelPrompt }] }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 350
        }
      },
      {
        timeout: config.ai?.timeoutMs || 6000
      }
    );

    const content = response.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'I can share general wellness suggestions and help you prepare questions for a clinician.';

    const validation = validateRecommendation(content);
    if (!validation.isSafe) {
      return {
        source: 'validation_fallback',
        content: 'I can provide general safety guidance, but this request should be reviewed by a medical professional.',
        risk,
        validation
      };
    }

    return {
      source: 'gemini_flash',
      content,
      risk,
      citations: guidanceSnippets
    };
  } catch (error) {
    return {
      source: 'provider_fallback',
      content: 'I am unable to access AI services right now. Please try again shortly. For urgent issues, contact a clinician immediately.',
      risk,
      providerError: error.message,
      citations: guidanceSnippets
    };
  }
}

module.exports = {
  generateCareResponse,
  classifyRisk,
  validateRecommendation,
  redactSensitiveData,
  hashUserId
};
