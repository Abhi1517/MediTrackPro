const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  disease: {
    type: String,
    required: true
  },
  diagnosis: {
    type: String,
    required: true
  },
  treatment: {
    type: String
  },
  medications: [{
    name: String,
    dosage: String,
    frequency: String,
    duration: String
  }],
  symptoms: [String],
  notes: {
    type: String
  },
  images: [{
    url: String,
    filename: String,
    originalName: String,
    description: String
  }],
  recordType: {
    type: String,
    enum: ['consultation', 'lab-result', 'x-ray', 'prescription', 'other'],
    default: 'consultation'
  },
  status: {
    type: String,
    enum: ['active', 'resolved', 'ongoing'],
    default: 'active'
  },
  visitDate: {
    type: Date,
    default: Date.now
  },
  followUpDate: {
    type: Date
  }

}, {
  timestamps: true
});

// Performance indices for common queries
medicalRecordSchema.index({ patientId: 1, visitDate: -1 });
medicalRecordSchema.index({ doctorId: 1, visitDate: -1 });
medicalRecordSchema.index({ status: 1 });
medicalRecordSchema.index({ recordType: 1 });
medicalRecordSchema.index({ createdAt: -1 });
medicalRecordSchema.index({ patientId: 1, status: 1 });

module.exports = mongoose.model('MedicalRecord', medicalRecordSchema);