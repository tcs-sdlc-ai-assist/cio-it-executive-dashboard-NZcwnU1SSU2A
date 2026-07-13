const app = require('./app');
const config = require('./config');
const { initializeSchema } = require('./db/schema');
const { seedDatabase } = require('./db/seed');
const { db, close } = require('./db/database');

const isDatabaseEmpty = () => {
  try {
    const row = db.prepare('SELECT COUNT(*) as count FROM scorecard_metrics').get();
    return row.count === 0;
  } catch (_err) {
    return true;
  }
};

const start = () => {
  try {
    console.log('Initializing database schema...');
    initializeSchema();

    if (isDatabaseEmpty()) {
      console.log('Database is empty. Seeding with initial data...');
      seedDatabase();
    } else {
      console.log('Database already contains data. Skipping seed.');
    }

    const server = app.listen(config.port, () => {
      console.log(`Server running in ${config.nodeEnv} mode on port ${config.port}`);
    });

    const gracefulShutdown = (signal) => {
      console.log(`\n${signal} received. Shutting down gracefully...`);
      server.close(() => {
        console.log('HTTP server closed.');
        close();
        process.exit(0);
      });

      setTimeout(() => {
        console.error('Forced shutdown after timeout.');
        close();
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    return server;
  } catch (err) {
    console.error('Failed to start server:', err.message);
    close();
    process.exit(1);
  }
};

start();

module.exports = { start };