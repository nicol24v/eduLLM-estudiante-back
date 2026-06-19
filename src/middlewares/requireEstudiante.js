'use strict';

const AppError = require('../utils/AppError');

module.exports = (req, _res, next) => {
  if (!req.userId) {
    return next(new AppError('No autenticado', 401, 'UNAUTHENTICATED'));
  }
  if (req.userRole !== 'estudiante') {
    return next(new AppError('Acceso denegado', 403, 'FORBIDDEN'));
  }
  next();
};
