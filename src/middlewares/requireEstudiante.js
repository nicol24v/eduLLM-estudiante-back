'use strict';

const AppError = require('../utils/AppError');
const logger = require('../config/logger');

const requireEstudiante = (req, _res, next) => {
  console.log('[requireEstudiante] ENTER - userId:', req.user?.id_usuario, 'role:', req.user?.rol);
  logger.info('requireEstudiante enter', { userId: req.user?.id_usuario, role: req.user?.rol });

  if (!req.user) {
    console.log('[requireEstudiante] FAIL: no user');
    logger.warn('requireEstudiante no user', { url: req.originalUrl });
    return next(new AppError('No autenticado', 401, 'UNAUTHENTICATED'));
  }

  if (req.headers['x-user-role']) {
    const normalizedRol = req.user.rol?.replace(/^ROLE_/, '').toLowerCase();
    console.log('[requireEstudiante] normalizedRol:', normalizedRol);
    if (normalizedRol !== 'estudiante') {
      console.log('[requireEstudiante] FAIL: not estudiante, got', normalizedRol);
      logger.warn('requireEstudiante forbidden', { normalizedRol });
      return next(new AppError('Acceso denegado: solo estudiantes', 403, 'FORBIDDEN'));
    }
  }

  console.log('[requireEstudiante] PASS');
  next();
};

module.exports = requireEstudiante;
