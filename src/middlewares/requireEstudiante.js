'use strict';

const AppError = require('../utils/AppError');
const logger = require('../config/logger');

const requireEstudiante = (req, _res, next) => {
  if (!req.user) {
    return next(new AppError('No autenticado', 401, 'UNAUTHENTICATED'));
  }

  const normalizedRol = (req.user.rol || '').replace(/^ROLE_/, '').toLowerCase();
  if (normalizedRol !== 'estudiante') {
    logger.warn('requireEstudiante: acceso denegado', { rol: req.user.rol });
    return next(new AppError('Acceso denegado: solo estudiantes', 403, 'FORBIDDEN'));
  }

  next();
};

module.exports = requireEstudiante;
