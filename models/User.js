const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * ============================
 * USER SCHEMA
 * ============================
 */
const userSchema = new mongoose.Schema(
  {
    // Full name of user
    name: {
      type: String,
      required: true,
      trim: true,
    },

    // Unique email (used for login)
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    // Hashed password (never store plain password)
    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    // Role-based system (RBAC)
    role: {
      type: String,
      enum: ['patient', 'doctor', 'admin', 'receptionist'],
      default: 'patient',
    },

    // Account approval status (mainly for doctors)
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved',
    },

    // Unique Patient ID (only for patients)
    patientId: {
      type: String,
      unique: true,
      sparse: true, // allows null values without conflict
    },

    // Medical details
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    },

    emergencyContact: {
      type: String,
      trim: true,
    },

    dateOfBirth: {
      type: Date,
    },

    // Contact details
    phone: {
      type: String,
      trim: true,
    },

    address: {
      type: String,
      trim: true,
    },

    // Optional hospital reference
    hospitalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hospital',
      default: null,
      index: true,
    },

    // Personal info
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
    },

    // Doctor-specific fields
    specialization: {
      type: String,
      trim: true,
    },

    licenseNumber: {
      type: String,
      trim: true,
    },

    // OTP for password reset
    resetOTP: {
      type: String,
      default: null,
    },

    otpExpiry: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true, // automatically adds createdAt & updatedAt
  }
);

/**
 * ============================
 * INDEXES (PERFORMANCE BOOST)
 * ============================
 */
userSchema.index({ email: 1 });
userSchema.index({ role: 1, status: 1 });
userSchema.index({ hospitalId: 1 });
userSchema.index({ patientId: 1 });
userSchema.index({ createdAt: -1 });

/**
 * ============================
 * PASSWORD HASHING (SECURITY)
 * ============================
 * Automatically hashes password before saving to DB
 */
userSchema.pre('save', async function (next) {
  // Only hash if password is modified
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcrypt.genSalt(10); // generate salt
    this.password = await bcrypt.hash(this.password, salt); // hash password
    next();
  } catch (error) {
    next(error);
  }
});

/**
 * ============================
 * PASSWORD COMPARISON METHOD
 * ============================
 * Used during login
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

/**
 * ============================
 * EXPORT MODEL
 * ============================
 */
module.exports = mongoose.model('User', userSchema);