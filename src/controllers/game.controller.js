'use strict';

const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');
const { getPreJoinData } = require('../services/game.service');

const preJoin = catchAsync(async (req, res, next) => {
  if (!req.userId) return next(new AppError('No autenticado', 401, 'UNAUTHENTICATED'));

  const { codigoAcceso } = req.query;
  if (!codigoAcceso || typeof codigoAcceso !== 'string') {
    return next(new AppError('codigoAcceso es requerido', 400, 'MISSING_PARAM'));
  }

  const data = await getPreJoinData(codigoAcceso.toUpperCase(), req.userId);
  res.json({ ok: true, data });
});

module.exports = { preJoin };
