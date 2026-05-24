const express = require('express');
const Patient = require('../models/Patient');
const Asha = require('../models/Asha');
const { auth, authorize } = require('../middleware/auth');
const { checkOutbreak } = require('../services/aiService');
const demoStore = require('../demoStore');

const router = express.Router();

/**
 * GET /api/dashboard/stats - District overview statistics
 */
router.get('/stats', auth, authorize('admin', 'doctor'), async (req, res) => {
  try {
    if (req.app.locals.demoMode) {
      return res.json(demoStore.getDashboardStats());
    }
    const district = req.user.district || 'Shivpuri';
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalPatients, patientsToday, ashasActive, triageStats, villageStats] =
      await Promise.all([
        Patient.countDocuments({ district }),
        Patient.countDocuments({ district, createdAt: { $gte: today } }),
        Asha.countDocuments({ district }),
        Patient.aggregate([
          { $match: { district } },
          { $group: { _id: '$triage', count: { $sum: 1 } } },
        ]),
        Patient.aggregate([
          { $match: { district } },
          {
            $group: {
              _id: '$village',
              total: { $sum: 1 },
              green: { $sum: { $cond: [{ $eq: ['$triage', 'GREEN'] }, 1, 0] } },
              yellow: { $sum: { $cond: [{ $eq: ['$triage', 'YELLOW'] }, 1, 0] } },
              red: { $sum: { $cond: [{ $eq: ['$triage', 'RED'] }, 1, 0] } },
            },
          },
          { $sort: { total: -1 } },
        ]),
      ]);

    const triageCounts = { GREEN: 0, YELLOW: 0, RED: 0 };
    triageStats.forEach((t) => {
      if (t._id) triageCounts[t._id] = t.count;
    });

    // Check outbreaks across villages
    const villages = villageStats.map((v) => v._id);
    const outbreaks = [];

    for (const village of villages) {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const recentPatients = await Patient.find({
        village,
        createdAt: { $gte: sevenDaysAgo },
      }).select('name symptoms duration triage age');

      if (recentPatients.length >= 3) {
        const result = await checkOutbreak(
          recentPatients.map((p) => ({
            name: p.name,
            age: p.age,
            symptoms: p.symptoms,
            duration: p.duration,
            triage: p.triage,
          }))
        );

        if (result.outbreak_detected) {
          outbreaks.push({ village, ...result, patient_count: recentPatients.length });
        }
      }
    }

    res.json({
      district,
      totalPatients,
      patientsToday,
      ashasActive,
      triageCounts,
      villageStats,
      outbreaks,
      outbreakCount: outbreaks.length,
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard stats.' });
  }
});

/**
 * GET /api/dashboard/heatmap - Village-wise patient density for map
 */
router.get('/heatmap', auth, authorize('admin', 'doctor'), async (req, res) => {
  try {
    if (req.app.locals.demoMode) {
      return res.json(demoStore.getHeatmap());
    }

    const district = req.user.district || 'Shivpuri';

    // Village coordinates for Shivpuri district demo (approximate)
    const villageCoords = {
      'Bamori village': { lat: 25.4231, lng: 77.6603 },
      'Karera village': { lat: 25.4589, lng: 78.1345 },
      'Pichhore village': { lat: 25.5123, lng: 77.8234 },
      'Kolaras village': { lat: 25.3890, lng: 77.9456 },
      'Narwar village': { lat: 25.6456, lng: 77.9123 },
    };

    const villageData = await Patient.aggregate([
      { $match: { district } },
      {
        $group: {
          _id: '$village',
          count: { $sum: 1 },
          red: { $sum: { $cond: [{ $eq: ['$triage', 'RED'] }, 1, 0] } },
          yellow: { $sum: { $cond: [{ $eq: ['$triage', 'YELLOW'] }, 1, 0] } },
          green: { $sum: { $cond: [{ $eq: ['$triage', 'GREEN'] }, 1, 0] } },
        },
      },
    ]);

    const heatmap = villageData.map((v) => ({
      village: v._id,
      count: v.count,
      red: v.red,
      yellow: v.yellow,
      green: v.green,
      lat: villageCoords[v._id]?.lat || 25.4231 + Math.random() * 0.2,
      lng: villageCoords[v._id]?.lng || 77.6603 + Math.random() * 0.2,
    }));

    res.json(heatmap);
  } catch (error) {
    console.error('Heatmap error:', error);
    res.status(500).json({ message: 'Failed to fetch heatmap data.' });
  }
});

module.exports = router;
