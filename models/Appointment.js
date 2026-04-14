const mongoose = require('mongoose');

/**
 * ============================
 * APPOINTMENT SCHEMA
 * ============================
 */
const appointmentSchema = new mongoose.Schema(
  {
    // Optional hospital reference
    hospitalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hospital',
      default: null,
      index: true,
    },

    // Patient reference
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    // Doctor reference
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    // Appointment date
    date: {
      type: Date,
      required: true,
    },

    // Time slot (e.g. "10:00 AM - 10:30 AM")
    timeSlot: {
      type: String,
      required: true,
      trim: true,
    },

    // Reason for visit
    reason: {
      type: String,
      trim: true,
    },

    // Appointment status
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled'],
      default: 'pending',
      index: true,
    },

    // Consultation fee
    consultationFee: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true, // adds createdAt & updatedAt
  }
);

/**
 * ============================
 * INDEXES (VERY IMPORTANT)
 * ============================
 */

// Prevent double booking (doctor + date + slot)
// IMPORTANT FIX: removed hospitalId dependency (can be null → breaks uniqueness)
appointmentSchema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  { unique: true }
);

// Fast queries
appointmentSchema.index({ patientId: 1, date: -1 });
appointmentSchema.index({ doctorId: 1, status: 1 });
appointmentSchema.index({ createdAt: -1 });

/**
 * ============================
 * EXPORT MODEL
 * ============================
 */
module.exports = mongoose.model('Appointment', appointmentSchema);