const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const config = Object.freeze({
  port: parseInt(process.env.PORT, 10) || 3001,
  databasePath: process.env.DATABASE_PATH || './data/dashboard.db',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  nodeEnv: process.env.NODE_ENV || 'development',
});

if (isNaN(config.port) || config.port < 1 || config.port > 65535) {
  throw new Error(`Invalid PORT value: ${process.env.PORT}. Must be a number between 1 and 65535.`);
}

const validEnvs = ['development', 'production', 'test'];
if (!validEnvs.includes(config.nodeEnv)) {
  throw new Error(`Invalid NODE_ENV value: ${config.nodeEnv}. Must be one of: ${validEnvs.join(', ')}`);
}

module.exports = config;