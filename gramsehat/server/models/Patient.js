const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    age: { type: Number, required: true },
    gender: { type: String, required: true, enum: ['male', 'female', 'other'] },
    village: { type: String, required: true },
    district: { type: String, default: 'Shivpuri' },
    symptoms: [{ type: String }],
    duration: { type: Number, default: 1 },
    vitals: {
      spo2: { type: Number },
      heartRate: { type: Number },
      bp: { type: String },
    },
    triage: { type: String, enum: ['GREEN', 'YELLOW', 'RED', ''], default: '' },
    triageReason: { type: String, default: '' },
    triageAction: { type: String, default: '' },
    possibleCondition: { type: String, default: '' },
    ashaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Asha' },
    synced: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Patient', patientSchema);
