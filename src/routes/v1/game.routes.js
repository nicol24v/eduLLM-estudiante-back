'use strict';

const { Router } = require('express');
const requireEstudiante = require('../../middlewares/requireEstudiante');
const { preJoin, getFrases } = require('../../controllers/game.controller');

const router = Router();

router.get('/pre-join', requireEstudiante, preJoin);
router.get('/frases', requireEstudiante, getFrases);

module.exports = router;
