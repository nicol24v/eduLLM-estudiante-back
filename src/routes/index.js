'use strict';

const { Router } = require('express');
const gameRoutes = require('./v1/game.routes');
const historyRoutes = require('./v1/history.routes');

const router = Router();
router.use('/game', gameRoutes);
router.use('/history', historyRoutes);

module.exports = router;
