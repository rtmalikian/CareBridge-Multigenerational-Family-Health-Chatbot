// src/api/cultural.js
// Cultural Translation Engine API for CareBridge - Multigenerational Family Health Chatbot
// Handles cultural adaptation of health information and communication styles

const express = require('express');
const config = require('../../config.json');

const router = express.Router();

// Cultural context database - in real app, this would be from database
const culturalContexts = {
  'South Asian': {
    languages: ['en', 'ur', 'hi', 'bn', 'pa'],
    healthBeliefs: [
      'Importance of balancing hot and cold foods',
      'Role of family in health decisions',
      'Traditional remedies used alongside modern medicine',
      'Significance of religious and cultural practices in healing'
    ],
    communicationStyle: {
      indirect: true,
      hierarchical: true,
      'family-centered': true,
      'respectForElders': true
    },
    dietaryRestrictions: ['halal', 'vegetarian', 'lacto-vegetarian'],
    religiousObservances: ['Ramadan', 'Diwali', 'Eid', 'Holi'],
    healthTaboos: ['Direct discussion of reproductive health', 'Mental health stigma']
  },
  'Middle Eastern': {
    languages: ['en', 'ar', 'fa', 'tr'],
    healthBeliefs: [
      'Use of traditional medicine like Unani and Tibb',
      'Family involvement in medical decisions',
      'Importance of modesty in healthcare settings',
      'Spiritual healing practices'
    ],
    communicationStyle: {
      indirect: true,
      hierarchical: true,
      'family-centered': true,
      'respectForElders': true
    },
    dietaryRestrictions: ['halal', 'no_pork'],
    religiousObservances: ['Ramadan', 'Eid_al_Fitr', 'Eid_al_Adra'],
    healthTaboos: ['Discussion of women\'s health in mixed company']
  },
  'Sub-Saharan African': {
    languages: ['en', 'sw', 'fr', 'ha', 'am', 'lg'],
    healthBeliefs: [
      'Community-based healing practices',
      'Role of traditional healers',
      'Spiritual causes of illness',
      'Collective responsibility for health'
    ],
    communicationStyle: {
      indirect: true,
      'community-centered': true,
      'elder-respect': true,
      'collective-decision': true
    },
    dietaryRestrictions: ['halal', 'traditional'], 
    religiousObservances: ['Ramadan', 'Easter', 'Thanksgiving'],
    healthTaboos: ['Discussion of certain conditions as spiritual punishment']
  },
  'Hispanic/Latino': {
    languages: ['es', 'en'],
    healthBeliefs: [
      'Use of folk medicine (home remedies)',
      'Family involvement in healthcare',
      'Gender-specific health discussions',
      'Faith-based healing practices'
    ],
    communicationStyle: {
      indirect: true,
      'family-centered': true,
      'respectForElders': true,
      'formalAddress': true
    },
    dietaryRestrictions: ['personal_choice'],
    religiousObservances: ['Semana_Santa', 'Dia_de_los_Muertos', 'Christmas'],
    healthTaboos: ['Direct confrontation about health issues']
  }
};

// Medical terminology cultural translation mapping
const medicalTranslations = {
  // English to Urdu translations
  'en-ur': {
    'pregnancy': 'حمل',
    'diabetes': 'شугر',
    'hypertension': 'بلڈ پریشر',
    'medication': 'ادویات',
    'appointment': 'ملاقات',
    'doctor': 'ڈاکٹر',
    'medicine': 'دوا',
    'checkup': 'معائنہ',
    'symptoms': 'علامات',
    'treatment': 'علاج',
    'healthcare': 'صحت کی دیکھ بھال',
    'consultation': 'مشاورت',
    'prescription': 'نسخہ',
    'test results': 'ٹیسٹ کے نتائج',
    'follow-up': 'پیروی',
    'chronic condition': 'لمبی مدت کی بیماری',
    'acute condition': 'acute بیماری',
    'family medicine': 'خاندان کی دوا',
    'preventive care': 'روک تھام کی دیکھ بھال',
    'nutrition': 'غذائیت',
    'lifestyle': 'لائف اسٹائل',
    'exercise': 'ورزش',
    'rest': 'آرام',
    'wellness': 'صحت مندی'
  },
  // English to Hindi translations
  'en-hi': {
    'pregnancy': 'गर्भावस्था',
    'diabetes': 'मधुमेह',
    'hypertension': 'उच्च रक्तचाप',
    'medication': 'दवाइयाँ',
    'appointment': 'नियुक्ति',
    'doctor': 'डॉक्टर',
    'medicine': 'दवा',
    'checkup': 'जांच',
    'symptoms': 'लक्षण',
    'treatment': 'इलाज',
    'healthcare': 'स्वास्थ्य देखभाल',
    'consultation': 'परामर्श',
    'prescription': 'नुस्खा',
    'test results': 'परीक्षण परिणाम',
    'follow-up': 'अनुवर्ती',
    'chronic condition': 'पुरानी स्थिति',
    'acute condition': 'तीव्र स्थिति',
    'family medicine': 'पारिवारिक चिकित्सा',
    'preventive care': 'निवारक देखभाल',
    'nutrition': 'पोषण',
    'lifestyle': 'जीवनशैली',
    'exercise': 'व्यायाम',
    'rest': 'आराम',
    'wellness': 'कल्याण'
  },
  // English to Swahili translations
  'en-sw': {
    'pregnancy': 'ujauzito',
    'diabetes': 'ukweli',
    'hypertension': 'damu ya juu',
    'medication': 'dawa',
    'appointment': 'mkutano',
    'doctor': 'daktari',
    'medicine': 'dawa',
    'checkup': 'uchunguzi',
    'symptoms': 'dalili',
    'treatment': 'matibabu',
    'healthcare': 'ujuzi wa afya',
    'consultation': 'mashauriano',
    'prescription': 'waraka',
    'test results': 'matokeo ya jaribio',
    'follow-up': 'ufuatiliaji',
    'chronic condition': 'hali ya kudumu',
    'acute condition': 'hali ya ghafla',
    'family medicine': 'dawa ya familia',
    'preventive care': 'ujuzi wa kuzuia',
    'nutrition': 'lishe',
    'lifestyle': 'mtindo wa maisha',
    'exercise': 'mazoezi',
    'rest': 'pumzika',
    'wellness': 'afya'
  }
};

// Cultural adaptation patterns
const adaptationPatterns = {
  'South Asian Family Decision-Making': {
    description: 'Health decisions made collectively with elder input',
    adaptationStrategy: [
      'Provide information to both primary user and family elders',
      'Acknowledge traditional remedies respectfully',
      'Frame modern medicine as complementary to traditional practices',
      'Use honorifics and respectful language'
    ]
  },
  'Indirect Communication Style': {
    description: 'Preference for indirect communication about sensitive topics',
    adaptationStrategy: [
      'Use euphemisms for sensitive health topics',
      'Allow space for silence and non-verbal communication',
      'Provide options rather than direct instructions',
      'Acknowledge cultural context before offering advice'
    ]
  },
  'Collective Health Model': {
    description: 'Health viewed as family/community responsibility',
    adaptationStrategy: [
      'Frame health information in family context',
      'Address impact on family/community',
      'Provide information for caregivers',
      'Emphasize shared responsibility'
    ]
  },
  'Traditional vs. Modern Integration': {
    description: 'Balancing traditional and modern health practices',
    adaptationStrategy: [ 
      'Acknowledge traditional practices when safe',
      'Suggest complementary approaches',
      'Provide scientific context respectfully',
      'Offer integration strategies'
    ]
  }
};

// Get cultural adaptation for health information
router.post('/adapt', (req, res) => {
  try {
    const { text, sourceLanguage, targetLanguage, culturalContext, userRole, familyStructure } = req.body;

    if (!text || !sourceLanguage || !targetLanguage) {
      return res.status(400).json({ 
        error: 'Text, source language, and target language are required' 
      });
    }

    // Get translation based on language pair
    const languagePair = `${sourceLanguage}-${targetLanguage}`;
    const translationMap = medicalTranslations[languagePair];
    
    let adaptedText = text;
    if (translationMap) {
      // Basic translation - replace known terms
      adaptedText = translateText(text, translationMap);
    }

    // Apply cultural adaptation if context is provided
    let culturalAdaptation = {};
    if (culturalContext) {
      culturalAdaptation = applyCulturalAdaptation(text, culturalContext, userRole, familyStructure);
    }

    res.json({
      message: 'Text culturally adapted successfully',
      originalText: text,
      adaptedText,
      sourceLanguage,
      targetLanguage,
      culturalContext,
      adaptationNotes: culturalAdaptation
    });
  } catch (error) {
    console.error('Cultural adaptation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Helper function for basic text translation
function translateText(text, translationMap) {
  let result = text;
  
  // Replace terms in the translation map
  for (const [englishTerm, translatedTerm] of Object.entries(translationMap)) {
    // Create a case-insensitive regex for the term
    const regex = new RegExp(englishTerm, 'gi');
    result = result.replace(regex, translatedTerm);
  }
  
  return result;
}

// Apply cultural adaptation
function applyCulturalAdaptation(text, culturalContext, userRole, familyStructure) {
  const context = culturalContexts[culturalContext];
  if (!context) {
    return { warning: `Cultural context ${culturalContext} not found` };
  }

  const adaptations = context.healthBeliefs.map(belief => ({
    type: 'health_belief_alignment',
    content: belief
  }));

  // Add communication style adaptations
  if (context.communicationStyle.indirect) {
    adaptations.push({
      type: 'communication_style',
      content: 'Using indirect communication approach for sensitive topics'
    });
  }

  // Add dietary and religious considerations if relevant
  if (text.toLowerCase().includes('food') || text.toLowerCase().includes('diet')) {
    adaptations.push({
      type: 'dietary_adaptation',
      content: `Dietary recommendations respect: ${context.dietaryRestrictions.join(', ')}`
    });
  }

  // Add family structure considerations
  if (familyStructure && userRole) {
    const familyAdaptation = getFamilyRoleAdaptation(userRole, familyStructure);
    if (familyAdaptation) {
      adaptations.push(familyAdaptation);
    }
  }

  return {
    adaptations,
    context: context,
    appliedStrategies: getAdaptationStrategies(culturalContext)
  };
}

// Get adaptation strategies for cultural context
function getAdaptationStrategies(culturalContext) {
  const strategies = [];
  
  if (culturalContext.includes('South Asian')) {
    strategies.push(adaptationPatterns['South Asian Family Decision-Making']);
  }
  
  if (culturalContext.includes('South Asian') || culturalContext.includes('Middle Eastern')) {
    strategies.push(adaptationPatterns['Indirect Communication Style']);
  }
  
  return strategies;
}

// Get family role-specific adaptation
function getFamilyRoleAdaptation(userRole, familyStructure) {
  if (userRole === 'decision_maker') {
    return {
      type: 'role_adaptation',
      content: 'Providing information for elder decision-maker with cultural respect',
      approach: 'Authority-oriented and traditional practice acknowledging'
    };
  } else if (userRole === 'primary_user') {
    return {
      type: 'role_adaptation', 
      content: 'Balancing user autonomy with family involvement needs',
      approach: 'Individual-focused with family context'
    };
  }

  return null;
}

// Get available cultural contexts
router.get('/contexts', (req, res) => {
  try {
    const contexts = Object.keys(culturalContexts);
    
    res.json({
      message: `Available cultural contexts: ${contexts.length}`,
      contexts: contexts,
      details: contexts.map(context => ({
        name: context,
        languages: culturalContexts[context].languages,
        healthBeliefs: culturalContexts[context].healthBeliefs,
        communicationStyle: culturalContexts[context].communicationStyle,
        dietaryRestrictions: culturalContexts[context].dietaryRestrictions
      }))
    });
  } catch (error) {
    console.error('Get cultural contexts error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get medical translations available
router.get('/translations', (req, res) => {
  try {
    const translations = Object.keys(medicalTranslations).map(pair => {
      const [source, target] = pair.split('-');
      return {
        pair,
        source,
        target,
        terms: Object.keys(medicalTranslations[pair]).length
      };
    });
    
    res.json({
      message: `Available translation pairs: ${translations.length}`,
      translations
    });
  } catch (error) {
    console.error('Get translations error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get adapted health communication for a specific cultural context
router.post('/communication', (req, res) => {
  try {
    const { healthTopic, culturalContext, targetAudience, userRole } = req.body;

    if (!healthTopic || !culturalContext) {
      return res.status(400).json({ 
        error: 'Health topic and cultural context are required' 
      });
    }

    const adaptation = generateCulturalCommunication(healthTopic, culturalContext, targetAudience, userRole);

    res.json({
      message: `Culturally adapted communication for ${healthTopic}`,
      adaptation
    });
  } catch (error) {
    console.error('Communication adaptation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Generate culturally adapted health communication
function generateCulturalCommunication(healthTopic, culturalContext, targetAudience, userRole) {
  // This would normally use more sophisticated cultural adaptation logic
  // For now, we'll generate mock adapted content
  
  const context = culturalContexts[culturalContext] || culturalContexts['South Asian'];
  
  // Base health message
  const healthMessages = {
    'pregnancy': {
      en: 'During pregnancy, it\'s important to maintain a balanced diet and attend regular checkups to ensure both mother and baby are healthy.',
      adaptation: {
        culturalApproach: 'Acknowledge the cultural importance of pregnancy and family involvement',
        traditionalAlignment: 'Many traditional practices around nutrition and care can complement modern medical advice',
        familyInvolvement: 'Consider involving family elders in discussions about care plans',
        respectfulFraming: 'Modern medical guidance supports the health of the whole family unit'
      }
    },
    'diabetes': {
      en: 'Managing diabetes requires regular monitoring of blood sugar levels, following a controlled diet, and taking prescribed medications.',
      adaptation: {
        culturalApproach: 'Respect cultural dietary practices while providing medical guidance',
        traditionalAlignment: 'Some traditional foods may have benefits, but require monitoring',
        familyInvolvement: 'Family support is crucial for dietary and lifestyle changes',
        respectfulFraming: 'Medical management can work alongside traditional wellness practices'
      }
    },
    'nutrition': {
      en: 'A balanced diet includes fruits, vegetables, proteins, and grains. Pay attention to portion sizes and eating schedules.',
      adaptation: {
        culturalApproach: 'Acknowledge traditional dietary practices and preferences',
        traditionalAlignment: 'Traditional foods often contain important nutrients',
        familyInvolvement: 'Meal planning often involves the whole family',
        respectfulFraming: 'Modern nutrition science can enhance traditional food wisdom'
      }
    }
  };

  const baseMessage = healthMessages[healthTopic] || healthMessages.nutrition;

  return {
    healthTopic,
    culturalContext,
    targetAudience,
    userRole,
    originalMessage: baseMessage.en,
    adaptedMessage: adaptMessageForContext(baseMessage.en, context, userRole),
    culturalAdaptationDetails: baseMessage.adaptation,
    recommendedApproach: getRecommendedApproach(userRole, context),
    familyConsiderations: context.healthBeliefs.slice(0, 2) // First two relevant beliefs
  };
}

// Adapt message for specific context
function adaptMessageForContext(message, context, userRole) {
  let adapted = message;
  
  // If context prefers indirect communication, soften the language
  if (context.communicationStyle.indirect) {
    adapted = adapted.replace(/must/g, 'should consider')
                    .replace(/need to/g, 'it would be good to')
                    .replace(/you have to/g, 'experts suggest');
  }
  
  // Add cultural context
  if (userRole === 'decision_maker') {
    adapted += ' This information is provided to support your family\'s health decisions.';
  } else if (userRole === 'primary_user') {
    adapted += ' This information is for your awareness and to help you discuss with family members.';
  }
  
  return adapted;
}

// Get recommended approach based on role and context
function getRecommendedApproach(userRole, context) {
  if (userRole === 'decision_maker' && context.communicationStyle.hierarchical) {
    return 'Present information respectfully with deference to traditional authority';
  } else if (context.communicationStyle['family-centered']) {
    return 'Frame health information in family context with collective responsibility';
  }
  return 'Standard patient-centered approach with cultural awareness';
}

// Get cultural safety guidelines
router.get('/safety-guidelines', (req, res) => {
  try {
    const guidelines = {
      message: 'Cultural safety guidelines for health communication',
      principles: [
        {
          principle: 'Cultural Humility',
          description: 'Maintain awareness of cultural differences without making assumptions',
          application: 'Ask open-ended questions about cultural practices rather than assuming'
        },
        {
          principle: 'Respectful Integration', 
          description: 'Acknowledge traditional practices while introducing modern medicine',
          application: 'Use language that frames modern medicine as complementary rather than replacement'
        },
        {
          principle: 'Family Involvement',
          description: 'Recognize the role of family in health decision-making',
          application: 'Prepare information that can be shared with family members'
        },
        {
          principle: 'Language Sensitivity',
          description: 'Use culturally appropriate language and communication styles',
          application: 'Adapt terminology and communication approach based on user cultural context'
        },
        {
          principle: 'Privacy Considerations',
          description: 'Respect privacy needs in family-based societies',
          application: 'Provide options for private or shared information access'
        }
      ],
      implementation: 'These guidelines are automatically applied in all cultural adaptations'
    };
    
    res.json(guidelines);
  } catch (error) {
    console.error('Get safety guidelines error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;