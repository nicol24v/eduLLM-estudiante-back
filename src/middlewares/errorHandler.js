'use strict';

const logger = require('../config/logger');

const errorHandler = (err, _req, res, _next) => {
  if (err.isOperational) {
    return res.status(err.statusCode).json({ ok: false, error: err.message, code: err.code });
  }
  logger.error('Unhandled error', { error: err.message, stack: err.stack });
  res.status(500).json({ ok: false, error: 'Error interno del servidor' });
};

module.exports = { errorHandler };
