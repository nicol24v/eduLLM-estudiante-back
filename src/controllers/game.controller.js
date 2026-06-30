'use strict';

const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');
const logger = require('../config/logger');
const { getPreJoinData, getFrasesEstudiante } = require('../services/game.service');

const preJoin = catchAsync(async (req, res, next) => {
  console.log('[preJoin] ENTER - query:', req.query, 'user:', req.user?.id_usuario);
  logger.info('preJoin enter', { query: req.query, userId: req.user?.id_usuario });

  if (!req.user) return next(new AppError('No autenticado', 401, 'UNAUTHENTICATED'));

  const { codigoAcceso } = req.query;
  if (!codigoAcceso || typeof codigoAcceso !== 'string') {
    console.log('[preJoin] FAIL: missing codigoAcceso');
    logger.warn('preJoin missing codigoAcceso', { query: req.query });
    return next(new AppError('codigoAcceso es requerido', 400, 'MISSING_PARAM'));
  }

  try {
    const data = await getPreJoinData(codigoAcceso.toUpperCase(), req.user.id_usuario);
    console.log('[preJoin] SUCCESS - data:', JSON.stringify(data));
    logger.info('preJoin success', { data });
    res.json({ ok: true, data });
  } catch (err) {
    console.log('[preJoin] ERROR:', err.message, err.stack);
    logger.error('preJoin error', { error: err.message, stack: err.stack, code: err.code });
    next(err);
  }
});

const getFrases = catchAsync(async (req, res, next) => {
  const frases = await getFrasesEstudiante();
  res.json({ ok: true, data: frases });
});

module.exports = { preJoin, getFrases };
