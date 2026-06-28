'use strict';

const { Router } = require('express');
const requireEstudiante = require('../../middlewares/requireEstudiante');
const { getList, getDetail, getStats } = require('../../controllers/history.controller');

const router = Router();
router.use(requireEstudiante);

// /stats debe ir antes de /:id para que Express no lo trate como un ID
router.get('/stats', getStats);
router.get('/', getList);
router.get('/:id', getDetail);

module.exports = router;
