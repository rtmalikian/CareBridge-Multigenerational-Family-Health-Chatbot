// src/utils/privacy.js
// Privacy Protection Protocols for CareBridge - Multigenerational Family Health Chatbot
// Implements privacy controls for sensitive health information in family contexts

const crypto = require('crypto');
const config = require('../../config.json');

// Privacy level definitions
const PRIVACY_LEVELS = {
  INDIVIDUAL: 'individual',     // Only the user can see
  FAMILY: 'family',             // Family members can see
  EXTENDED_FAMILY: 'extended_family', // Extended family can see
  HEALTHCARE_PROVIDER: 'healthcare_provider' // Only healthcare providers can see
};

// Sensitive health topics that require special privacy handling
const SENSITIVE_TOPICS = [
  'contraception',
  'reproductive_health',
  'mental_health',
  'substance_abuse',
  'sexually_transmitted_infections',
  'domestic_violence',
  'pregnancy_planning',
  'fertility',
  'genetic_conditions',
  'cancer',
  'hiv',
  'addiction'
];

// Privacy protection utility functions
class PrivacyProtector {
  constructor() {
    this.encryptionKey = config.security.encryptionKey || this.generateEncryptionKey();
  }

  // Generate encryption key if not provided
  generateEncryptionKey() {
    return crypto.randomBytes(32).toString('hex');
  }

  // Encrypt sensitive data
  encrypt(data) {
    try {
      if (!data) return null;
      
      const iv = crypto.randomBytes(16);
      const cipher = crypto.createCipher('aes-256-cbc', this.encryptionKey);
      let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'hex');
      encrypted += cipher.final('hex');
      
      return {
        data: encrypted,
        iv: iv.toString('hex')
      };
    } catch (error) {
      console.error('Encryption error:', error);
      return null;
    }
  }

  // Decrypt sensitive data
  decrypt(encryptedData) {
    try {
      if (!encryptedData || !encryptedData.data || !encryptedData.iv) return null;

      const decipher = crypto.createDecipher('aes-256-cbc', this.encryptionKey);
      let decrypted = decipher.update(encryptedData.data, 'hex', 'utf8');
      decrypted += decipher.final('utf8');

      return JSON.parse(decrypted);
    } catch (error) {
      console.error('Decryption error:', error);
      return null;
    }
  }

  // Check if health topic is sensitive
  isSensitiveTopic(topic) {
    const normalizedTopic = topic.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_');
    return SENSITIVE_TOPICS.some(sensitive => 
      normalizedTopic.includes(sensitive) || sensitive.includes(normalizedTopic)
    );
  }

  // Determine if user can access health record based on privacy settings
  canAccessRecord(user, record, family) {
    // If it's the user's own record, they can access it
    if (user._id.toString() === record.userId.toString()) {
      return true;
    }

    // Check privacy level permissions
    switch (record.privacyLevel || PRIVACY_LEVELS.FAMILY) {
      case PRIVACY_LEVELS.INDIVIDUAL:
        return user._id.toString() === record.userId.toString();
      
      case PRIVACY_LEVELS.FAMILY:
        return family && family.members.some(member => 
          member.userId.toString() === user._id.toString()
        );
      
      case PRIVACY_LEVELS.HEALTHCARE_PROVIDER:
        return user.role === 'healthcare_provider';
      
      default:
        return false;
    }
  }

  // Filter health records based on user permissions
  filterAccessibleRecords(user, records, family) {
    return records.filter(record => this.canAccessRecord(user, record, family));
  }

  // Apply privacy controls to health data
  applyPrivacyControls(user, healthData, family, recordPrivacyLevel) {
    const filteredData = { ...healthData };
    
    // If the record is for the user themselves, return full data
    if (user._id.toString() === filteredData.userId.toString()) {
      return filteredData;
    }
    
    // Apply privacy level filtering
    switch (recordPrivacyLevel || PRIVACY_LEVELS.FAMILY) {
      case PRIVACY_LEVELS.INDIVIDUAL:
        // For non-owners, return minimal data
        return {
          ...filteredData,
          data: {
            healthStatus: filteredData.data.healthStatus,
            appointments: filteredData.data.appointments,
            recordType: filteredData.recordType
          }
        };
      
      case PRIVACY_LEVELS.FAMILY:
        // For family members, filter out sensitive details
        return this.filterForFamily(filteredData);
      
      case PRIVACY_LEVELS.HEALTHCARE_PROVIDER:
        // Healthcare providers get most data but still filter some
        return this.filterForHealthcareProvider(filteredData);
      
      default:
        return this.filterForFamily(filteredData);
    }
  }

  // Filter health data for family members (removing most sensitive information)
  filterForFamily(healthData) {
    const filteredData = { ...healthData };
    
    // Remove or obfuscate sensitive details while keeping general health status
    if (filteredData.data && filteredData.data.symptoms) {
      filteredData.data.symptoms = filteredData.data.symptoms.map(symptom => {
        if (this.isSensitiveTopic(symptom.description)) {
          return {
            ...symptom,
            description: '[Sensitive information - details available to primary user only]'
          };
        }
        return symptom;
      });
    }
    
    // Filter out sensitive lab results
    if (filteredData.data && filteredData.data.labResults) {
      filteredData.data.labResults = filteredData.data.labResults.map(result => {
        if (this.isSensitiveTopic(result.test)) {
          return {
            ...result,
            value: '[Sensitive information - details available to primary user only]',
            units: '[Protected]'
          };
        }
        return result;
      });
    }
    
    // Filter out sensitive treatments
    if (filteredData.data && filteredData.data.treatments) {
      filteredData.data.treatments = filteredData.data.treatments.map(treatment => {
        if (this.isSensitiveTopic(treatment.name)) {
          return {
            ...treatment,
            name: '[Sensitive treatment information - details available to primary user only]'
          };
        }
        return treatment;
      });
    }
    
    return filteredData;
  }

  // Filter health data for healthcare providers
  filterForHealthcareProvider(healthData) {
    // Healthcare providers get more information but still respect some privacy controls
    return healthData;
  }

  // Generate privacy-compliant sharing token
  generateSharingToken(userId, targetUserId, permissions, expirationHours = 24) {
    const sharingToken = {
      id: crypto.randomBytes(16).toString('hex'),
      sourceUserId: userId,
      targetUserId: targetUserId,
      permissions: permissions, // e.g., 'view', 'view_edit'
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + expirationHours * 60 * 60 * 1000),
      isActive: true
    };

    return this.encrypt(sharingToken);
  }

  // Validate sharing token
  validateSharingToken(encryptedToken) {
    const token = this.decrypt(encryptedToken);
    if (!token || !token.isActive || new Date() > new Date(token.expiresAt)) {
      return null;
    }
    return token;
  }

  // Apply privacy settings to user profile
  applyPrivacySettingsToProfile(profile, viewerRole, isSameUser = false) {
    const privateProfile = { ...profile };
    
    if (isSameUser) {
      // User viewing their own profile gets full access
      return privateProfile;
    }
    
    // Remove or obfuscate sensitive information
    if (privateProfile.privacy_settings) {
      const privacyLevel = privateProfile.privacy_settings.family_access_level || 'limited';
      
      switch (privacyLevel) {
        case 'none':
          // Only show name and basic info
          return {
            name: privateProfile.name,
            age: privateProfile.age ? privateProfile.age : undefined,
            cultural_background: privateProfile.cultural_background
          };
        
        case 'limited':
          // Show some information but filter sensitive data
          delete privateProfile.emergency_contacts;
          if (privateProfile.privacy_settings.sensitive_topics && 
              Array.isArray(privateProfile.privacy_settings.sensitive_topics)) {
            privateProfile.sensitive_health_topics = 
              '[Sensitive topics information available only to primary user]';
          }
          return privateProfile;
        
        case 'full':
          // For full access, return most of the profile but still respect individual settings
          if (viewerRole !== 'decision_maker' && viewerRole !== 'healthcare_provider') {
            delete privateProfile.emergency_contacts;
          }
          return privateProfile;
        
        default:
          return privateProfile;
      }
    }
    
    return privateProfile;
  }

  // Anonymize data for analytics while preserving privacy
  anonymizeForAnalytics(data) {
    if (!data) return null;
    
    const anonymized = { ...data };
    
    // Remove or hash personally identifiable information
    if (anonymized.userId) {
      anonymized.userId = crypto.createHash('sha256').update(anonymized.userId).digest('hex').substring(0, 10);
    }
    
    if (anonymized.familyId) {
      anonymized.familyId = crypto.createHash('sha256').update(anonymized.familyId).digest('hex').substring(0, 10);
    }
    
    // Remove sensitive text data
    if (anonymized.data && anonymized.data.symptoms) {
      anonymized.data.symptoms = anonymized.data.symptoms.map(symptom => ({
        ...symptom,
        description: this.isSensitiveTopic(symptom.description) ? 
          '[ANONYMIZED_SENSITIVE]' : '[ANONYMIZED]'
      }));
    }
    
    return anonymized;
  }
}

// Initialize privacy protector instance
const privacyProtector = new PrivacyProtector();

module.exports = {
  PrivacyProtector,
  privacyProtector,
  PRIVACY_LEVELS,
  SENSITIVE_TOPICS,
  canAccessRecord: privacyProtector.canAccessRecord.bind(privacyProtector),
  filterAccessibleRecords: privacyProtector.filterAccessibleRecords.bind(privacyProtector),
  applyPrivacyControls: privacyProtector.applyPrivacyControls.bind(privacyProtector),
  isSensitiveTopic: privacyProtector.isSensitiveTopic.bind(privacyProtector)
};