'use strict';

const { Router } = require('express');
const gameRoutes = require('./v1/game.routes');

const router = Router();
router.use('/game', gameRoutes);

module.exports = router;
