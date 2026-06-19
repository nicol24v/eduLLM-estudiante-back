'use strict';

const { resolvePreJoin } = require('../repositories/game.repository');

async function getPreJoinData(codigoAcceso, idUsuario) {
  return resolvePreJoin(codigoAcceso, idUsuario);
}

module.exports = { getPreJoinData };
