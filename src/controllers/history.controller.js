'use strict';

const catchAsync = require('../utils/catchAsync');
const historyService = require('../services/history.service');

const getList = catchAsync(async (req, res) => {
  const data = await historyService.getList(req.user.id_usuario, req.query.materiaId);
  res.json({ ok: true, data });
});

const getDetail = catchAsync(async (req, res) => {
  const data = await historyService.getDetail(req.params.id, req.user.id_usuario);
  res.json({ ok: true, data });
});

const getStats = catchAsync(async (req, res) => {
  const data = await historyService.getStats(req.user.id_usuario);
  res.json({ ok: true, data });
});

module.exports = { getList, getDetail, getStats };
