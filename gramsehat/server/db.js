const mongoose = require('mongoose');

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

/**
 * Connect to MongoDB with caching (required for Vercel serverless)
 */
async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) return false;

  if (cached.conn) return true;

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, { bufferCommands: false });
  }

  try {
    cached.conn = await cached.promise;
    console.log('MongoDB connected');
    return true;
  } catch (err) {
    console.warn('MongoDB connection failed:', err.message);
    cached.promise = null;
    return false;
  }
}

/**
 * Enable in-memory demo data when no database is available
 */
function initDemoMode(app) {
  if (!app.locals.demoMode) {
    app.locals.demoMode = true;
    console.log('Running in DEMO MODE (in-memory data)');
  }
}

module.exports = { connectDB, initDemoMode };
