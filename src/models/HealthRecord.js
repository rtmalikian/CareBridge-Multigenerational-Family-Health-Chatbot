// src/models/HealthRecord.js
// HealthRecord model for CareBridge - Multigenerational Family Health Chatbot
// Defines the health record schema for the Mongoose database

const mongoose = require('mongoose');

// Appointment Subschema
const appointmentSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: [
      'checkup', 'follow_up', 'consultation', 'emergency', 
      'vaccination', 'screening', 'specialist', 'other'
    ]
  },
  provider: {
    name: String,
    specialty: String,
    clinic: String
  },
  attended: {
    type: Boolean,
    default: false
  },
  notes: String
}, { _id: false });

// Medication Subschema
const medicationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  dosage: String,
  frequency: String,
  startDate: Date,
  endDate: Date,
  prescribedBy: String,
  notes: String,
  adherence: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  }
}, { _id: false });

// Health Data Subschema for different record types
const healthDataSchema = new mongoose.Schema({
  // Pregnancy-specific data
  lastMenstrualPeriod: Date,
  estimatedDueDate: Date,
  currentWeek: Number,
  ultrasoundDates: [Date],
  prenatalVitamins: Boolean,
  
  // Chronic condition data
  diagnosisDate: Date,
  condition: String,
  currentMedications: [medicationSchema],
  labResults: [{
    test: String,
    value: String,
    units: String,
    date: Date,
    normalRange: String
  }],
  
  // General health data
  symptoms: [{
    description: String,
    severity: { type: String, enum: ['mild', 'moderate', 'severe'] },
    startDate: Date,
    endDate: Date
  }],
  treatments: [{
    name: String,
    startDate: Date,
    endDate: Date,
    effectiveness: { type: Number, min: 0, max: 10 } // 0-10 scale
  }],
  
  // Lifestyle data
  nutritionNotes: String,
  exerciseRoutine: String,
  sleepPatterns: String,
  stressLevels: { type: Number, min: 1, max: 10 }, // 1-10 scale
  
  appointments: [appointmentSchema],
  healthStatus: {
    type: String,
    enum: ['normal', 'stable', 'concerning', 'critical'],
    default: 'normal'
  },
  
  // Cultural considerations
  traditional_practices: [{
    name: String,
    frequency: String,
    perceived_effectiveness: { type: Number, min: 0, max: 10 }
  }],
  cultural_concerns: [String]
}, { _id: false });

// HealthRecord Schema
const healthRecordSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  familyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Family',
    required: true
  },
  recordType: {
    type: String,
    required: true,
    enum: [
      'pregnancy', 'chronic_condition', 'acute_condition', 
      'preventive_care', 'mental_health', 'pediatric', 'geriatric', 'other'
    ]
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: String,
  data: {
    type: healthDataSchema,
    required: true
  },
  culturalAdaptations: {
    // How this record has been adapted for cultural context
    dietaryConsiderations: Boolean,
    traditionalMedicineIntegration: Boolean,
    familyInvolvementLevel: {
      type: String,
      enum: ['none', 'limited', 'moderate', 'full'],
      default: 'limited'
    },
    religiousAccommodations: [String]
  },
  privacyLevel: {
    type: String,
    enum: ['individual', 'family', 'extended_family'],
    default: 'individual'
  },
  sharedWith: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    permission: {
      type: String,
      enum: ['view', 'view_edit', 'full_access']
    },
    sharedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    sharedAt: {
      type: Date,
      default: Date.now
    }
  }],
  isEmergency: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp before saving
healthRecordSchema.pre('save', function(next) {
  this.updatedAt = Date.now;
  next();
});

// Indexes for performance
healthRecordSchema.index({ userId: 1 });
healthRecordSchema.index({ familyId: 1 });
healthRecordSchema.index({ recordType: 1 });
healthRecordSchema.index({ createdAt: -1 });
healthRecordSchema.index({ isEmergency: 1, createdAt: -1 });
healthRecordSchema.index({ 'data.appointments.date': 1 });

// Methods for health record management
healthRecordSchema.methods.addAppointment = function(appointment) {
  this.data.appointments.push(appointment);
  return this.save();
};

healthRecordSchema.methods.updateMedication = function(medication) {
  const existingMedIndex = this.data.currentMedications.findIndex(
    m => m.name === medication.name
  );
  
  if (existingMedIndex > -1) {
    this.data.currentMedications[existingMedIndex] = medication;
  } else {
    this.data.currentMedications.push(medication);
  }
  
  return this.save();
};

healthRecordSchema.methods.addSymptom = function(symptom) {
  this.data.symptoms.push(symptom);
  return this.save();
};

module.exports = mongoose.model('HealthRecord', healthRecordSchema);