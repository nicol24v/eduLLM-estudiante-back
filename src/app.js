'use strict';

const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { logRequest } = require('./middlewares/logger.middleware');
const { errorHandler } = require('./middlewares/errorHandler');
const authMiddleware = require('./middlewares/auth.middleware');
const { globalSanitizer } = require('./middlewares/sanitize.middleware');
const routes = require('./routes');

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 200,
}));
app.use(logRequest);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(require('cookie-parser')());
app.use(authMiddleware);
app.use(globalSanitizer);

app.use('/api/estudiante', routes);

app.use(errorHandler);

module.exports = app;
