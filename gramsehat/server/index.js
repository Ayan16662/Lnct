const { createApp } = require('./app');
const { connectDB, initDemoMode } = require('./db');

const PORT = process.env.PORT || 5000;
const DEMO_MODE = process.env.DEMO_MODE === 'true';
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const app = createApp();

const startServer = async () => {
  const connected = await connectDB();

  if (!connected) {
    if (DEMO_MODE || !IS_PRODUCTION) {
      initDemoMode(app);
    } else {
      console.error('Production requires MONGODB_URI or DEMO_MODE=true');
      process.exit(1);
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GramSehat server running on http://localhost:${PORT}`);
  });
};

startServer();
