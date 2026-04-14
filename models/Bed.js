const mongoose = require('mongoose');

const bedSchema = new mongoose.Schema({
  ward: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ward',
    required: true
  },

  bedNumber: {
    type: String,
    required: true,
    trim: true
  },

  status: {
    type: String,
    enum: ['available', 'occupied', 'cleaning'],
    default: 'available'
  },

  // ✅ Patient assigned to bed
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },

  // ✅ Track assignment time
  assignedAt: {
    type: Date,
    default: null
  },

  // ✅ Track discharge time
  dischargedAt: {
    type: Date,
    default: null
  }

}, {
  timestamps: true // auto handles createdAt & updatedAt
});


// ✅ Ensure unique bed per ward
bedSchema.index({ ward: 1, bedNumber: 1 }, { unique: true });


// ✅ Virtual field (optional)
bedSchema.virtual('displayName').get(function () {
  return `Bed ${this.bedNumber}`;
});


// ✅ Include virtuals in JSON
bedSchema.set('toJSON', { virtuals: true });
bedSchema.set('toObject', { virtuals: true });


module.exports = mongoose.model('Bed', bedSchema);