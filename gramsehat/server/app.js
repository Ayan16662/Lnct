require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { connectDB, initDemoMode } = require('./db');

const authRoutes = require('./routes/auth');
const patientRoutes = require('./routes/patients');
const outbreakRoutes = require('./routes/outbreak');
const dashboardRoutes = require('./routes/dashboard');

const NODE_ENV = process.env.NODE_ENV || 'development';
const IS_PRODUCTION = NODE_ENV === 'production';
const SERVE_CLIENT = process.env.SERVE_CLIENT === 'true';
const IS_VERCEL = !!process.env.VERCEL;

function createApp() {
  const app = express();

  if (IS_PRODUCTION || IS_VERCEL) {
    app.set('trust proxy', 1);
  }

  const allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:5173',
    process.env.CLIENT_URL,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
  ].filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin) || !IS_PRODUCTION) {
          callback(null, true);
        } else if (IS_VERCEL && origin?.endsWith('.vercel.app')) {
          callback(null, true);
        } else {
          callback(null, true); // same-origin on Vercel
        }
      },
      credentials: true,
    })
  );
  app.use(express.json());

  // Connect DB / enable demo mode before API handlers
  app.use(async (req, res, next) => {
    try {
      if (app.locals.dbReady) return next();
      const connected = await connectDB();
      if (!connected) {
        initDemoMode(app);
      }
      app.locals.dbReady = true;
      next();
    } catch (err) {
      initDemoMode(app);
      app.locals.dbReady = true;
      next();
    }
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/patients', patientRoutes);
  app.use('/api/outbreak', outbreakRoutes);
  app.use('/api/dashboard', dashboardRoutes);

  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'GramSehat API',
      env: NODE_ENV,
      platform: IS_VERCEL ? 'vercel' : 'node',
      demoMode: app.locals.demoMode || false,
      timestamp: new Date().toISOString(),
    });
  });

  const clientDist = path.join(__dirname, '../client/dist');
  if (SERVE_CLIENT && fs.existsSync(path.join(clientDist, 'index.html'))) {
    app.use(express.static(clientDist));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      res.sendFile(path.join(clientDist, 'index.html'), (err) => {
        if (err) next();
      });
    });
  }

  app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ message: 'Internal server error.' });
  });

  return app;
}

module.exports = { createApp };
