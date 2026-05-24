const express = require('express');
const Patient = require('../models/Patient');
const Asha = require('../models/Asha');
const { auth, authorize } = require('../middleware/auth');
const { getTriageResult } = require('../services/aiService');
const demoStore = require('../demoStore');

const router = express.Router();

/**
 * GET /api/patients - List patients (filtered by role)
 */
router.get('/', auth, async (req, res) => {
  try {
    if (req.app.locals.demoMode) {
      return res.json(demoStore.getPatients(req.user));
    }

    let query = {};
    if (req.user.role === 'asha') {
      query.ashaId = req.user.id;
    }

    const patients = await Patient.find(query)
      .sort({ createdAt: -1 })
      .populate('ashaId', 'name village');

    res.json(patients);
  } catch (error) {
    console.error('Get patients error:', error);
    res.status(500).json({ message: 'Failed to fetch patients.' });
  }
});

/**
 * GET /api/patients/:id - Get single patient
 */
router.get('/:id', auth, async (req, res) => {
  try {
    if (req.app.locals.demoMode) {
      const patient = demoStore.getPatientById(req.params.id);
      if (!patient) return res.status(404).json({ message: 'Patient not found.' });
      return res.json(patient);
    }

    const patient = await Patient.findById(req.params.id).populate('ashaId', 'name village phone');
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found.' });
    }
    res.json(patient);
  } catch (error) {
    console.error('Get patient error:', error);
    res.status(500).json({ message: 'Failed to fetch patient.' });
  }
});

/**
 * POST /api/patients - Create patient with AI triage
 */
router.post('/', auth, authorize('asha'), async (req, res) => {
  try {
    const { name, age, gender, village, symptoms, duration, vitals } = req.body;

    const triageResult = await getTriageResult({
      symptoms,
      duration,
      age,
      gender,
      spo2: vitals?.spo2,
      hr: vitals?.heartRate,
    });

    if (req.app.locals.demoMode) {
      const patient = demoStore.createPatient({
        name,
        age,
        gender,
        village,
        symptoms,
        duration,
        vitals,
        triage: triageResult.triage,
        triageReason: triageResult.reason,
        triageAction: triageResult.action,
        possibleCondition: triageResult.possible_condition,
      }, req.user.id);
      return res.status(201).json(patient);
    }

    const patient = new Patient({
      name,
      age,
      gender,
      village,
      district: req.user.district || 'Shivpuri',
      symptoms,
      duration,
      vitals,
      triage: triageResult.triage,
      triageReason: triageResult.reason,
      triageAction: triageResult.action,
      possibleCondition: triageResult.possible_condition,
      ashaId: req.user.id,
      synced: true,
    });

    await patient.save();
    await Asha.findByIdAndUpdate(req.user.id, { $inc: { patientsToday: 1 } });

    res.status(201).json(patient);
  } catch (error) {
    console.error('Create patient error:', error);
    res.status(500).json({ message: 'Failed to create patient record.' });
  }
});

/**
 * POST /api/patients/sync - Bulk sync offline records
 */
router.post('/sync', auth, authorize('asha'), async (req, res) => {
  try {
    const { patients } = req.body;

    if (!Array.isArray(patients) || patients.length === 0) {
      return res.status(400).json({ message: 'No patients to sync.' });
    }

    const syncedPatients = [];

    for (const record of patients) {
      const triageResult = record.triage
        ? {
            triage: record.triage,
            reason: record.triageReason,
            action: record.triageAction,
            possible_condition: record.possibleCondition,
          }
        : await getTriageResult({
            symptoms: record.symptoms,
            duration: record.duration,
            age: record.age,
            gender: record.gender,
            spo2: record.vitals?.spo2,
            hr: record.vitals?.heartRate,
          });

      if (req.app.locals.demoMode) {
        syncedPatients.push(demoStore.createPatient({
          name: record.name,
          age: record.age,
          gender: record.gender,
          village: record.village,
          district: record.district || req.user.district || 'Shivpuri',
          symptoms: record.symptoms,
          duration: record.duration,
          vitals: record.vitals,
          triage: triageResult.triage,
          triageReason: triageResult.reason,
          triageAction: triageResult.action,
          possibleCondition: triageResult.possible_condition,
        }, req.user.id));
        continue;
      }

      const patient = new Patient({
        name: record.name,
        age: record.age,
        gender: record.gender,
        village: record.village,
        district: record.district || req.user.district || 'Shivpuri',
        symptoms: record.symptoms,
        duration: record.duration,
        vitals: record.vitals,
        triage: triageResult.triage,
        triageReason: triageResult.reason,
        triageAction: triageResult.action,
        possibleCondition: triageResult.possible_condition,
        ashaId: req.user.id,
        synced: true,
      });

      await patient.save();
      syncedPatients.push(patient);
    }

    if (!req.app.locals.demoMode) {
      await Asha.findByIdAndUpdate(req.user.id, { $inc: { patientsToday: syncedPatients.length } });
    }

    res.json({
      message: `Successfully synced ${syncedPatients.length} patient(s).`,
      synced: syncedPatients.length,
      patients: syncedPatients,
    });
  } catch (error) {
    console.error('Sync error:', error);
    res.status(500).json({ message: 'Failed to sync patient records.' });
  }
});

module.exports = router;
