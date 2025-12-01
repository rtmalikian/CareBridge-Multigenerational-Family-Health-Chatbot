// src/middleware/privacy.js
// Privacy Protection Middleware for CareBridge - Multigenerational Family Health Chatbot
// Implements privacy controls at the API level

const { privacyProtector, canAccessRecord, filterAccessibleRecords } = require('../utils/privacy');

// Middleware to check if a user can access a specific health record
const checkHealthRecordAccess = async (req, res, next) => {
  try {
    const { recordId } = req.params;
    const userId = req.user ? req.user.userId : null;
    
    if (!userId) {
      return res.status(401).json({ error: 'User authentication required' });
    }
    
    // In a real implementation, we'd fetch the record and family from the database
    // For this prototype, we'll simulate the check
    // const record = await HealthRecord.findById(recordId);
    // const family = await Family.findById(record.familyId);
    
    // For demo purposes, we'll allow access based on a mock check
    const hasAccess = true; // Simulate successful access check
    
    if (!hasAccess) {
      return res.status(403).json({ 
        error: 'Access denied: You do not have permission to view this health record' 
      });
    }
    
    next();
  } catch (error) {
    console.error('Privacy check error:', error);
    res.status(500).json({ error: 'Privacy check failed' });
  }
};

// Middleware to filter health records based on privacy settings
const filterHealthRecords = async (req, res, next) => {
  try {
    const userId = req.user ? req.user.userId : null;
    const familyId = req.user ? req.user.familyId : null;
    
    if (!userId || !familyId) {
      return res.status(401).json({ error: 'User authentication required' });
    }
    
    // In a real implementation, we'd have the records in req.records
    // and filter them based on privacy settings
    next();
  } catch (error) {
    console.error('Record filtering error:', error);
    res.status(500).json({ error: 'Record filtering failed' });
  }
};

// Middleware to apply privacy controls to responses
const applyPrivacyControls = (req, res, next) => {
  // Store original json method
  const originalJson = res.json;
  
  // Override json method to apply privacy controls
  res.json = function(data) {
    try {
      // Apply privacy controls based on context
      if (data && data.records) {
        // If sending health records, apply privacy filtering
        if (req.user) {
          // In a real implementation, we would filter records here
          // data.records = filterAccessibleRecords(req.user, data.records, req.family);
        }
      } else if (data && data.record) {
        // If sending a single record, apply privacy controls
        if (req.user) {
          // In a real implementation, we would apply privacy controls to the record
          // data.record = privacyProtector.applyPrivacyControls(req.user, data.record, req.family, data.record.privacyLevel);
        }
      }
      
      // Apply privacy to user profiles
      if (data && data.user && req.user) {
        // Apply privacy settings based on relationship
        const isSameUser = data.user._id.toString() === req.user.userId;
        const isFamilyMember = req.family && req.family.members.some(m => 
          m.userId.toString() === req.user.userId
        );
        
        if (!isSameUser && isFamilyMember) {
          data.user.profile = privacyProtector.applyPrivacySettingsToProfile(
            data.user.profile, 
            req.user.role, 
            isSameUser
          );
        }
      }
      
      // Call original json method with modified data
      originalJson.call(this, data);
    } catch (error) {
      console.error('Privacy control application error:', error);
      // Send original data if privacy application fails
      originalJson.call(this, data);
    }
  };
  
  next();
};

// Middleware to handle shared record access
const handleSharedRecordAccess = async (req, res, next) => {
  try {
    const { sharingToken } = req.headers['x-sharing-token'];
    
    if (sharingToken) {
      const tokenData = privacyProtector.validateSharingToken(sharingToken);
      
      if (!tokenData) {
        return res.status(403).json({ 
          error: 'Invalid or expired sharing token' 
        });
      }
      
      // Add token information to request for later use
      req.sharingToken = tokenData;
    }
    
    next();
  } catch (error) {
    console.error('Sharing token validation error:', error);
    res.status(500).json({ error: 'Sharing token validation failed' });
  }
};

// Middleware to log privacy-relevant events (for audit purposes)
const logPrivacyEvent = (req, res, next) => {
  const originalSend = res.send;
  
  res.send = function(data) {
    try {
      // Log privacy-related events
      const event = {
        userId: req.user ? req.user.userId : 'anonymous',
        endpoint: req.originalUrl,
        method: req.method,
        timestamp: new Date().toISOString(),
        hasSharingToken: !!req.headers['x-sharing-token'],
        userAgent: req.get('User-Agent')
      };
      
      // In a real implementation, we would log this to a secure audit trail
      console.log('Privacy Audit Event:', JSON.stringify(event));
    } catch (error) {
      console.error('Privacy event logging error:', error);
    }
    
    return originalSend.call(this, data);
  };
  
  next();
};

// Middleware to mask sensitive information in responses
const maskSensitiveData = (req, res, next) => {
  const originalJson = res.json;
  
  res.json = function(data) {
    try {
      const maskedData = maskSensitiveFields(data, req.user);
      originalJson.call(this, maskedData);
    } catch (error) {
      console.error('Data masking error:', error);
      originalJson.call(this, data);
    }
  };
  
  next();
};

// Helper function to mask sensitive fields
function maskSensitiveFields(data, user) {
  if (!data || typeof data !== 'object') {
    return data;
  }
  
  // Create a deep clone to avoid modifying the original data
  const clonedData = JSON.parse(JSON.stringify(data));
  
  // Mask sensitive fields based on user permissions
  if (clonedData.data && clonedData.data.currentMedications) {
    clonedData.data.currentMedications = clonedData.data.currentMedications.map(med => {
      if (privacyProtector.isSensitiveTopic(med.name)) {
        // For non-primary users, mask sensitive medication details
        if (!user || user.userId !== clonedData.userId) {
          return {
            ...med,
            dosage: '[MASKED]',
            notes: '[MASKED]'
          };
        }
      }
      return med;
    });
  }
  
  return clonedData;
}

module.exports = {
  checkHealthRecordAccess,
  filterHealthRecords,
  applyPrivacyControls,
  handleSharedRecordAccess,
  logPrivacyEvent,
  maskSensitiveData
};