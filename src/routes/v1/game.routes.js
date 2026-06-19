'use strict';

const { Router } = require('express');
const requireEstudiante = require('../../middlewares/requireEstudiante');
const { preJoin } = require('../../controllers/game.controller');

const router = Router();

router.get('/pre-join', requireEstudiante, preJoin);

module.exports = router;
