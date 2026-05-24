const mongoose = require('mongoose');

const ashaSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true, unique: true },
    pin: { type: String, required: true },
    village: { type: String, required: true },
    district: { type: String, default: 'Shivpuri' },
    patientsToday: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Asha', ashaSchema);
