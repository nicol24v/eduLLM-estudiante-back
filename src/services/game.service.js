'use strict';

const { resolvePreJoin, findParametroByClave } = require('../repositories/game.repository');

const FRASES_CACHE_TTL = 5 * 60 * 1000; // 5 minutes

const cache = {
  frases: null,
  timestamp: 0,
};

async function getFrasesEstudiante() {
  const now = Date.now();
  if (cache.frases && (now - cache.timestamp) < FRASES_CACHE_TTL) {
    return cache.frases;
  }
  const raw = await findParametroByClave('FRASES_ESTUDIANTE');
  if (!raw) return [];
  try {
    cache.frases = JSON.parse(raw);
  } catch {
    cache.frases = [];
  }
  cache.timestamp = Date.now();
  return cache.frases;
}

async function getPreJoinData(codigoAcceso, idUsuario) {
  return resolvePreJoin(codigoAcceso, idUsuario);
}

module.exports = { getPreJoinData, getFrasesEstudiante };
