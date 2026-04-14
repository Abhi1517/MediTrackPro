const mongoose = require('mongoose');

const labResultSchema = new mongoose.Schema({
    resultText: { type: String },
    attachments: [{ type: String }],
    completedAt: { type: Date }
});

const labTestSchema = new mongoose.Schema({
    hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true, index: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    testType: { type: String, required: true },
    status: { type: String, enum: ['pending', 'in-progress', 'completed', 'cancelled'], default: 'pending' },
    results: labResultSchema,
    cost: { type: Number, default: 0 },
    notes: { type: String },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

labTestSchema.index({ patientId: 1, hospitalId: 1 });
labTestSchema.index({ doctorId: 1, status: 1 });
labTestSchema.index({ status: 1 });
labTestSchema.index({ createdAt: -1 });
labTestSchema.index({ hospitalId: 1, status: 1 });

module.exports = mongoose.model('LabTest', labTestSchema);
