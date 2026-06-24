'use strict';

const logger = require('../config/logger');

const errorHandler = (err, req, res, _next) => {
  console.error('[errorHandler] CAUGHT ERROR:', err.message, err.stack);
  console.error('[errorHandler] isOperational:', err.isOperational, 'statusCode:', err.statusCode, 'code:', err.code);
  console.error('[errorHandler] req:', req.method, req.originalUrl);

  logger.error('errorHandler caught error', {
    message: err.message,
    stack: err.stack,
    isOperational: err.isOperational,
    statusCode: err.statusCode,
    code: err.code,
    url: req.originalUrl,
    method: req.method,
  });

  if (err.isOperational) {
    return res.status(err.statusCode).json({ ok: false, error: err.message, code: err.code });
  }
  res.status(500).json({ ok: false, error: 'Error interno del servidor' });
};

module.exports = { errorHandler };
