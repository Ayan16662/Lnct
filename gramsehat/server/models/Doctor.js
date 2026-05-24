const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    district: { type: String, default: 'Shivpuri' },
    hospital: { type: String, default: 'District Hospital' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Doctor', doctorSchema);
