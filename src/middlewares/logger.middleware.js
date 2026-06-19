'use strict';

const logger = require('../config/logger');

const logRequest = (req, _res, next) => {
  logger.info(`${req.method} ${req.originalUrl}`, { userId: req.userId });
  next();
};

module.exports = { logRequest };
