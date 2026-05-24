const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Asha = require('../models/Asha');
const Doctor = require('../models/Doctor');
const Admin = require('../models/Admin');
const { loginDemo } = require('../demoStore');

const router = express.Router();

/**
 * POST /api/auth/login
 * Supports ASHA (phone+pin), Doctor (email+password), Admin (email+password)
 */
router.post('/login', async (req, res) => {
  try {
    const { role, phone, pin, email, password } = req.body;

    // Demo mode — in-memory auth (no MongoDB)
    if (req.app.locals.demoMode) {
      const user = loginDemo(role, { phone, pin, email, password });
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials.' });
      }

      const token = jwt.sign(
        { id: user.id, role: user.role, name: user.name, village: user.village, district: user.district },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.json({ token, user });
    }

    if (role === 'asha') {
      const asha = await Asha.findOne({ phone });
      if (!asha) {
        return res.status(401).json({ message: 'Invalid phone number or PIN.' });
      }

      const isMatch = await bcrypt.compare(pin, asha.pin);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid phone number or PIN.' });
      }

      const token = jwt.sign(
        { id: asha._id, role: 'asha', name: asha.name, village: asha.village, district: asha.district },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.json({
        token,
        user: {
          id: asha._id,
          name: asha.name,
          phone: asha.phone,
          village: asha.village,
          district: asha.district,
          role: 'asha',
        },
      });
    }

    if (role === 'doctor') {
      const doctor = await Doctor.findOne({ email });
      if (!doctor) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      const isMatch = await bcrypt.compare(password, doctor.password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      const token = jwt.sign(
        { id: doctor._id, role: 'doctor', name: doctor.name, district: doctor.district },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.json({
        token,
        user: {
          id: doctor._id,
          name: doctor.name,
          email: doctor.email,
          district: doctor.district,
          role: 'doctor',
        },
      });
    }

    if (role === 'admin') {
      const admin = await Admin.findOne({ email });
      if (!admin) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      const isMatch = await bcrypt.compare(password, admin.password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      const token = jwt.sign(
        { id: admin._id, role: 'admin', name: admin.name, district: admin.district },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.json({
        token,
        user: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          district: admin.district,
          role: 'admin',
        },
      });
    }

    res.status(400).json({ message: 'Invalid role specified.' });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login.' });
  }
});

module.exports = router;
