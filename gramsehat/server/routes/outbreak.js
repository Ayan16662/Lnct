const express = require('express');
const Patient = require('../models/Patient');
const { auth } = require('../middleware/auth');
const { checkOutbreak } = require('../services/aiService');
const demoStore = require('../demoStore');

const router = express.Router();

/**
 * GET /api/outbreak/check/:village
 * Check for disease outbreak in a village (last 7 days)
 */
router.get('/check/:village', auth, async (req, res) => {
  try {
    const { village } = req.params;

    if (req.app.locals.demoMode) {
      return res.json(demoStore.checkOutbreakDemo(village));
    }

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const patients = await Patient.find({
      village: { $regex: new RegExp(village, 'i') },
      createdAt: { $gte: sevenDaysAgo },
    }).select('name age symptoms duration triage village createdAt possibleCondition');

    if (patients.length < 3) {
      return res.json({
        outbreak_detected: false,
        alert_level: 'NONE',
        suspected_disease: '',
        recommendation: 'Insufficient data for outbreak analysis.',
        patient_count: patients.length,
        patients,
      });
    }

    const patientList = patients.map((p) => ({
      name: p.name,
      age: p.age,
      symptoms: p.symptoms,
      duration: p.duration,
      triage: p.triage,
      date: p.createdAt,
    }));

    const outbreakResult = await checkOutbreak(patientList);

    res.json({
      ...outbreakResult,
      village,
      patient_count: patients.length,
      patients,
    });
  } catch (error) {
    console.error('Outbreak check error:', error);
    res.status(500).json({ message: 'Failed to check outbreak status.' });
  }
});

module.exports = router;
