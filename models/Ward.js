const mongoose = require('mongoose');

const wardSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Ward name is required'],
    enum: ['ICU', 'General', 'Private', 'Emergency', 'Pediatric', 'Maternity'],
    unique: true,
    trim: true
  },
  totalBeds: {
    type: Number,
    required: [true, 'Total beds is required'],
    min: [1, 'Ward must have at least 1 bed'],
    max: [100, 'Ward cannot have more than 100 beds']
  },
  description: {
    type: String,
    trim: true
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

// Update the updatedAt field before saving
wardSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for faster queries
wardSchema.index({ name: 1 });

module.exports = mongoose.model('Ward', wardSchema);