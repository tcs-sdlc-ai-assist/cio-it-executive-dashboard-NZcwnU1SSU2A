const morgan = require('morgan');
const config = require('../config');

const requestLogger = config.nodeEnv === 'production'
  ? morgan('combined')
  : morgan('dev');

module.exports = { requestLogger };