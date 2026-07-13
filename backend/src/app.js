const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const config = require('./config');
const { requestLogger } = require('./middleware/requestLogger');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const healthRoutes = require('./routes/healthRoutes');
const scorecardRoutes = require('./routes/scorecardRoutes');
const financialRoutes = require('./routes/financialRoutes');
const licenseRoutes = require('./routes/licenseRoutes');
const vendorRoutes = require('./routes/vendorRoutes');
const supplierRoutes = require('./routes/supplierRoutes');
const transformationRoutes = require('./routes/transformationRoutes');
const manpowerRoutes = require('./routes/manpowerRoutes');

const app = express();

app.use(helmet());
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());
app.use(requestLogger);

app.use('/api/health', healthRoutes);
app.use('/api/scorecard', scorecardRoutes);
app.use('/api/financial', financialRoutes);
app.use('/api/licenses', licenseRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/transformation', transformationRoutes);
app.use('/api/manpower', manpowerRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;